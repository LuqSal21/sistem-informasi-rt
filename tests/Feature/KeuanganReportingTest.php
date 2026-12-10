<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class KeuanganReportingTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_totals_are_periodic_while_balance_is_cumulative_through_the_period_end(): void
    {
        $this->masukSebagai('bendahara');
        [$incomeCategory, $expenseCategory] = $this->siapkanKategori();
        $tanggalSaldoAwal = today()->subDays(30)->toDateString();

        $this->putJson('/api/v1/admin/keuangan/saldo-awal', [
            'jumlah' => 100000,
            'tanggal' => $tanggalSaldoAwal,
        ])->assertOk();

        $this->catat($incomeCategory, 'income', today()->subDays(25)->toDateString(), 1000);
        $this->catat($incomeCategory, 'income', today()->subDays(20)->toDateString(), 2000);
        $this->catat($expenseCategory, 'expense', today()->subDays(18)->toDateString(), 500);
        $this->catat($expenseCategory, 'expense', today()->subDays(12)->toDateString(), 10000);
        $this->catat($incomeCategory, 'income', today()->subDays(5)->toDateString(), 5000);

        $this->getJson('/api/v1/publik/keuangan/ringkasan?dari='.today()->subDays(20)->toDateString().'&sampai='.today()->subDays(15)->toDateString())
            ->assertOk()
            ->assertJsonPath('data.total_pemasukan', 2000)
            ->assertJsonPath('data.total_pengeluaran', 500)
            ->assertJsonPath('data.saldo_awal', 100000)
            ->assertJsonPath('data.saldo', 102500)
            ->assertJsonMissingPath('data.transaksi');

        $this->getJson('/api/v1/publik/keuangan/ringkasan?dari='.today()->subDays(5)->toDateString().'&sampai='.today()->toDateString())
            ->assertOk()
            ->assertJsonPath('data.total_pemasukan', 5000)
            ->assertJsonPath('data.total_pengeluaran', 0)
            ->assertJsonPath('data.saldo', 97500);
    }

    public function test_summary_marks_balance_unavailable_when_opening_balance_has_not_been_set(): void
    {
        $this->masukSebagai('bendahara');
        [$incomeCategory] = $this->siapkanKategori();
        $this->catat($incomeCategory, 'income', today()->subDay()->toDateString(), 1000);

        $this->getJson('/api/v1/publik/keuangan/ringkasan')
            ->assertOk()
            ->assertJsonPath('data.tersedia', true)
            ->assertJsonPath('data.saldo_awal', null)
            ->assertJsonPath('data.saldo', null)
            ->assertJsonPath('data.catatan', 'Saldo awal belum ditetapkan, sehingga saldo belum dapat ditampilkan.');

        $this->getJson('/api/v1/admin/keuangan/saldo-awal')
            ->assertOk()
            ->assertJsonPath('data', null)
            ->assertJsonPath('pesan', 'Saldo awal belum ditetapkan.');
    }

    public function test_warga_can_filter_transaction_details_but_not_access_proofs_by_default(): void
    {
        $this->masukSebagai('bendahara');
        [$incomeCategory] = $this->siapkanKategori();
        $transactionId = $this->catat($incomeCategory, 'income', today()->toDateString(), 2000);

        $this->masukSebagai('warga');

        $this->getJson('/api/v1/warga/keuangan/transaksi?jenis=income')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $transactionId)
            ->assertJsonPath('data.0.nominal', 2000)
            ->assertJsonPath('data.0.bukti_url', null);

        $hariIni = today()->toDateString();
        $kemarin = today()->subDay()->toDateString();
        $this->getJson("/api/v1/warga/keuangan/transaksi?dari={$hariIni}&sampai={$hariIni}")
            ->assertOk()->assertJsonPath('data.0.id', $transactionId);
        $this->getJson("/api/v1/warga/keuangan/transaksi?dari={$kemarin}&sampai={$kemarin}")
            ->assertOk()->assertJsonCount(0, 'data');

        $this->getJson("/api/v1/admin/keuangan/transaksi/{$transactionId}/bukti")
            ->assertForbidden();
    }

    public function test_invalid_report_period_is_rejected(): void
    {
        $this->getJson('/api/v1/publik/keuangan/ringkasan?dari=2026-12-10&sampai=2026-12-01')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('sampai');

        $this->masukSebagai('warga');
        $this->getJson('/api/v1/warga/keuangan/transaksi?sampai=not-a-date')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('sampai');
    }

    private function masukSebagai(string $peran): User
    {
        $user = User::factory()->create(['role' => $peran]);
        Sanctum::actingAs($user, ['*']);

        return $user;
    }

    private function siapkanKategori(): array
    {
        $income = $this->postJson('/api/v1/admin/keuangan/kategori', [
            'nama' => 'Pemasukan',
            'jenis' => 'income',
        ])->assertCreated()->json('data.id');
        $expense = $this->postJson('/api/v1/admin/keuangan/kategori', [
            'nama' => 'Pengeluaran',
            'jenis' => 'expense',
        ])->assertCreated()->json('data.id');

        return [$income, $expense];
    }

    private function catat(int $kategoriId, string $jenis, string $tanggal, int $nominal): int
    {
        $transaction = $this->postJson('/api/v1/admin/keuangan/transaksi', [
            'jenis' => $jenis,
            'tanggal' => $tanggal,
            'kategori_id' => $kategoriId,
            'nominal' => $nominal,
            'deskripsi' => 'Transaksi laporan uji',
        ])->assertCreated();

        return (int) $transaction->json('data.id');
    }
}

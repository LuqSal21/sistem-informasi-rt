<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TransactionManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_permitted_user_can_record_without_proof_and_corrections_update_totals_and_audit(): void
    {
        $user = $this->masukSebagai('bendahara');
        $incomeCategory = $this->buatKategori('Pemasukan', 'income');
        $expenseCategory = $this->buatKategori('Operasional', 'expense');
        $this->putJson('/api/v1/admin/keuangan/saldo-awal', [
            'jumlah' => 0,
            'tanggal' => today()->toDateString(),
        ])->assertOk();

        $incomeId = $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($incomeCategory, [
            'nominal' => 5000,
        ]))->assertCreated()
            ->assertJsonPath('data.ada_bukti', false)
            ->json('data.id');

        $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($expenseCategory, [
            'jenis' => 'expense',
            'nominal' => 1200,
        ]))->assertCreated();

        $this->putJson("/api/v1/admin/keuangan/transaksi/{$incomeId}", $this->payload($incomeCategory, [
            'nominal' => 7000,
        ]))->assertOk();

        $this->getJson('/api/v1/admin/keuangan/ringkasan')->assertOk()
            ->assertJsonPath('data.total_pemasukan', 7000)
            ->assertJsonPath('data.total_pengeluaran', 1200)
            ->assertJsonPath('data.saldo', 5800);

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $user->id,
            'auditable_type' => Transaction::class,
            'auditable_id' => $incomeId,
            'action' => 'updated',
        ]);

        $audit = AuditLog::query()
            ->where('auditable_type', Transaction::class)
            ->where('auditable_id', $incomeId)
            ->where('action', 'updated')
            ->firstOrFail();
        $this->assertSame(5000, $audit->old_values['amount']);
        $this->assertSame(7000, $audit->new_values['amount']);
    }

    public function test_future_dates_nonpositive_amounts_and_wrong_category_types_are_rejected(): void
    {
        $this->masukSebagai('bendahara');
        $incomeCategory = $this->buatKategori('Pemasukan', 'income');
        $expenseCategory = $this->buatKategori('Operasional', 'expense');

        $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($incomeCategory, [
            'tanggal' => today()->addDay()->toDateString(),
        ]))->assertUnprocessable()->assertJsonValidationErrors('tanggal');

        $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($incomeCategory, [
            'nominal' => 0,
        ]))->assertUnprocessable()->assertJsonValidationErrors('nominal');

        $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($expenseCategory))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('kategori_id');

        $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload(999999))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('kategori_id');
    }

    public function test_correction_requires_the_transaction_edit_permission(): void
    {
        $this->masukSebagai('bendahara');
        $categoryId = $this->buatKategori('Pemasukan', 'income');
        $transactionId = $this->postJson('/api/v1/admin/keuangan/transaksi', $this->payload($categoryId))
            ->assertCreated()
            ->json('data.id');

        $this->masukSebagai('sekretaris');
        $this->putJson("/api/v1/admin/keuangan/transaksi/{$transactionId}", $this->payload($categoryId))
            ->assertForbidden();
    }

    public function test_transactions_linked_to_due_payments_cannot_be_changed_or_deleted_directly(): void
    {
        $this->masukSebagai('bendahara');
        $categoryId = $this->buatKategori('Iuran', 'income');
        $rule = DueRule::create(['name' => 'Iuran bulanan', 'amount' => 10000]);
        $due = Due::create([
            'user_id' => User::factory()->create()->id,
            'due_rule_id' => $rule->id,
            'period' => now()->format('Y-m'),
            'amount' => 10000,
        ]);
        $transaction = Transaction::create([
            'type' => 'income',
            'transaction_date' => today(),
            'category_id' => $categoryId,
            'amount' => 10000,
            'description' => 'Pembayaran iuran',
        ]);
        DuePayment::create([
            'due_id' => $due->id,
            'amount' => 10000,
            'paid_at' => today(),
            'status' => DuePayment::VERIFIED,
            'transaction_id' => $transaction->id,
        ]);

        $this->putJson("/api/v1/admin/keuangan/transaksi/{$transaction->id}", $this->payload($categoryId))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('transaksi');

        $this->deleteJson("/api/v1/admin/keuangan/transaksi/{$transaction->id}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('transaksi');
    }

    public function test_proofs_are_stored_privately_and_require_authorized_access(): void
    {
        Storage::fake('local');
        $this->getJson('/api/v1/admin/keuangan/transaksi/1/bukti')->assertUnauthorized();

        $this->masukSebagai('bendahara');
        $categoryId = $this->buatKategori('Pemasukan', 'income');
        $response = $this->post('/api/v1/admin/keuangan/transaksi', [
            ...$this->payload($categoryId),
            'bukti' => UploadedFile::fake()->image('bukti.png'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $transaction = Transaction::findOrFail($response->json('data.id'));
        Storage::disk('local')->assertExists($transaction->proof_path);
        $this->getJson("/api/v1/admin/keuangan/transaksi/{$transaction->id}/bukti")->assertOk();

        $this->masukSebagai('warga');
        $this->getJson("/api/v1/admin/keuangan/transaksi/{$transaction->id}/bukti")->assertForbidden();

        config(['rt.keuangan.bukti_terlihat_warga' => true]);
        $this->getJson("/api/v1/admin/keuangan/transaksi/{$transaction->id}/bukti")->assertOk();
    }

    private function masukSebagai(string $peran): User
    {
        $user = User::factory()->create(['role' => $peran]);
        Sanctum::actingAs($user, ['*']);

        return $user;
    }

    private function buatKategori(string $nama, string $jenis): int
    {
        return $this->postJson('/api/v1/admin/keuangan/kategori', [
            'nama' => $nama,
            'jenis' => $jenis,
        ])->assertCreated()->json('data.id');
    }

    private function payload(int $categoryId, array $overrides = []): array
    {
        return array_replace([
            'jenis' => 'income',
            'tanggal' => today()->toDateString(),
            'kategori_id' => $categoryId,
            'nominal' => 1000,
            'deskripsi' => 'Transaksi uji',
        ], $overrides);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\Property;
use App\Models\Transaction;
use App\Models\TransactionCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class IuranPaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
    }

    public function test_warga_laporan_transfer_pending_dan_bukti_tidak_dibuka_oleh_warga(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);

        $this->post('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => 35000,
            'tanggal_bayar' => today()->toDateString(),
            'referensi' => 'TRX-001',
            'bukti' => UploadedFile::fake()->create('bukti.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertCreated()
            ->assertJsonPath('data.status', DuePayment::PENDING)
            ->assertJsonPath('data.metode', 'transfer')
            ->assertJsonPath('data.ada_bukti', true)
            ->assertJsonMissingPath('data.proof_path')
            ->assertJsonPath('data.bukti_url', null);

        $this->getJson('/api/v1/warga/iuran')->assertOk()
            ->assertJsonPath('data.0.status', Due::UNPAID)
            ->assertJsonPath('data.0.dibayar', 0)
            ->assertJsonPath('data.0.sisa', 100000)
            ->assertJsonPath('data.0.pembayaran.0.status', DuePayment::PENDING)
            ->assertJsonMissingPath('data.0.pembayaran.0.proof_path');

        $this->assertDatabaseHas('due_payments', [
            'due_id' => $tagihan->id,
            'amount' => 35000,
            'status' => DuePayment::PENDING,
            'method' => 'transfer',
            'submitted_by' => $warga->id,
        ]);
        $this->assertTrue(Storage::disk('local')->exists(DuePayment::firstOrFail()->proof_path));
    }

    public function test_laporan_warga_wajibkan_bukti_dan_hanya_menerima_tagihan_propertinya(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);

        $this->postJson('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => 25000,
            'tanggal_bayar' => today()->toDateString(),
        ])->assertUnprocessable()->assertJsonValidationErrors('bukti');

        $tagihanLain = $this->buatTagihan('B-02')[0];
        $this->post('/api/v1/warga/iuran/'.$tagihanLain->id.'/pembayaran', [
            'nominal' => 25000,
            'tanggal_bayar' => today()->toDateString(),
            'bukti' => UploadedFile::fake()->create('bukti.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertNotFound();

        $this->assertDatabaseCount('due_payments', 0);
    }

    public function test_pembayaran_sebagian_hanya_mengurangi_sisa_setelah_verifikasi_dan_transaksi_tidak_ganda(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs($warga);
        $pembayaranId = $this->laporkanTransfer($tagihan, 40000)->json('data.id');

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $hasilVerifikasi = $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertOk()
            ->assertJsonPath('data.status', DuePayment::VERIFIED);
        $this->assertNotNull($hasilVerifikasi->json('data.transaksi_id'));

        $tagihan->refresh();
        $this->assertSame(40000, $tagihan->paid_amount);
        $this->assertSame(60000, $tagihan->remaining_amount);
        $this->assertSame(Due::PARTIAL, $tagihan->status);
        $this->assertDatabaseHas('transactions', [
            'type' => Transaction::INCOME,
            'category_id' => $kategori->id,
            'amount' => 40000,
            'description' => 'Iuran periode '.$tagihan->period,
        ]);
        $transaksi = Transaction::query()
            ->where('amount', 40000)
            ->where('description', 'Iuran periode '.$tagihan->period)
            ->firstOrFail();
        $this->assertSame(today()->toDateString(), $transaksi->transaction_date->toDateString());
        $this->assertDatabaseCount('transactions', 1);

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertUnprocessable();
        $this->assertDatabaseCount('transactions', 1);

        Sanctum::actingAs($warga);
        $pembayaranKedua = $this->laporkanTransfer($tagihan, 60000)->json('data.id');
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranKedua}/verifikasi", [])
            ->assertOk()->assertJsonPath('data.transaksi_id', null);

        $tagihan->refresh();
        $this->assertSame(0, $tagihan->remaining_amount);
        $this->assertSame(Due::PAID, $tagihan->status);
        $this->assertDatabaseCount('transactions', 1);
    }

    public function test_laporan_pending_mencadangkan_sisa_agar_tidak_ditagih_ganda(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);
        $pembayaranPertama = $this->laporkanTransfer($tagihan, 70000)->json('data.id');
        $this->post('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => 40000,
            'tanggal_bayar' => today()->toDateString(),
            'bukti' => UploadedFile::fake()->create('bukti-kedua.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()
            ->assertJsonValidationErrors('nominal');

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranPertama}/verifikasi", [])->assertOk();

        $tagihan->refresh();
        $this->assertSame(70000, $tagihan->paid_amount);
        $this->assertSame(30000, $tagihan->remaining_amount);
        $this->assertDatabaseCount('due_payments', 1);
    }

    public function test_pengurus_mencatat_tunai_pending_dan_verifikasi_opsional_mencatat_kas(): void
    {
        [$tagihan] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $pembayaranId = $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran", [
            'nominal' => 50000,
            'tanggal_bayar' => today()->subDay()->toDateString(),
            'metode' => 'tunai',
            'referensi' => 'Buku iuran',
        ])->assertCreated()
            ->assertJsonPath('data.status', DuePayment::PENDING)
            ->json('data.id');

        $this->assertSame(0, $tagihan->fresh()->paid_amount);
        $this->assertDatabaseCount('transactions', 0);

        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertOk();

        $transaksi = Transaction::query()
            ->where('amount', 50000)
            ->where('description', 'Iuran periode '.$tagihan->period)
            ->firstOrFail();
        $this->assertSame(
            today()->subDay()->toDateString(),
            $transaksi->transaction_date->toDateString()
        );
    }

    public function test_penolakan_tidak_mengubah_tagihan_dan_bukti_hanya_dapat_diakses_pengurus(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);
        $pembayaranId = $this->laporkanTransfer($tagihan, 30000)->json('data.id');

        $this->getJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/bukti")->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->get("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/bukti")->assertOk();
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/tolak", [
            'alasan' => 'Belum terlihat pada mutasi rekening.',
        ])->assertOk()
            ->assertJsonPath('data.status', DuePayment::REJECTED);

        $this->assertSame(0, $tagihan->fresh()->paid_amount);
        $this->assertSame(100000, $tagihan->fresh()->remaining_amount);
        $this->assertDatabaseCount('transactions', 0);

        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [])
            ->assertUnprocessable();
        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_catat_ke_kas_memerlukan_izin_transaksi_catat(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs($warga);
        $pembayaranId = $this->laporkanTransfer($tagihan, 25000)->json('data.id');

        Sanctum::actingAs(User::factory()->create([
            'role' => 'ketua_rt',
            'extra_permissions' => ['iuran.kelola'],
        ]));
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertForbidden();
        $this->assertSame(DuePayment::PENDING, DuePayment::findOrFail($pembayaranId)->status);
        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_kategori_kas_harus_pemasukan_aktif(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);
        $pembayaranId = $this->laporkanTransfer($tagihan, 25000)->json('data.id');

        $kategoriPengeluaran = TransactionCategory::create([
            'name' => 'Pengeluaran',
            'type' => Transaction::EXPENSE,
            'is_active' => true,
        ]);
        $kategoriNonaktif = TransactionCategory::create([
            'name' => 'Iuran nonaktif',
            'type' => Transaction::INCOME,
            'is_active' => false,
        ]);

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        foreach ([$kategoriPengeluaran, $kategoriNonaktif] as $kategori) {
            $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
                'kategori_id' => $kategori->id,
            ])->assertUnprocessable()->assertJsonValidationErrors('kategori_id');
        }

        $this->assertSame(DuePayment::PENDING, DuePayment::findOrFail($pembayaranId)->status);
        $this->assertDatabaseCount('transactions', 0);
    }

    public function test_endpoint_pembayaran_admin_memerlukan_izin_iuran(): void
    {
        $this->getJson('/api/v1/admin/iuran/pembayaran')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'warga']));
        $this->getJson('/api/v1/admin/iuran/pembayaran')->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'ketua_rt']));
        $this->getJson('/api/v1/admin/iuran/pembayaran')->assertForbidden();
    }

    private function buatTagihan(string $kode = 'A-01'): array
    {
        $properti = Property::create(['code' => $kode, 'status' => 'occupied']);
        $warga = User::factory()->create([
            'role' => User::ROLE_WARGA,
            'property_id' => $properti->id,
        ]);
        $aturan = DueRule::create([
            'name' => 'Iuran bulanan',
            'amount' => 100000,
            'vacant_amount' => 50000,
            'amount_per_10_rooms' => 100000,
            'is_active' => true,
        ]);
        $tagihan = Due::create([
            'user_id' => $warga->id,
            'property_id' => $properti->id,
            'due_rule_id' => $aturan->id,
            'period' => now()->format('Y-m'),
            'amount' => 100000,
            'due_date' => today()->addDays(5),
        ]);

        return [$tagihan, $warga];
    }

    private function buatKategoriPemasukan(): TransactionCategory
    {
        return TransactionCategory::create([
            'name' => 'Iuran warga',
            'type' => Transaction::INCOME,
            'is_active' => true,
        ]);
    }

    private function laporkanTransfer(Due $tagihan, int $nominal): TestResponse
    {
        return $this->post('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => $nominal,
            'tanggal_bayar' => today()->toDateString(),
            'bukti' => UploadedFile::fake()->create('bukti.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertCreated();
    }
}

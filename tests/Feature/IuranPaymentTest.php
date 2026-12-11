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
            'nominal' => 100000,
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
            ->assertJsonPath('data.tagihan.0.status', Due::UNPAID)
            ->assertJsonPath('data.tagihan.0.dibayar', 0)
            ->assertJsonPath('data.tagihan.0.sisa', 100000)
            ->assertJsonPath('data.tagihan.0.ada_pembayaran_menunggu', true)
            ->assertJsonPath('data.tagihan.0.pembayaran.0.status', DuePayment::PENDING)
            ->assertJsonMissingPath('data.tagihan.0.pembayaran.0.proof_path');

        $this->assertDatabaseHas('due_payments', [
            'due_id' => $tagihan->id,
            'amount' => 100000,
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

    public function test_pembayaran_sebagian_ditolak_baik_saat_lapor_maupun_verifikasi(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs($warga);

        // Melaporkan kurang dari nominal tagihan (cicilan) harus ditolak sejak awal.
        $this->post('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => 40000,
            'tanggal_bayar' => today()->toDateString(),
            'bukti' => UploadedFile::fake()->create('bukti.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()
            ->assertJsonValidationErrors('nominal');
        $this->assertDatabaseCount('due_payments', 0);

        // Melaporkan nominal penuh harus diterima dan terverifikasi lunas sekaligus.
        $pembayaranId = $this->laporkanTransfer($tagihan, 100000)->json('data.id');

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $hasilVerifikasi = $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertOk()
            ->assertJsonPath('data.status', DuePayment::VERIFIED);
        $this->assertNotNull($hasilVerifikasi->json('data.transaksi_id'));

        $tagihan->refresh();
        $this->assertSame(100000, $tagihan->paid_amount);
        $this->assertSame(0, $tagihan->remaining_amount);
        $this->assertSame(Due::PAID, $tagihan->status);
        $this->assertDatabaseHas('transactions', [
            'type' => Transaction::INCOME,
            'category_id' => $kategori->id,
            'amount' => 100000,
            'description' => 'Iuran periode '.$tagihan->period,
        ]);
        $transaksi = Transaction::query()
            ->where('amount', 100000)
            ->where('description', 'Iuran periode '.$tagihan->period)
            ->firstOrFail();
        $this->assertSame(today()->toDateString(), $transaksi->transaction_date->toDateString());
        $this->assertDatabaseCount('transactions', 1);

        // Tagihan yang sudah terverifikasi tidak dapat diverifikasi ulang.
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->postJson("/api/v1/admin/iuran/pembayaran/{$pembayaranId}/verifikasi", [
            'kategori_id' => $kategori->id,
        ])->assertUnprocessable();
        $this->assertDatabaseCount('transactions', 1);
    }

    public function test_laporan_kedua_ditolak_selagi_laporan_pertama_masih_pending(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();
        Sanctum::actingAs($warga);
        $this->laporkanTransfer($tagihan, 100000);

        $this->post('/api/v1/warga/iuran/'.$tagihan->id.'/pembayaran', [
            'nominal' => 100000,
            'tanggal_bayar' => today()->toDateString(),
            'bukti' => UploadedFile::fake()->create('bukti-kedua.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()
            ->assertJsonValidationErrors('nominal');

        $this->assertDatabaseCount('due_payments', 1);
    }

    public function test_pengurus_mencatat_tunai_pending_dan_verifikasi_opsional_mencatat_kas(): void
    {
        [$tagihan] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $pembayaranId = $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran", [
            'nominal' => 100000,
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
            ->where('amount', 100000)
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
        $pembayaranId = $this->laporkanTransfer($tagihan, 100000)->json('data.id');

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
        $pembayaranId = $this->laporkanTransfer($tagihan, 100000)->json('data.id');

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
        $pembayaranId = $this->laporkanTransfer($tagihan, 100000)->json('data.id');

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

    public function test_petugas_mencatat_pembayaran_langsung_terverifikasi_dan_catat_kas(): void
    {
        [$tagihan] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran", [
            'nominal' => 100000,
            'tanggal_bayar' => today()->toDateString(),
            'metode' => 'tunai',
            'langsung_verifikasi' => true,
            'kategori_id' => $kategori->id,
        ])->assertCreated()
            ->assertJsonPath('data.status', DuePayment::VERIFIED);

        $tagihan->refresh();
        $this->assertSame(Due::PAID, $tagihan->status);
        $this->assertDatabaseHas('transactions', [
            'type' => Transaction::INCOME,
            'category_id' => $kategori->id,
            'amount' => 100000,
        ]);
    }

    public function test_catat_kas_langsung_hanya_untuk_pembayaran_yang_langsung_terverifikasi(): void
    {
        [$tagihan] = $this->buatTagihan();
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran", [
            'nominal' => 100000,
            'tanggal_bayar' => today()->toDateString(),
            'metode' => 'tunai',
            'kategori_id' => $kategori->id,
        ])->assertUnprocessable();

        $this->assertDatabaseCount('due_payments', 0);
    }

    public function test_hapus_tagihan_tanpa_pembayaran_berhasil_tapi_dengan_pembayaran_ditolak(): void
    {
        [$tagihan, $warga] = $this->buatTagihan();

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->deleteJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}")->assertOk();
        $this->assertDatabaseMissing('dues', ['id' => $tagihan->id]);

        [$tagihanLain] = $this->buatTagihan('A-02');
        Sanctum::actingAs($warga = User::factory()->create([
            'role' => User::ROLE_WARGA,
            'property_id' => $tagihanLain->property_id,
        ]));
        $this->laporkanTransfer($tagihanLain, 100000);

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->deleteJson("/api/v1/admin/iuran/tagihan/{$tagihanLain->id}")->assertUnprocessable();
        $this->assertDatabaseHas('dues', ['id' => $tagihanLain->id]);
    }

    public function test_bayar_beberapa_periode_melunasi_dari_periode_terlama(): void
    {
        [$tagihan] = $this->buatTagihan();
        $tagihanBerikutnya = Due::create([
            'user_id' => $tagihan->user_id,
            'property_id' => $tagihan->property_id,
            'due_rule_id' => $tagihan->due_rule_id,
            'period' => now()->addMonthNoOverflow()->format('Y-m'),
            'amount' => 100000,
            'due_date' => today()->addMonthNoOverflow()->addDays(5),
        ]);
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran-beberapa", [
            'nominal' => 200000,
            'tanggal_bayar' => today()->toDateString(),
            'metode' => 'tunai',
            'kategori_id' => $kategori->id,
        ])->assertCreated()
            ->assertJsonPath('jumlah_periode', 2);

        $this->assertSame(Due::PAID, $tagihan->fresh()->status);
        $this->assertSame(Due::PAID, $tagihanBerikutnya->fresh()->status);
        $this->assertDatabaseCount('transactions', 2);
    }

    public function test_bayar_beberapa_periode_menolak_nominal_yang_tidak_melunasi_penuh(): void
    {
        [$tagihan] = $this->buatTagihan();
        Due::create([
            'user_id' => $tagihan->user_id,
            'property_id' => $tagihan->property_id,
            'due_rule_id' => $tagihan->due_rule_id,
            'period' => now()->addMonthNoOverflow()->format('Y-m'),
            'amount' => 100000,
            'due_date' => today()->addMonthNoOverflow()->addDays(5),
        ]);
        $kategori = $this->buatKategoriPemasukan();
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));

        $this->postJson("/api/v1/admin/iuran/tagihan/{$tagihan->id}/pembayaran-beberapa", [
            'nominal' => 150000,
            'tanggal_bayar' => today()->toDateString(),
            'metode' => 'tunai',
            'kategori_id' => $kategori->id,
        ])->assertUnprocessable()->assertJsonValidationErrors('nominal');

        $this->assertDatabaseCount('due_payments', 0);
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

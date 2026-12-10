<?php

namespace Tests\Feature;

use App\Models\Complaint;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PengaduanTest extends TestCase
{
    use RefreshDatabase;

    private const WARGA = '/api/v1/warga/pengaduan';

    private const ADMIN = '/api/v1/admin/pengaduan';

    public function test_pelapor_melihat_tanggapan_terbaru_dan_warga_lain_tidak_bisa_membuka(): void
    {
        $pelapor = User::factory()->create(['role' => 'warga']);
        $wargaLain = User::factory()->create(['role' => 'warga']);
        $petugas = User::factory()->create(['role' => 'petugas', 'extra_permissions' => ['pengaduan.kelola']]);

        Sanctum::actingAs($pelapor);
        $id = $this->postJson(self::WARGA, [
            ...$this->isiPengaduan(),
            'user_id' => $wargaLain->id,
            'status' => 'resolved',
            'tanggapan' => 'Tanggapan palsu',
        ])->assertCreated()
            ->assertJsonPath('data.status', 'submitted')
            ->assertJsonPath('data.tanggapan', null)
            ->json('data.id');
        $this->assertDatabaseHas('complaints', ['id' => $id, 'user_id' => $pelapor->id]);
        $detailWarga = self::WARGA.'/'.$id;
        $detailAdmin = self::ADMIN.'/'.$id;

        Sanctum::actingAs($wargaLain);
        $this->postJson(self::WARGA, $this->isiPengaduan())->assertCreated();
        $this->getJson(self::WARGA)->assertOk()->assertJsonCount(1, 'data')->assertJsonMissing(['id' => $id]);
        $this->getJson($detailWarga)->assertNotFound();
        $this->putJson($detailAdmin, ['status' => 'in_review'])->assertForbidden();

        Sanctum::actingAs($petugas);
        $this->getJson($detailAdmin)->assertOk()->assertJsonPath('data.pelapor.id', $pelapor->id);
        $this->putJson($detailAdmin, ['status' => 'in_review', 'tanggapan' => 'Laporan sedang diperiksa.'])->assertOk();
        $this->putJson($detailAdmin, ['status' => 'resolved', 'tanggapan' => 'Lampu sudah diperbaiki.'])
            ->assertOk()->assertJsonPath('data.status', 'resolved');
        $complaint = Complaint::findOrFail($id);
        $this->assertSame($petugas->id, $complaint->responded_by);
        $this->assertNotNull($complaint->responded_at);
        $this->assertNotNull($complaint->resolved_at);
        $this->getJson(self::ADMIN.'?status=resolved&kategori=fasilitas&q=Lampu')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $id);

        Sanctum::actingAs($pelapor);
        $this->getJson($detailWarga)->assertOk()
            ->assertJsonPath('data.status', 'resolved')
            ->assertJsonPath('data.tanggapan', 'Lampu sudah diperbaiki.')
            ->assertJsonPath('data.ditanggapi_oleh', 'Petugas')
            ->assertJsonMissingPath('data.pelapor');
        $this->getJson(self::WARGA)->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.tanggapan', 'Lampu sudah diperbaiki.');

        Sanctum::actingAs($wargaLain);
        $this->getJson($detailWarga)->assertNotFound();
    }

    public function test_akses_dan_payload_divalidasi(): void
    {
        $this->getJson(self::WARGA)->assertUnauthorized();
        $this->getJson(self::ADMIN)->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'warga']));
        $this->postJson(self::WARGA, [...$this->isiPengaduan(), 'kategori' => 'tidak-valid'])
            ->assertUnprocessable()->assertJsonValidationErrors('kategori');
        $id = $this->postJson(self::WARGA, $this->isiPengaduan())->assertCreated()->json('data.id');
        $detailAdmin = self::ADMIN.'/'.$id;

        Sanctum::actingAs(User::factory()->create(['role' => 'petugas']));
        $this->getJson(self::WARGA)->assertForbidden();
        $this->getJson($detailAdmin)->assertForbidden();
        $this->putJson($detailAdmin, ['status' => 'in_review'])->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'ketua_rt']));
        foreach (['resolved', 'rejected'] as $status) {
            $this->putJson($detailAdmin, ['status' => $status])
                ->assertUnprocessable()->assertJsonValidationErrors('tanggapan');
        }
        $this->putJson($detailAdmin, ['status' => 'invalid'])
            ->assertUnprocessable()->assertJsonValidationErrors('status');
        $this->assertDatabaseHas('complaints', ['id' => $id, 'status' => 'submitted', 'response' => null]);
    }

    private function isiPengaduan(): array
    {
        return ['kategori' => 'fasilitas', 'subjek' => 'Lampu jalan padam', 'isi' => 'Lampu dekat pos tidak menyala.'];
    }
}

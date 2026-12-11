<?php

namespace Tests\Feature;

use App\Models\DueRule;
use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PropertiTest extends TestCase
{
    use RefreshDatabase;

    private function berizin(): User
    {
        return User::factory()->create([
            'role' => 'petugas',
            'extra_permissions' => ['properti.kelola'],
        ]);
    }

    public function test_endpoint_properti_memerlukan_flag_modul_dan_izin(): void
    {
        config(['rt.modul.properti' => false]);
        Sanctum::actingAs($this->berizin());
        $this->getJson('/api/v1/admin/properti')->assertNotFound();

        config(['rt.modul.properti' => true]);
        $this->getJson('/api/v1/admin/properti')->assertOk();

        Sanctum::actingAs(User::factory()->create(['role' => 'petugas']));
        $this->getJson('/api/v1/admin/properti')->assertForbidden();
    }

    public function test_pengurus_dapat_membuat_properti_dan_riwayat_tarif_tercatat(): void
    {
        config(['rt.modul.properti' => true]);
        Sanctum::actingAs($this->berizin());

        $id = $this->postJson('/api/v1/admin/properti', [
            'kode' => 'A-01',
            'alamat' => 'Jl. Mawar No. 1',
            'status' => 'occupied',
            'jumlah_kamar' => 20,
        ])->assertCreated()
            ->assertJsonPath('data.kode', 'A-01')
            ->assertJsonPath('data.jumlah_kamar', 20)
            ->json('data.id');

        $this->assertDatabaseHas('properties', ['id' => $id, 'code' => 'A-01', 'room_count' => 20]);
        $this->assertDatabaseHas('property_due_histories', [
            'property_id' => $id,
            'status' => 'occupied',
            'room_count' => 20,
        ]);

        $aturan = DueRule::create([
            'name' => 'Iuran bulanan', 'amount' => 100000,
            'vacant_amount' => 50000, 'amount_per_10_rooms' => 100000, 'is_active' => true,
        ]);
        $tarif = Property::findOrFail($id)->tarifIuran(now()->format('Y-m'), $aturan);
        $this->assertSame(200000, $tarif);
    }

    public function test_kode_properti_harus_unik(): void
    {
        config(['rt.modul.properti' => true]);
        Property::create(['code' => 'A-01', 'status' => 'occupied']);
        Sanctum::actingAs($this->berizin());

        $this->postJson('/api/v1/admin/properti', [
            'kode' => 'A-01', 'status' => 'occupied',
        ])->assertUnprocessable()->assertJsonValidationErrors('kode');
    }

    public function test_properti_kosong_tidak_boleh_punya_jumlah_kamar(): void
    {
        config(['rt.modul.properti' => true]);
        Sanctum::actingAs($this->berizin());

        $this->postJson('/api/v1/admin/properti', [
            'kode' => 'A-02', 'status' => 'vacant', 'jumlah_kamar' => 10,
        ])->assertUnprocessable()->assertJsonValidationErrors('jumlah_kamar');
    }

    public function test_update_properti_jadi_kosong_menghapus_jumlah_kamar_dan_mencatat_riwayat(): void
    {
        config(['rt.modul.properti' => true]);
        $properti = Property::create(['code' => 'A-03', 'status' => 'occupied', 'room_count' => 10]);
        Sanctum::actingAs($this->berizin());

        $this->putJson('/api/v1/admin/properti/'.$properti->id, [
            'kode' => 'A-03', 'status' => 'vacant',
        ])->assertOk()->assertJsonPath('data.jumlah_kamar', null);

        $this->assertDatabaseHas('properties', ['id' => $properti->id, 'status' => 'vacant', 'room_count' => null]);
        $this->assertDatabaseHas('property_due_histories', [
            'property_id' => $properti->id,
            'status' => 'vacant',
            'room_count' => null,
        ]);
    }

    public function test_properti_tanpa_relasi_dapat_dihapus_tapi_yang_terhubung_ditolak(): void
    {
        config(['rt.modul.properti' => true]);
        Sanctum::actingAs($this->berizin());

        $kosong = Property::create(['code' => 'A-04', 'status' => 'vacant']);
        $this->deleteJson('/api/v1/admin/properti/'.$kosong->id)->assertOk();
        $this->assertDatabaseMissing('properties', ['id' => $kosong->id]);

        $terhubung = Property::create(['code' => 'A-05', 'status' => 'occupied']);
        User::factory()->create(['role' => 'warga', 'property_id' => $terhubung->id]);
        $this->deleteJson('/api/v1/admin/properti/'.$terhubung->id)->assertUnprocessable();
        $this->assertDatabaseHas('properties', ['id' => $terhubung->id]);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Complaint;
use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardPengurusTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_mengembalikan_ringkasan_sesuai_izin(): void
    {
        $dashboard = '/api/v1/admin/dashboard';
        $this->getJson($dashboard)->assertUnauthorized();

        $warga = User::factory()->create(['role' => 'warga']);
        Complaint::create([
            'user_id' => $warga->id, 'category' => 'fasilitas',
            'subject' => 'Lampu padam', 'content' => 'Bukti pengaduan privat.',
        ]);
        Sanctum::actingAs($warga);
        $this->getJson($dashboard)->assertForbidden();

        Sanctum::actingAs(User::factory()->create([
            'role' => 'petugas', 'extra_permissions' => ['agenda.kelola'],
        ]));
        $this->getJson($dashboard)->assertOk()
            ->assertExactJson(['data' => ['konten' => ['agenda_mendatang' => 0]]]);
        $this->getJson('/api/v1/admin/pengguna')->assertForbidden();
        $this->getJson('/api/v1/admin/audit')->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'ketua_rt']));
        $this->getJson($dashboard)->assertOk()
            ->assertJsonPath('data.data.akun_warga', 1)
            ->assertJsonPath('data.pengaduan.per_status.submitted', 1)
            ->assertJsonPath('data.pengaduan.terbaru.0.subjek', 'Lampu padam')
            ->assertJsonMissingPath('data.pengaduan.terbaru.0.isi')
            ->assertJsonMissingPath('data.pengaduan.terbaru.0.pelapor.telepon')
            ->assertJsonPath('data.keuangan.tersedia', false);
        $this->getJson('/api/v1/admin/pengguna')->assertOk();
        $this->getJson('/api/v1/admin/audit')->assertOk();
    }

    public function test_statistik_properti_memerlukan_flag_dan_izin(): void
    {
        $dashboard = '/api/v1/admin/dashboard';
        Property::create(['code' => 'A01', 'status' => 'occupied']);
        $berizin = User::factory()->create([
            'role' => 'petugas', 'extra_permissions' => ['properti.kelola'],
        ]);

        config(['rt.modul.properti' => false]);
        Sanctum::actingAs($berizin);
        $this->getJson($dashboard)->assertOk()->assertJsonMissingPath('data.data.properti');

        config(['rt.modul.properti' => true]);
        $this->getJson($dashboard)->assertOk()
            ->assertJsonPath('data.data.properti', 1)
            ->assertJsonMissingPath('data.data.akun_warga');

        Sanctum::actingAs(User::factory()->create([
            'role' => 'petugas', 'extra_permissions' => ['pengguna.kelola'],
        ]));
        $this->getJson($dashboard)->assertOk()
            ->assertJsonPath('data.data.akun_pengurus', 2)
            ->assertJsonMissingPath('data.data.properti');
    }
}

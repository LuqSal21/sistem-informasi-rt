<?php

namespace Tests\Feature;

use App\Models\Agenda;
use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BerandaWargaTest extends TestCase
{
    use RefreshDatabase;

    public function test_beranda_dan_ringkasan_iuran_hanya_membaca_tagihan_akun_aktif(): void
    {
        $this->getJson('/api/v1/warga/beranda')->assertUnauthorized();
        $warga = User::factory()->create(['role' => 'warga']);
        $lain = User::factory()->create(['role' => 'warga']);
        $aturan = DueRule::create(['name' => 'Aturan uji', 'amount' => 20000]);
        foreach ([$warga, $lain] as $akun) {
            $tagihan = Due::create([
                'user_id' => $akun->id, 'due_rule_id' => $aturan->id,
                'period' => '2026-12', 'amount' => 20000,
            ]);
            if ($akun->is($warga)) {
                foreach ([DuePayment::VERIFIED, DuePayment::PENDING] as $status) {
                    $tagihan->payments()->create(['amount' => 5000, 'paid_at' => today(), 'method' => 'tunai', 'status' => $status]);
                }
            }
        }
        Agenda::create(['title' => 'Agenda lampau', 'starts_at' => now()->subDay()]);
        Agenda::create(['title' => 'Rapat RT', 'starts_at' => now()->addDay(), 'location' => 'Balai warga']);

        Sanctum::actingAs($warga);
        $this->getJson('/api/v1/warga/beranda')->assertOk()
            ->assertJsonCount(1, 'data.agenda_terdekat')
            ->assertJsonPath('data.agenda_terdekat.0.location', 'Balai warga')
            ->assertJsonPath('data.iuran.jumlah_tagihan', 1)
            ->assertJsonPath('data.iuran.total_sisa', 15000);
        $this->getJson('/api/v1/warga/iuran/ringkasan')->assertOk()->assertJsonPath('data.total_sisa', 15000);

        Sanctum::actingAs(User::factory()->create(['role' => 'warga']));
        $this->getJson('/api/v1/warga/iuran/ringkasan')->assertOk()
            ->assertJsonPath('data.tersedia', false)->assertJsonMissingPath('data.total_sisa');
    }
}

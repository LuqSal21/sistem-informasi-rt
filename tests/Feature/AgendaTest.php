<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AgendaTest extends TestCase
{
    use RefreshDatabase;

    private const ADMIN = '/api/v1/admin/agenda';

    private const WARGA = '/api/v1/warga/agenda';

    public function test_changes_to_agenda_are_visible_to_residents_at_the_correct_time(): void
    {
        $pengurus = User::factory()->create(['role' => 'sekretaris']);
        $warga = User::factory()->create(['role' => 'warga']);
        Sanctum::actingAs($pengurus);

        $id = $this->postJson(self::ADMIN, [
            'title' => 'Rapat RT',
            'description' => 'Pembahasan jadwal ronda',
            'location' => 'Balai RT',
            'starts_at' => '2026-12-01T12:00:00Z',
            'ends_at' => '2026-12-01T20:00:00+07:00',
        ])->assertCreated()
            ->assertJsonPath('data.starts_at', '2026-12-01T12:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-12-01T13:00:00.000000Z')
            ->assertJsonPath('data.created_by', $pengurus->id)->json('data.id');

        $awal = $this->postJson(self::ADMIN, [
            'title' => 'Kerja bakti',
            'starts_at' => '2026-12-01 08:00:00',
        ])->assertCreated()->json('data.id');

        $this->postJson(self::ADMIN, [
            'title' => 'Rapat Januari',
            'starts_at' => '2026-12-31T17:00:00Z',
        ])->assertCreated();
        $this->getJson(self::ADMIN.'?q=Kerja')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $awal);
        $this->getJson(self::ADMIN.'/'.$id)->assertOk()->assertJsonPath('data.id', $id);

        Sanctum::actingAs($warga);
        $this->getJson(self::WARGA.'?bulan=2026-12')->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $awal)->assertJsonPath('data.1.id', $id);
        $this->getJson(self::WARGA.'?sampai=2026-12-01')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson(self::WARGA.'/'.$id)->assertOk()
            ->assertJsonPath('data.starts_at', '2026-12-01T12:00:00.000000Z')
            ->assertJsonPath('data.ends_at', '2026-12-01T13:00:00.000000Z')
            ->assertJsonPath('data.location', 'Balai RT')
            ->assertJsonPath('data.description', 'Pembahasan jadwal ronda');

        Sanctum::actingAs($pengurus);
        $this->patchJson(self::ADMIN.'/'.$id, ['starts_at' => '2026-12-01T21:00:00+07:00'])
            ->assertUnprocessable()->assertJsonValidationErrors('ends_at');
        $this->patchJson(self::ADMIN.'/'.$id, [
            'starts_at' => '2026-12-01T18:00:00+07:00',
            'location' => 'Pos ronda',
        ])->assertOk();

        Sanctum::actingAs($warga);
        $this->getJson(self::WARGA.'/'.$id)->assertOk()
            ->assertJsonPath('data.starts_at', '2026-12-01T11:00:00.000000Z')
            ->assertJsonPath('data.location', 'Pos ronda');

        Sanctum::actingAs($pengurus);
        $this->deleteJson(self::ADMIN.'/'.$id)->assertOk();

        Sanctum::actingAs($warga);
        $this->getJson(self::WARGA.'/'.$id)->assertNotFound();
        $this->getJson(self::WARGA.'?dari=2026-12-01&sampai=2026-12-01')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $awal);
    }

    public function test_agenda_routes_require_the_correct_role_and_permission(): void
    {
        $this->getJson(self::WARGA)->assertUnauthorized();
        $this->getJson(self::ADMIN)->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'warga']));
        $this->postJson(self::ADMIN)->assertForbidden();
        $this->getJson(self::WARGA.'?dari=2026-12-02&sampai=2026-12-01')
            ->assertUnprocessable()->assertJsonValidationErrors('sampai');

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->postJson(self::ADMIN)->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'sekretaris']));
        $this->postJson(self::ADMIN, [
            'title' => 'Rapat RT',
            'starts_at' => '2026-12-01T12:00:00Z',
            'ends_at' => '2026-12-01T18:00:00+07:00',
        ])->assertUnprocessable()->assertJsonValidationErrors('ends_at');
    }
}

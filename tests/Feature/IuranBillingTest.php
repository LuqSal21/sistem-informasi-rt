<?php

namespace Tests\Feature;

use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class IuranBillingTest extends TestCase
{
    use RefreshDatabase;

    public function test_billing_uses_property_tariffs_and_rounds_up_partial_room_blocks(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $aturan = $this->buatAturan();
        $kosong = $this->buatProperti('A-01', 'vacant');
        $dihuni = $this->buatProperti('A-02', 'occupied');
        $kos = $this->buatProperti('A-03', 'occupied', 20);
        $kosSebagianBlok = $this->buatProperti('A-04', 'occupied', 12);

        $this->postJson('/api/v1/admin/iuran/tagihan', [
            'aturan_id' => $aturan->id,
            'periode' => now()->format('Y-m'),
            'tenggat' => today()->endOfMonth()->toDateString(),
            'properties' => [
                $this->pilihanTagihan($kosong),
                $this->pilihanTagihan($dihuni),
                $this->pilihanTagihan($kos),
                $this->pilihanTagihan($kosSebagianBlok),
            ],
        ])->assertCreated()
            ->assertJsonPath('data.dibuat', 4)
            ->assertJsonPath('data.dilewati', 0);

        // Properti belum punya riwayat kondisi untuk periode sebelum ia dibuat, sehingga dilewati.
        $this->postJson('/api/v1/admin/iuran/tagihan', [
            'aturan_id' => $aturan->id,
            'periode' => '2000-01',
            'properties' => [$this->pilihanTagihan($dihuni)],
        ])->assertCreated()
            ->assertJsonPath('data.dibuat', 0)
            ->assertJsonPath('data.dilewati', 1)
            ->assertJsonPath('data.rincian_dilewati.0.properti', 'A-02');

        $this->assertDatabaseHas('dues', [
            'property_id' => $kosong->id,
            'user_id' => $kosong->users()->first()->id,
            'amount' => 50000,
        ]);
        $this->assertDatabaseHas('dues', [
            'property_id' => $dihuni->id,
            'amount' => 100000,
        ]);
        $this->assertSame(
            today()->endOfMonth()->toDateString(),
            Due::where('property_id', $dihuni->id)->firstOrFail()->due_date->toDateString()
        );
        $this->assertDatabaseHas('dues', [
            'property_id' => $kos->id,
            'amount' => 200000,
        ]);
        // 12 kamar dibulatkan ke atas menjadi 2 blok (1-10 dan 11-20), bukan dilewati.
        $this->assertDatabaseHas('dues', [
            'property_id' => $kosSebagianBlok->id,
            'amount' => 200000,
        ]);
        $aturanLain = $this->buatAturan('Aturan lain', 90000);
        $this->postJson('/api/v1/admin/iuran/tagihan', [
            'aturan_id' => $aturanLain->id,
            'periode' => now()->format('Y-m'),
            'properties' => [
                $this->pilihanTagihan($kosong),
                $this->pilihanTagihan($dihuni),
                $this->pilihanTagihan($kos),
            ],
        ])->assertCreated()->assertJsonPath('data.dibuat', 0)
            ->assertJsonPath('data.dilewati', 3);

        $this->assertDatabaseCount('dues', 4);
    }

    public function test_resident_sees_only_property_dues_and_unavailable_message_when_none_exist(): void
    {
        $properti = $this->buatProperti('B-01', 'occupied');
        $warga = $properti->users()->first();
        Sanctum::actingAs($warga);

        $this->getJson('/api/v1/warga/iuran')->assertOk()
            ->assertJsonPath('data.tagihan', [])
            ->assertJsonPath('data.ringkasan.tersedia', false)
            ->assertJsonPath('pesan', 'Data iuran belum tersedia.');

        $aturan = $this->buatAturan();
        $tagihanMenunggak = Due::create([
            'user_id' => $warga->id,
            'property_id' => $properti->id,
            'due_rule_id' => $aturan->id,
            'period' => now()->subMonth()->format('Y-m'),
            'amount' => 100000,
            'due_date' => today()->subDay(),
        ]);
        DuePayment::create([
            'due_id' => $tagihanMenunggak->id,
            'amount' => 20000,
            'paid_at' => today()->subDay(),
            'status' => DuePayment::VERIFIED,
            'submitted_by' => $warga->id,
        ]);
        DuePayment::create([
            'due_id' => $tagihanMenunggak->id,
            'amount' => 80000,
            'paid_at' => today(),
            'status' => DuePayment::PENDING,
            'submitted_by' => $warga->id,
        ]);

        $tagihanLunas = Due::create([
            'user_id' => $warga->id,
            'property_id' => $properti->id,
            'due_rule_id' => $aturan->id,
            'period' => now()->format('Y-m'),
            'amount' => 100000,
            'due_date' => today()->addDays(5),
        ]);
        DuePayment::create([
            'due_id' => $tagihanLunas->id,
            'amount' => 100000,
            'paid_at' => today(),
            'status' => DuePayment::VERIFIED,
            'submitted_by' => $warga->id,
        ]);

        $otherProperty = $this->buatProperti('B-02', 'occupied');
        Due::create([
            'user_id' => $otherProperty->users()->first()->id,
            'property_id' => $otherProperty->id,
            'due_rule_id' => $aturan->id,
            'period' => now()->format('Y-m'),
            'amount' => 100000,
        ]);

        $this->getJson('/api/v1/warga/iuran')->assertOk()
            ->assertJsonPath('pesan', null)
            ->assertJsonCount(2, 'data.tagihan')
            ->assertJsonPath('data.tagihan.0.status', Due::PAID)
            ->assertJsonPath('data.tagihan.0.dibayar', 100000)
            ->assertJsonPath('data.tagihan.1.status', Due::OVERDUE)
            ->assertJsonPath('data.tagihan.1.dibayar', 20000)
            ->assertJsonPath('data.tagihan.1.sisa', 80000)
            ->assertJsonPath('data.ringkasan.tersedia', true)
            ->assertJsonPath('data.ringkasan.jumlah_tagihan', 2)
            ->assertJsonPath('data.pembayaran.blok', 'B-01');
    }

    public function test_responsible_account_must_belong_to_the_selected_property(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $aturan = $this->buatAturan();
        $properti = $this->buatProperti('C-01', 'occupied');
        $wargaLain = User::factory()->create(['role' => 'warga']);

        $this->postJson('/api/v1/admin/iuran/tagihan', [
            'aturan_id' => $aturan->id,
            'periode' => now()->format('Y-m'),
            'properties' => [[
                'property_id' => $properti->id,
                'warga_id' => $wargaLain->id,
            ]],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('properties.0.warga_id');

        $this->assertDatabaseCount('dues', 0);
    }

    public function test_iuran_routes_enforce_authentication_and_permissions(): void
    {
        $this->getJson('/api/v1/admin/iuran/aturan')->assertUnauthorized();
        $this->getJson('/api/v1/warga/iuran')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'warga']));
        $this->getJson('/api/v1/admin/iuran/aturan')->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'bendahara']));
        $this->getJson('/api/v1/admin/iuran/aturan')->assertOk();
        $this->getJson('/api/v1/admin/iuran/tagihan/opsi')->assertOk();

        $aturanId = $this->postJson('/api/v1/admin/iuran/aturan', [
            'nama' => 'Iuran bulanan',
            'nominal_dihuni' => 100000,
            'nominal_kosong' => 50000,
            'nominal_per_10_kamar' => 100000,
            'keterangan' => 'Tarif sesuai keputusan RT',
        ])->assertCreated()
            ->assertJsonPath('data.nominal_dihuni', 100000)
            ->json('data.id');

        $this->putJson("/api/v1/admin/iuran/aturan/{$aturanId}", [
            'keterangan' => null,
            'aktif' => false,
        ])->assertOk()
            ->assertJsonPath('data.keterangan', null)
            ->assertJsonPath('data.aktif', false);
    }

    private function buatAturan(string $name = 'Iuran bulanan', int $amount = 100000): DueRule
    {
        return DueRule::create([
            'name' => $name,
            'amount' => $amount,
            'vacant_amount' => 50000,
            'amount_per_10_rooms' => 100000,
            'is_active' => true,
        ]);
    }

    private function buatProperti(string $kode, string $status, ?int $jumlahKamar = null): Property
    {
        $properti = Property::create([
            'code' => $kode,
            'status' => $status,
            'room_count' => $jumlahKamar,
        ]);
        $properti->users()->save(User::factory()->make(['role' => 'warga']));

        return $properti->fresh('users');
    }

    /**
     * @return array{property_id:int, warga_id:int}
     */
    private function pilihanTagihan(Property $property): array
    {
        return [
            'property_id' => $property->id,
            'warga_id' => $property->users->first()->id,
        ];
    }
}

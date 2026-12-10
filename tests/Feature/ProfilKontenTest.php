<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfilKontenTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_requires_permission_and_only_exposes_approved_demographics(): void
    {
        $admin = '/api/v1/admin/pengaturan';
        $public = '/api/v1/publik/profil';
        $this->getJson($admin)->assertUnauthorized();
        $this->getJson($public)->assertOk()->assertJsonPath('data.demografi.tersedia', false);

        $this->loginAs('bendahara');
        $this->putJson($admin, [])->assertForbidden();
        $this->postJson('/api/v1/admin/fasilitas', [])->assertForbidden();
        $this->postJson('/api/v1/admin/pengurus', [])->assertForbidden();
        $this->postJson("$admin/media", [])->assertForbidden();

        $this->loginAs('sekretaris');
        $this->putJson($admin, ['kontak' => ['maps_url' => 'ftp://example.test/peta']])
            ->assertUnprocessable()->assertJsonValidationErrors('kontak.maps_url');
        $this->putJson($admin, [
            'profil' => ['deskripsi' => 'Profil RT'],
            'kontak' => ['maps_url' => 'https://example.test/peta'],
            'demografi' => ['dipublikasikan' => false, 'jumlah_kk' => 12],
        ])->assertOk()->assertJsonPath('data.demografi.jumlah_kk', 12);

        $this->getJson($public)->assertOk()
            ->assertJsonPath('data.deskripsi', 'Profil RT')
            ->assertJsonPath('data.kontak.maps_url', 'https://example.test/peta')
            ->assertJsonPath('data.demografi.tersedia', false)
            ->assertJsonMissingPath('data.demografi.jumlah_kk');

        $this->putJson($admin, ['demografi' => ['dipublikasikan' => true]])->assertOk();
        $this->getJson($public)->assertOk()
            ->assertJsonPath('data.demografi.tersedia', true)
            ->assertJsonPath('data.demografi.jumlah_kk', 12);

        $this->putJson($admin, ['demografi' => ['jumlah_kk' => null]])->assertOk();
        $this->getJson($public)->assertOk()->assertJsonPath('data.demografi.tersedia', false);
    }

    public function test_content_and_its_photos_follow_publication_state(): void
    {
        Storage::fake('local');
        $this->loginAs('ketua_rt');
        $facility = '/api/v1/admin/fasilitas';
        $board = '/api/v1/admin/pengurus';
        $public = '/api/v1/publik';
        $procedure = ['name' => 'Pengantar RT', 'type' => 'procedure', 'description' => 'Hubungi sekretariat.'];
        $member = ['name' => 'Pengurus Uji', 'position' => 'Sekretaris'];

        $draft = $this->post($facility, [...$procedure, 'foto' => $this->image()])
            ->assertCreated()->assertJsonPath('data.is_published', false)->json('data');
        $id = $draft['id'];
        $memberId = $this->postJson($board, $member)->assertCreated()->json('data.id');
        $photo = route('publik.foto-konten', ['jenis' => 'fasilitas', 'id' => $id]);
        $this->getJson("$public/fasilitas")->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$public/profil")->assertOk()->assertJsonCount(0, 'data.pengurus');
        $this->get($photo)->assertNotFound();
        $this->get($draft['photo_url'])->assertOk()->assertHeader('Content-Type', 'image/png');

        $this->putJson("$facility/$id", [...$procedure, 'is_published' => true])->assertOk();
        $this->putJson("$board/$memberId", [...$member, 'is_published' => true])->assertOk();
        $this->getJson("$public/fasilitas?jenis=procedure")->assertOk()
            ->assertJsonPath('data.0.description', 'Hubungi sekretariat.')
            ->assertJsonPath('data.0.photo_url', $photo);
        $this->getJson("$public/fasilitas?jenis=service")->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$public/profil")->assertOk()->assertJsonPath('data.pengurus.0.name', $member['name']);
        $this->get($photo)->assertOk();

        $this->putJson("$facility/$id", [...$procedure, 'is_published' => false])->assertOk();
        $this->putJson("$board/$memberId", [...$member, 'is_published' => false])->assertOk();
        $this->get($photo)->assertNotFound();
        $this->getJson("$public/fasilitas")->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$public/profil")->assertOk()->assertJsonCount(0, 'data.pengurus');

        $path = Facility::findOrFail($id)->photo_path;
        $this->deleteJson("$facility/$id")->assertOk();
        Storage::disk('local')->assertMissing($path);
    }

    public function test_profile_media_is_validated_and_replaced(): void
    {
        $disk = Storage::fake('public');
        $this->loginAs('sekretaris');
        $endpoint = '/api/v1/admin/pengaturan/media';
        $this->post($endpoint, ['jenis' => 'logo', 'berkas' => UploadedFile::fake()->create('test.pdf')])
            ->assertUnprocessable()->assertJsonValidationErrors('berkas');

        $this->post($endpoint, ['jenis' => 'logo', 'berkas' => $this->image()])->assertOk();
        $oldPath = Setting::ambil('profil.logo_path');
        $disk->assertExists($oldPath);
        $this->post($endpoint, ['jenis' => 'logo', 'berkas' => $this->image()])->assertOk();
        $path = Setting::ambil('profil.logo_path');
        $disk->assertExists($path);
        $disk->assertMissing($oldPath);
        $this->getJson('/api/v1/publik/profil')->assertOk()->assertJsonPath('data.logo_url', $disk->url($path));
    }

    private function loginAs(string $role): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => $role]));
    }

    private function image(): UploadedFile
    {
        return UploadedFile::fake()->image('konten.png', 8, 8);
    }
}

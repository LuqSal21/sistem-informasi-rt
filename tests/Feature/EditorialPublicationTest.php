<?php

namespace Tests\Feature;

use App\Models\News;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class EditorialPublicationTest extends TestCase
{
    use RefreshDatabase;

    public static function kanal(): array
    {
        return [['berita'], ['pengumuman']];
    }

    #[DataProvider('kanal')]
    public function test_draft_can_be_edited_published_hidden_and_deleted(string $kanal): void
    {
        $admin = "/api/v1/admin/$kanal";
        $publik = "/api/v1/publik/$kanal";
        $this->getJson($admin)->assertUnauthorized();

        $this->loginSebagai('bendahara');
        $this->postJson($admin, $this->isi())->assertForbidden();
        $this->loginSebagai('sekretaris');

        $draft = $this->postJson($admin, $this->isi())
            ->assertCreated()->assertJsonPath('data.status', 'draft')->json('data');
        $id = $draft['id'];
        $slug = $draft['slug'];

        $this->putJson("$admin/$id", [...$this->isi(), 'title' => 'Judul direvisi', 'body' => 'Isi revisi'])
            ->assertOk()->assertJsonPath('data.slug', $slug);
        $this->getJson("$admin/$id")->assertOk()->assertJsonPath('data.body', 'Isi revisi');
        $this->getJson("$admin?status=draft")->assertOk()->assertJsonCount(1, 'data');

        $this->getJson($publik)->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$publik/$slug")->assertNotFound();

        $this->patchJson("$admin/$id/publikasi", ['publikasikan' => true])
            ->assertOk()->assertJsonPath('data.status', 'published');
        $this->app['auth']->forgetGuards();
        $this->getJson("$publik?q=direvisi")->assertOk()->assertJsonPath('data.0.slug', $slug);
        $this->getJson("$publik/$slug")->assertOk()->assertJsonPath('data.body', 'Isi revisi');

        $this->loginSebagai('sekretaris');
        $this->patchJson("$admin/$id/publikasi", ['publikasikan' => false])->assertOk();
        $this->getJson("$publik/$slug")->assertNotFound();
        $this->patchJson("$admin/$id/publikasi", ['publikasikan' => true])->assertOk();
        $this->deleteJson("$admin/$id")->assertOk();
        $this->getJson("$admin/$id")->assertNotFound();
        $this->getJson("$publik/$slug")->assertNotFound();

        $this->postJson($admin, $this->isi())
            ->assertCreated()->assertJsonPath('data.slug', $slug.'-2');
    }

    public function test_announcements_only_appear_during_publication_window(): void
    {
        $this->freezeSecond();
        $this->loginSebagai('sekretaris');
        $admin = '/api/v1/admin/pengumuman';
        $publik = '/api/v1/publik/pengumuman';

        $slug = $this->postJson($admin, [
            ...$this->isi(),
            'status' => 'published',
            'published_at' => now()->addHour()->utc()->toIso8601String(),
            'expires_at' => now()->addHours(2)->utc()->toIso8601String(),
            'is_pinned' => true,
        ])->assertCreated()->json('data.slug');
        $this->postJson($admin, [
            ...$this->isi(),
            'expires_at' => now()->subHour()->toIso8601String(),
        ])->assertUnprocessable()->assertJsonValidationErrors('expires_at');

        $this->app['auth']->forgetGuards();
        $this->getJson($publik)->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$publik/$slug")->assertNotFound();

        $this->travel(1)->hour();
        $this->getJson($publik)->assertOk()->assertJsonPath('data.0.slug', $slug);
        $this->getJson("$publik/$slug")->assertOk();

        $this->travel(1)->hour();
        $this->getJson($publik)->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("$publik/$slug")->assertNotFound();
    }

    public function test_editorial_permissions_are_checked_separately(): void
    {
        $this->loginSebagai('petugas', ['berita.kelola']);
        $this->postJson('/api/v1/admin/berita', $this->isi())->assertCreated();
        $this->postJson('/api/v1/admin/pengumuman', $this->isi())->assertForbidden();
    }

    public function test_cover_is_private_until_publication_and_replacement_removes_the_old_file(): void
    {
        config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);
        Storage::persistentFake('local', ['serve' => true]);
        $this->loginSebagai('ketua_rt');
        $admin = '/api/v1/admin/berita';
        $draft = $this->post($admin, [...$this->isi(), 'cover' => $this->gambar()])
            ->assertCreated()->json('data');
        $id = $draft['id'];
        $slug = $draft['slug'];
        $path = News::findOrFail($id)->cover_path;
        $disk = Storage::disk('local');
        $disk->assertExists($path);
        $publik = "/api/v1/publik/berita/$slug/sampul";

        $this->app['auth']->forgetGuards();
        $this->get($draft['cover_url'])->assertOk();
        $this->get('/storage/'.$path)->assertForbidden();
        $this->get($publik)->assertNotFound();

        $this->loginSebagai('ketua_rt');
        $this->put("$admin/$id", [...$this->isi(), 'cover' => $this->gambar()])->assertOk();
        $disk->assertMissing($path);
        $disk->assertExists(News::findOrFail($id)->cover_path);
        $this->patchJson("$admin/$id/publikasi", ['publikasikan' => true])->assertOk();

        $this->app['auth']->forgetGuards();
        $this->get($publik)->assertOk()->assertHeader('Content-Type', 'image/png');
        $this->loginSebagai('ketua_rt');
        $this->patchJson("$admin/$id/publikasi", ['publikasikan' => false])->assertOk();
        $this->get($publik)->assertNotFound();
        $disk->delete(News::findOrFail($id)->cover_path);
    }

    private function isi(): array
    {
        return ['title' => 'Kerja bakti', 'body' => 'Ayo ikut kerja bakti.', 'status' => 'draft'];
    }

    private function loginSebagai(string $peran, array $izinTambahan = []): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => $peran, 'extra_permissions' => $izinTambahan]));
    }

    private function gambar(): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            'sampul.png',
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/R3sAAAAASUVORK5CYII='),
        );
    }
}

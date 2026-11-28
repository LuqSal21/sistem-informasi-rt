<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class AuthAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_open_public_page_but_private_routes_require_authentication(): void
    {
        config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);

        $this->get('/')->assertOk();
        $this->get('/api/v1/auth/me')->assertUnauthorized()->assertJsonStructure(['message']);
        $this->getJson('/api/v1/admin/audit')->assertUnauthorized();
    }

    public function test_login_checks_credentials_account_type_status_and_permissions(): void
    {
        $warga = User::factory()->create();
        $pengurus = User::factory()->create(['role' => 'bendahara']);
        $petugas = User::factory()->create(['role' => 'petugas']);
        $nonaktif = User::factory()->create(['is_active' => false]);
        $peranAsing = User::factory()->create(['role' => 'tidak_dikenal']);

        $this->login($warga, 'pengurus')->assertForbidden();
        $this->login($pengurus, 'warga')->assertForbidden();
        $this->login($petugas)->assertForbidden();
        $this->login($nonaktif, 'warga')->assertForbidden();
        $this->login($peranAsing)->assertForbidden();
        $this->login($warga, 'warga', 'salah')->assertUnprocessable()->assertJsonValidationErrors('login');
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_attempts_are_throttled(): void
    {
        $warga = User::factory()->create();

        for ($percobaan = 0; $percobaan < 6; $percobaan++) {
            $this->login($warga, 'warga', 'salah')->assertUnprocessable();
        }

        $this->login($warga, 'warga')->assertTooManyRequests();
    }

    public function test_logout_revokes_only_the_bearer_token_used_for_the_request(): void
    {
        config(['rt.token_ttl_jam' => 12]);

        $warga = User::factory()->create(['phone' => '081234567890']);
        $token = $this->postJson('/api/v1/auth/login', [
            'login' => $warga->phone, 'password' => 'password', 'tipe' => 'warga',
        ])->assertOk()->assertJsonPath('pengguna.peran', 'warga')->json('token');
        $tokenLain = $this->login($warga, 'warga')->assertOk()->json('token');

        $this->api('GET', 'auth/me', $token)->assertOk()->assertJsonPath('data.id', $warga->id);
        $this->api('POST', 'auth/logout', $token)->assertOk();
        $this->api('GET', 'auth/me', $token)->assertUnauthorized();
        $this->api('GET', 'auth/me', $tokenLain)->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->travel(13)->hours();
        $this->api('GET', 'auth/me', $tokenLain)->assertUnauthorized();
    }

    public function test_admin_actions_use_the_current_permissions_of_each_role(): void
    {
        $warga = User::factory()->create(['extra_permissions' => ['audit.lihat']]);
        $bendahara = User::factory()->create(['role' => 'bendahara']);
        $ketua = User::factory()->create(['role' => 'ketua_rt']);

        $tokenWarga = $this->login($warga, 'warga')->assertOk()->assertJsonPath('pengguna.izin', [])->json('token');
        $tokenBendahara = $this->login($bendahara, 'pengurus')->assertOk()->json('token');
        $tokenKetua = $this->login($ketua, 'pengurus')->assertOk()->json('token');

        $this->api('GET', 'admin/audit', $tokenWarga)->assertForbidden();
        $this->api('GET', 'admin/audit', $tokenBendahara)->assertForbidden();
        $this->api('GET', 'admin/pengguna', $tokenBendahara)->assertForbidden();
        $this->api('GET', 'admin/audit', $tokenKetua)->assertOk();
        $this->api('GET', 'admin/pengguna/opsi', $tokenKetua)->assertOk();
        $this->api('GET', 'admin/pengguna/bukan-id', $tokenKetua)->assertNotFound();

        $bendahara->update(['extra_permissions' => ['audit.lihat']]);
        $this->api('GET', 'admin/audit', $tokenBendahara)->assertOk();
        $this->api('GET', 'admin/pengguna', $tokenBendahara)->assertForbidden();

        $bendahara->update(['extra_permissions' => []]);
        $this->api('GET', 'admin/audit', $tokenBendahara)->assertForbidden();
    }

    public function test_account_management_revokes_tokens_and_records_audit_without_passwords(): void
    {
        $ketua = User::factory()->create(['role' => 'ketua_rt']);
        $tokenKetua = $this->login($ketua, 'pengurus')->assertOk()->json('token');
        $akun = ['nama' => 'Warga Uji', 'email' => 'warga@rt.test', 'peran' => 'warga'];
        $id = $this->api('POST', 'admin/pengguna', $tokenKetua, [...$akun, 'password' => 'password'])
            ->assertCreated()->assertJsonPath('data.aktif', true)->json('data.id');
        $warga = User::findOrFail($id);
        $tokenWarga = $this->login($warga, 'warga')->assertOk()->json('token');

        $this->api('POST', "admin/pengguna/$id/reset-password", $tokenKetua, ['password' => 'password-baru'])
            ->assertOk();
        $this->api('GET', 'auth/me', $tokenWarga)->assertUnauthorized();
        $tokenBaru = $this->login($warga, 'warga', 'password-baru')->assertOk()->json('token');

        $this->api('PUT', "admin/pengguna/$id", $tokenKetua, [...$akun, 'aktif' => false])
            ->assertOk()->assertJsonPath('data.aktif', false);
        $this->api('GET', 'auth/me', $tokenBaru)->assertUnauthorized();
        $this->assertSame(0, $warga->tokens()->count());

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $ketua->id, 'auditable_id' => $id, 'action' => 'updated',
        ]);
        $audit = $this->api('GET', "admin/audit?jenis=pengguna&id=$id", $tokenKetua)
            ->assertOk()->assertJsonPath('data.0.aksi', 'updated')
            ->assertJsonPath('data.1.aksi', 'created');
        $audit->assertJsonMissingPath('data.1.nilai_baru.password')
            ->assertJsonMissingPath('data.0.nilai_lama.password');
    }

    public function test_account_can_change_its_password_with_current_password_confirmation(): void
    {
        $warga = User::factory()->create(['password' => ' password-awal ']);
        $token = $this->login($warga, 'warga', ' password-awal ')->assertOk()->json('token');
        $password = ['password' => 'password-baru', 'password_confirmation' => 'password-baru'];

        $this->api('PUT', 'auth/password', $token, [...$password, 'password_lama' => 'salah'])
            ->assertUnprocessable()->assertJsonValidationErrors('password_lama');
        $this->api('PUT', 'auth/password', $token, [...$password, 'password_lama' => ' password-awal '])->assertOk();
        $this->login($warga, 'warga', ' password-awal ')->assertUnprocessable();
        $this->login($warga, 'warga', 'password-baru')->assertOk();
    }

    private function login(User $user, ?string $tipe = null, string $password = 'password'): TestResponse
    {
        return $this->postJson('/api/v1/auth/login', ['login' => $user->email, 'tipe' => $tipe, 'password' => $password]);
    }

    private function api(string $method, string $path, string $token, array $payload = []): TestResponse
    {
        // RequestGuard menyimpan pengguna untuk satu request. Simulasikan request HTTP terpisah.
        $this->app['auth']->forgetGuards();

        return $this->json($method, '/api/v1/'.$path, $payload, ['Authorization' => 'Bearer '.$token]);
    }
}

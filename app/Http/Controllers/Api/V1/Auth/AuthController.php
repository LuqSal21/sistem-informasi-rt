<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'login' => 'required|string|max:150',
            'password' => 'required|string|max:255',
            'device_name' => 'nullable|string|max:100',
            'tipe' => 'nullable|in:warga,pengurus',
        ]);

        return DB::transaction(fn () => $this->masuk($data));
    }

    private function masuk(array $data): JsonResponse
    {
        $user = User::where('email', $data['login'])->orWhere('phone', $data['login'])
            ->lockForUpdate()->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'login' => ['Email/nomor telepon atau kata sandi salah.'],
            ]);
        }

        if (! $user->is_active) {
            return response()->json(['message' => 'Akun Anda tidak aktif. Hubungi pengurus RT.'], 403);
        }

        if (! $user->isWarga() && ! $user->isPengurus()) {
            return response()->json(['message' => 'Peran akun tidak dikenali. Hubungi pengurus RT.'], 403);
        }

        $tipe = $data['tipe'] ?? null;
        if ($tipe === 'warga' && $user->isPengurus()) {
            return response()->json(['message' => 'Akun ini terdaftar sebagai pengurus. Masuk melalui tab Admin RT.'], 403);
        }
        if ($tipe === 'pengurus' && $user->isWarga()) {
            return response()->json(['message' => 'Akun ini terdaftar sebagai warga. Masuk melalui tab Warga.'], 403);
        }
        if ($user->isPengurus() && ! $user->permissions()) {
            return response()->json(['message' => 'Akun pengurus Anda belum diberi izin pengelolaan. Hubungi Ketua RT.'], 403);
        }

        $kadaluarsa = now()->addHours(config('rt.token_ttl_jam'));
        $token = $user->createToken($data['device_name'] ?? 'web', ['*'], $kadaluarsa);
        $user->forceFill(['last_login_at' => now()])->save();

        return response()->json([
            'token' => $token->plainTextToken,
            'tipe' => 'Bearer',
            'kadaluarsa_pada' => $kadaluarsa,
            'pengguna' => new UserResource($user),
            'modul' => config('rt.modul'),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        abort_unless($token instanceof PersonalAccessToken, 401);
        $token->delete();

        return response()->json(['message' => 'Anda telah keluar.']);
    }

    public function me(Request $request): UserResource
    {
        return (new UserResource($request->user()))->additional(['modul' => config('rt.modul')]);
    }

    public function gantiPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'password_lama' => 'required|string|max:255',
            'password' => 'required|string|min:8|max:255|confirmed|different:password_lama',
        ]);

        DB::transaction(function () use ($request, $data) {
            $user = User::lockForUpdate()->findOrFail($request->user()->id);

            if (! Hash::check($data['password_lama'], $user->password)) {
                throw ValidationException::withMessages(['password_lama' => ['Kata sandi lama salah.']]);
            }

            $user->update(['password' => $data['password']]);
        });

        return response()->json(['message' => 'Kata sandi berhasil diubah.']);
    }
}

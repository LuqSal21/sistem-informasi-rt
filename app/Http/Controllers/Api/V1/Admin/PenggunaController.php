<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Akun dibuat oleh pengurus (tidak ada pendaftaran mandiri) agar setiap akun terverifikasi.
 * Akun tidak dihapus, hanya dinonaktifkan, supaya riwayat tagihan dan pengaduan tetap utuh.
 */
class PenggunaController extends Controller
{
    private const PETA = [
        'nama' => 'name', 'email' => 'email', 'telepon' => 'phone', 'peran' => 'role',
        'izin_tambahan' => 'extra_permissions', 'aktif' => 'is_active', 'property_id' => 'property_id',
    ];

    public function index(Request $request): JsonResponse
    {
        $data = User::query()
            ->when($request->query('peran'), fn ($q, $p) => $q->where('role', $p))
            ->when($request->has('aktif'), fn ($q) => $q->where('is_active', $request->boolean('aktif')))
            ->when($request->query('q'), fn ($q, $k) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$k}%")->orWhere('email', 'like', "%{$k}%")))
            ->orderBy('name')->paginate($this->perHalaman($request));

        return UserResource::collection($data)->response();
    }

    /** Daftar peran dan izin untuk formulir akun. */
    public function opsi(): JsonResponse
    {
        return response()->json(['data' => [
            'peran' => collect(config('rt.peran'))->map(fn ($label, $kode) => ['kode' => $kode, 'label' => $label])->values(),
            'izin' => collect(config('rt.izin'))->map(fn ($label, $kode) => ['kode' => $kode, 'label' => $label])->values(),
            'matriks' => config('rt.matriks_izin'),
        ]]);
    }

    public function show(int $id): UserResource
    {
        return new UserResource(User::findOrFail($id));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            ...$this->aturan(),
            'password' => 'required|string|min:8|max:255',
        ]);

        $user = DB::transaction(fn () => User::create([
            ...$this->petakan($data, self::PETA),
            'password' => $data['password'],
        ]));

        return (new UserResource($user->fresh()))->response()->setStatusCode(201);
    }

    public function update(Request $request, int $id): UserResource
    {
        $data = $request->validate($this->aturan($id));

        $user = DB::transaction(function () use ($request, $id, $data) {
            $user = User::lockForUpdate()->findOrFail($id);

            if ($user->id === $request->user()->id
                && ($data['peran'] !== $user->role || ! ($data['aktif'] ?? true))) {
                throw ValidationException::withMessages(['peran' => ['Anda tidak dapat mengubah peran atau menonaktifkan akun sendiri.']]);
            }

            $user->update($this->petakan($data, self::PETA));
            if (! $user->is_active) {
                $user->tokens()->delete();
            }

            return $user;
        });

        return new UserResource($user);
    }

    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['password' => 'required|string|min:8|max:255']);
        DB::transaction(function () use ($id, $data) {
            $user = User::lockForUpdate()->findOrFail($id);
            $user->update(['password' => $data['password']]);
            $user->tokens()->delete();
        });

        return response()->json(['message' => 'Kata sandi diatur ulang. Semua sesi akun tersebut diakhiri.']);
    }

    private function aturan(?int $kecuali = null): array
    {
        return [
            'nama' => 'required|string|max:150',
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($kecuali)],
            'telepon' => ['nullable', 'regex:/^[0-9+]{8,16}$/', Rule::unique('users', 'phone')->ignore($kecuali)],
            'peran' => ['required', Rule::in(array_keys(config('rt.peran')))],
            'izin_tambahan' => 'nullable|array',
            'izin_tambahan.*' => ['string', Rule::in(array_keys(config('rt.izin')))],
            'aktif' => 'sometimes|boolean',
            'property_id' => 'nullable|integer|exists:properties,id',
        ];
    }
}

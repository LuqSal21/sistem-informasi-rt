<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PropertiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = Property::query()
            ->withCount(['users as akun_tertaut_count' => fn ($query) => $query->where('role', 'warga')])
            ->when($request->query('status'), fn ($query, $status) => $query->where('status', $status))
            ->when($request->query('q'), fn ($query, $kode) => $query->where('code', 'like', "%{$kode}%"))
            ->when($request->query('akun') === 'terkait', fn ($query) => $query->whereHas('users', fn ($q) => $q->where('role', 'warga')))
            ->when($request->query('akun') === 'belum', fn ($query) => $query->whereDoesntHave('users', fn ($q) => $q->where('role', 'warga')))
            ->orderBy('code')
            ->paginate($this->perHalaman($request, 30));

        return response()->json([
            'data' => $data->getCollection()->map(fn (Property $property) => $this->bentuk($property)),
            'meta' => $this->meta($data),
            'pesan' => $data->isEmpty() ? 'Belum ada data rumah/kavling.' : null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validasi($request);

        $property = Property::create([
            'code' => $data['kode'],
            'address' => $data['alamat'] ?? null,
            'status' => $data['status'],
            'room_count' => $data['jumlah_kamar'] ?? null,
            'notes' => $data['catatan'] ?? null,
        ]);

        return response()->json(['data' => $this->bentuk($property->fresh())], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $data = $this->validasi($request, $property->id);

        $property->update([
            'code' => $data['kode'],
            'address' => $data['alamat'] ?? null,
            'status' => $data['status'],
            'room_count' => $data['status'] === 'vacant' ? null : ($data['jumlah_kamar'] ?? null),
            'notes' => $data['catatan'] ?? null,
        ]);

        return response()->json(['data' => $this->bentuk($property->fresh())]);
    }

    public function destroy(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);

        if ($property->users()->exists() || $property->dues()->exists()) {
            throw ValidationException::withMessages([
                'properti' => ['Kavling yang sudah terhubung dengan akun warga atau tagihan tidak dapat dihapus.'],
            ]);
        }

        $property->delete();

        return response()->json(['message' => 'Data rumah/kavling dihapus.']);
    }

    private function validasi(Request $request, ?int $kecuali = null): array
    {
        return $request->validate([
            'kode' => ['required', 'string', 'max:50', Rule::unique('properties', 'code')->ignore($kecuali)],
            'alamat' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'in:occupied,vacant'],
            'jumlah_kamar' => ['nullable', 'integer', 'min:1', 'max:10000', 'prohibited_if:status,vacant'],
            'catatan' => ['nullable', 'string', 'max:2000'],
        ]);
    }

    private function bentuk(Property $property): array
    {
        return [
            'id' => $property->id,
            'kode' => $property->code,
            'alamat' => $property->address,
            'status' => $property->status,
            'jumlah_kamar' => $property->room_count,
            'catatan' => $property->notes,
            'akun_tertaut' => $property->akun_tertaut_count ?? $property->users()->where('role', 'warga')->count(),
        ];
    }
}

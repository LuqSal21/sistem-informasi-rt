<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\TransactionCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class KategoriTransaksiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $categories = TransactionCategory::query()
            ->when($request->query('jenis'), fn ($query, $type) => $query->where('type', $type))
            ->when($request->has('aktif'), fn ($query) => $query->where('is_active', $request->boolean('aktif')))
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $categories->map(fn (TransactionCategory $category) => $this->bentuk($category)),
            'pesan' => $categories->isEmpty()
                ? 'Belum ada kategori transaksi. Tambahkan kategori sebelum mencatat transaksi.'
                : null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'jenis' => 'required|in:income,expense',
            'aktif' => 'sometimes|boolean',
        ]);

        $this->pastikanUnik($data['nama'], $data['jenis']);

        $category = TransactionCategory::create([
            'name' => $data['nama'],
            'type' => $data['jenis'],
            'is_active' => $data['aktif'] ?? true,
        ]);

        return response()->json(['data' => $this->bentuk($category->fresh())], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $category = TransactionCategory::findOrFail($id);
        $data = $request->validate([
            'nama' => 'required|string|max:100',
            'aktif' => 'sometimes|boolean',
        ]);

        $this->pastikanUnik($data['nama'], $category->type, $category->id);
        $category->update([
            'name' => $data['nama'],
            'is_active' => $data['aktif'] ?? $category->is_active,
        ]);

        return response()->json(['data' => $this->bentuk($category->fresh())]);
    }

    public function destroy(int $id): JsonResponse
    {
        $category = TransactionCategory::findOrFail($id);

        if ($category->transactions()->withTrashed()->exists()) {
            throw ValidationException::withMessages([
                'kategori' => ['Kategori sudah dipakai transaksi. Nonaktifkan saja agar riwayat tetap utuh.'],
            ]);
        }

        $category->delete();

        return response()->json(['message' => 'Kategori dihapus.']);
    }

    private function pastikanUnik(string $nama, string $jenis, ?int $kecuali = null): void
    {
        $exists = TransactionCategory::query()
            ->where('name', $nama)
            ->where('type', $jenis)
            ->when($kecuali, fn ($query) => $query->where('id', '!=', $kecuali))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'nama' => ['Kategori dengan nama dan jenis yang sama sudah ada.'],
            ]);
        }
    }

    private function bentuk(TransactionCategory $category): array
    {
        return [
            'id' => $category->id,
            'nama' => $category->name,
            'jenis' => $category->type,
            'aktif' => $category->is_active,
        ];
    }
}

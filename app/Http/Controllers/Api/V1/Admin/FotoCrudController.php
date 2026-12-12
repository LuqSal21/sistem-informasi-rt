<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** CRUD sederhana untuk entitas konten bergambar (fasilitas, struktur pengurus). */
abstract class FotoCrudController extends Controller
{
    /** @return class-string<Model> */
    abstract protected function model(): string;

    abstract protected function aturan(): array;

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->model()::orderBy('sort_order')->get()]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => $this->model()::findOrFail($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->siapkan($request);

        try {
            $item = $this->model()::create($data);
        } catch (\Throwable $e) {
            $this->hapusFoto($data['photo_path'] ?? null);
            throw $e;
        }

        return response()->json(['data' => $item->fresh()], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = $this->model()::findOrFail($id);
        $data = $this->siapkan($request);

        $fotoLama = $item->photo_path;
        try {
            $item->update($data);
        } catch (\Throwable $e) {
            $this->hapusFoto($data['photo_path'] ?? null);
            throw $e;
        }

        if (isset($data['photo_path'])) {
            $this->hapusFoto($fotoLama);
        }

        return response()->json(['data' => $item->fresh()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = $this->model()::findOrFail($id);

        $item->delete();
        $this->hapusFoto($item->photo_path);

        return response()->json(['message' => 'Data dihapus.']);
    }

    private function hapusFoto(?string $path): void
    {
        if ($path) {
            Storage::disk('local')->delete($path);
        }
    }

    private function siapkan(Request $request): array
    {
        $data = $request->validate([
            ...$this->aturan(),
            'is_published' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer|min:0|max:65000',
            'foto' => 'nullable|image|max:2048',
            'photo_position' => ['nullable', 'string', 'regex:/^\d{1,3}% \d{1,3}%$/'],
        ]);

        unset($data['foto']);

        if ($request->hasFile('foto')) {
            $path = $request->file('foto')->store('konten', 'local');
            abort_if($path === false, 500, 'Foto tidak dapat disimpan.');
            $data['photo_path'] = $path;
        }

        return $data;
    }
}

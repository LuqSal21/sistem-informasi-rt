<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

/** Logika bersama pengelolaan berita dan pengumuman. */
abstract class PostAdminController extends Controller
{
    /** @return class-string<Model> */
    abstract protected function model(): string;

    protected function aturanTambahan(): array
    {
        return [];
    }

    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'status' => 'nullable|in:draft,published',
            'q' => 'nullable|string|max:200',
        ]);

        $data = $this->model()::query()
            ->when($filter['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
            ->when($filter['q'] ?? null, fn ($q, $k) => $q->where('title', 'like', "%{$k}%"))
            ->latest()
            ->paginate($this->perHalaman($request));

        return response()->json([
            'data' => $data->getCollection()->map($this->untukAdmin(...)),
            'meta' => $this->meta($data),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => $this->untukAdmin($this->model()::findOrFail($id))]);
    }

    public function store(Request $request): JsonResponse
    {
        $isi = $this->siapkan($this->validasi($request));
        $isi['author_id'] = $request->user()->id;
        $coverPath = $this->simpanSampul($request);

        try {
            $item = retry(
                3,
                fn () => DB::transaction(fn () => $this->model()::create([...$isi, 'cover_path' => $coverPath])),
                0,
                fn (Throwable $error) => $error instanceof UniqueConstraintViolationException,
            );
        } catch (Throwable $error) {
            $this->hapusSampul($coverPath);

            throw $error;
        }

        return response()->json(['data' => $this->untukAdmin($item->refresh())], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $data = $this->validasi($request);
        $coverPath = $this->simpanSampul($request);

        try {
            [$item, $sampulLama] = DB::transaction(function () use ($id, $data, $coverPath) {
                $item = $this->model()::lockForUpdate()->findOrFail($id);
                $isi = $this->siapkan($data, $item);
                $sampulLama = $item->cover_path;
                if ($coverPath !== null) {
                    $isi['cover_path'] = $coverPath;
                }
                $item->update($isi);

                return [$item, $sampulLama];
            });
        } catch (Throwable $error) {
            $this->hapusSampul($coverPath);

            throw $error;
        }

        if ($coverPath !== null) {
            $this->hapusSampul($sampulLama);
        }

        return response()->json(['data' => $this->untukAdmin($item)]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->model()::findOrFail($id)->delete();

        return response()->json(['message' => 'Data dihapus.']);
    }

    public function publikasi(Request $request, int $id): JsonResponse
    {
        $request->validate(['publikasikan' => 'required|boolean']);

        $item = DB::transaction(function () use ($request, $id) {
            $item = $this->model()::lockForUpdate()->findOrFail($id);
            $item->update($request->boolean('publikasikan')
                ? ['status' => 'published', 'published_at' => $item->published_at ?? now()]
                : ['status' => 'draft']);

            return $item;
        });

        return response()->json(['data' => $this->untukAdmin($item)]);
    }

    private function validasi(Request $request): array
    {
        return $request->validate([
            'title' => 'required|string|max:200',
            'excerpt' => 'nullable|string|max:500',
            'body' => 'required|string|max:100000',
            'status' => 'required|in:draft,published',
            'published_at' => 'nullable|date',
            'cover' => 'nullable|image|max:2048',
            ...$this->aturanTambahan(),
        ]);
    }

    private function siapkan(array $data, ?Model $existing = null): array
    {
        unset($data['cover']);

        if ($data['status'] === 'published') {
            $data['published_at'] = $data['published_at'] ?? $existing?->published_at ?? now();
        } else {
            $data['published_at'] = null;
        }

        foreach (['published_at', 'expires_at'] as $kolom) {
            if (isset($data[$kolom])) {
                $data[$kolom] = Carbon::parse($data[$kolom])->setTimezone(config('app.timezone'));
            }
        }

        return $data;
    }

    private function simpanSampul(Request $request): ?string
    {
        if (! $request->hasFile('cover')) {
            return null;
        }

        $path = $request->file('cover')->store('sampul', 'local');
        abort_if($path === false, 500, 'Sampul gagal disimpan.');

        return $path;
    }

    private function hapusSampul(?string $path): void
    {
        if ($path !== null) {
            Storage::disk('local')->delete($path);
        }
    }

    private function untukAdmin(Model $item): array
    {
        $data = $item->toArray();
        if ($item->cover_path) {
            $data['cover_url'] = Storage::disk('local')->temporaryUrl($item->cover_path, now()->addMinutes(10));
        }

        return $data;
    }
}

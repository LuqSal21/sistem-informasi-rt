<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BeritaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate(['q' => 'nullable|string|max:200']);

        $data = News::tayang()
            ->when($filter['q'] ?? null, fn ($q, $kata) => $q->where('title', 'like', "%{$kata}%"))
            ->latest('published_at')
            ->paginate($this->perHalaman($request, 12), ['id', 'title', 'slug', 'excerpt', 'cover_path', 'published_at']);

        return response()->json([
            'data' => $data->items(),
            'meta' => $this->meta($data),
            'pesan' => $data->isEmpty() ? 'Belum ada berita atau pengumuman.' : null,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        return response()->json([
            'data' => News::tayang()->where('slug', $slug)->with('author:id,name')->firstOrFail(),
        ]);
    }

    public function sampul(string $slug): StreamedResponse
    {
        $path = News::tayang()->where('slug', $slug)->firstOrFail()->cover_path;
        $disk = Storage::disk('local');
        abort_unless($path && $disk->exists($path), 404);

        return $disk->response($path, headers: ['Cache-Control' => 'no-store', 'X-Content-Type-Options' => 'nosniff']);
    }
}

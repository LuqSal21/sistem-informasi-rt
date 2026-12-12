<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\BoardMember;
use App\Models\News;
use App\Services\KeuanganService;
use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;

class BerandaController extends Controller
{
    public function index(ProfilService $profil, KeuanganService $keuangan): JsonResponse
    {
        $ringkas = ['id', 'title', 'slug', 'excerpt', 'cover_path', 'published_at'];

        $berita = News::tayang()->latest('published_at')->limit(3)->get($ringkas);
        $pengumuman = Announcement::tayang()->aktif()->latest('published_at')->limit(3)->get($ringkas);
        $data = $profil->publik();

        return response()->json([
            'data' => [
                'hero' => $data['hero'],
                'hero2' => $data['hero2'],
                'hero3' => $data['hero3'],
                'logo_url' => $data['logo_url'],
                'sambutan_ketua' => $data['sambutan_ketua'],
                'deskripsi' => $data['deskripsi'],
                'berita_terbaru' => $berita,
                'pengumuman_terbaru' => $pengumuman,
                'pengurus' => BoardMember::where('is_published', true)->orderBy('sort_order')->limit(4)->get(),
                'keuangan' => $keuangan->ringkasan(denganGrafik: false),
            ],
            'pesan' => $berita->isEmpty() && $pengumuman->isEmpty() ? 'Belum ada berita atau pengumuman.' : null,
        ]);
    }
}

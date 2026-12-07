<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Http\Controllers\Controller;
use App\Models\BoardMember;
use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;

class ProfilController extends Controller
{
    public function show(ProfilService $profil): JsonResponse
    {
        $pengurus = BoardMember::where('is_published', true)->orderBy('sort_order')->get();

        return response()->json([
            'data' => [
                ...$profil->publik(),
                'pengurus' => $pengurus,
            ],
            'pesan' => $pengurus->isEmpty() ? 'Struktur pengurus belum tersedia.' : null,
        ]);
    }
}

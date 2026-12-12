<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\ProfilService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PengaturanController extends Controller
{
    public function show(ProfilService $profil): JsonResponse
    {
        return response()->json(['data' => $profil->semua()]);
    }

    /** Payload bersarang: {"profil": {...}, "kontak": {...}, "demografi": {...}}. Kunci yang tidak dikirim tidak diubah. */
    public function update(Request $request, ProfilService $profil): JsonResponse
    {
        $data = $request->validate(ProfilService::ATURAN);

        DB::transaction(function () use ($data) {
            foreach (ProfilService::KUNCI as $kunci) {
                if (Arr::has($data, $kunci)) {
                    Setting::simpan($kunci, Arr::get($data, $kunci));
                }
            }
        });

        return response()->json(['data' => $profil->semua()]);
    }

    public function media(Request $request, ProfilService $profil): JsonResponse
    {
        $data = $request->validate([
            'jenis' => 'required|in:logo,hero,hero2,hero3',
            'berkas' => 'required|image|max:3072',
        ]);

        $kunci = 'profil.'.($data['jenis'] === 'logo' ? 'logo_path' : $data['jenis'].'_path');
        $lama = Setting::ambil($kunci);

        $path = $request->file('berkas')->store('profil', 'public');
        abort_if($path === false, 500, 'Media tidak dapat disimpan.');

        try {
            Setting::simpan($kunci, $path);
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($path);
            throw $e;
        }

        if ($lama) {
            Storage::disk('public')->delete($lama);
        }

        return response()->json(['data' => $profil->semua()]);
    }
}

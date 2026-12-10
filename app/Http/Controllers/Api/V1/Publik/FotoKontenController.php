<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Models\BoardMember;
use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FotoKontenController
{
    public function __invoke(Request $request, string $jenis, int $id): StreamedResponse
    {
        $model = $jenis === 'fasilitas' ? Facility::class : BoardMember::class;
        $item = $model::findOrFail($id);
        $disk = Storage::disk('local');

        abort_unless($item->is_published || $request->hasValidSignature(), 404);
        abort_unless($item->photo_path && $disk->exists($item->photo_path), 404);

        return $disk->response($item->photo_path, headers: ['Cache-Control' => 'private, no-store']);
    }
}

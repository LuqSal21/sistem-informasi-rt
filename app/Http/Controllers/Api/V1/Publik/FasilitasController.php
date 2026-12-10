<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FasilitasController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate(['jenis' => 'sometimes|nullable|in:facility,service,procedure,event']);
        $data = Facility::where('is_published', true)
            ->when($filter['jenis'] ?? null, fn ($q, $jenis) => $q->where('type', $jenis))
            ->orderBy('sort_order')->orderBy('name')
            ->get();

        return response()->json([
            'data' => $data,
            'pesan' => $data->isEmpty() ? 'Informasi fasilitas dan layanan belum tersedia.' : null,
        ]);
    }
}

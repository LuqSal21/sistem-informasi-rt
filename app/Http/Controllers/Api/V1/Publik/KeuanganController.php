<?php

namespace App\Http\Controllers\Api\V1\Publik;

use App\Http\Controllers\Controller;
use App\Services\KeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KeuanganController extends Controller
{
    public function ringkasan(Request $request, KeuanganService $keuangan): JsonResponse
    {
        $filters = $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date|after_or_equal:dari',
        ]);

        return response()->json([
            'data' => $keuangan->ringkasan($filters['dari'] ?? null, $filters['sampai'] ?? null),
        ]);
    }
}

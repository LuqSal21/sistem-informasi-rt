<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Http\Resources\DueResource;
use App\Models\Due;
use App\Services\IuranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IuranController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $propertyId = $request->user()->property_id;
        $tagihan = $propertyId
            ? Due::with(['property', 'user', 'rule', 'payments'])
                ->where('property_id', $propertyId)
                ->orderByDesc('period')
                ->get()
            : collect();

        return response()->json([
            'data' => DueResource::collection($tagihan),
            'pesan' => $tagihan->isEmpty() ? IuranService::PESAN_KOSONG : null,
        ]);
    }
}

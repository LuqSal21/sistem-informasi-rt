<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Http\Resources\DuePaymentResource;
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

    public function lapor(Request $request, int $id, IuranService $iuran): JsonResponse
    {
        $tagihan = Due::where('property_id', $request->user()->property_id)
            ->whereNotNull('property_id')
            ->findOrFail($id);
        $data = $request->validate([
            'nominal' => ['required', 'integer', 'min:1', 'max:999999999999'],
            'tanggal_bayar' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'referensi' => ['nullable', 'string', 'max:150'],
            'bukti' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
        ]);

        $pembayaran = $iuran->catatPembayaran(
            $tagihan,
            [
                'amount' => $data['nominal'],
                'paid_at' => $data['tanggal_bayar'],
                'method' => 'transfer',
                'reference' => $data['referensi'] ?? null,
            ],
            $request->user(),
            $request->file('bukti')
        );

        return (new DuePaymentResource($pembayaran))->response()->setStatusCode(201);
    }
}

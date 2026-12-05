<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use App\Models\TransactionCategory;
use App\Services\KeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KeuanganController extends Controller
{
    public function index(Request $request, KeuanganService $keuangan): JsonResponse
    {
        $filters = $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date|after_or_equal:dari',
            'jenis' => 'nullable|in:income,expense',
            'kategori_id' => 'nullable|integer',
        ]);

        $transactions = Transaction::with('category')
            ->periode($filters['dari'] ?? null, $filters['sampai'] ?? null)
            ->when($filters['jenis'] ?? null, fn ($query, $jenis) => $query->where('type', $jenis))
            ->when($filters['kategori_id'] ?? null, fn ($query, $id) => $query->where('category_id', $id))
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate($this->perHalaman($request));

        return TransactionResource::collection($transactions)->additional([
            'ringkasan' => $keuangan->ringkasan($filters['dari'] ?? null, $filters['sampai'] ?? null, false),
            'pesan' => Transaction::query()->exists() ? null : KeuanganService::PESAN_KOSONG,
        ])->response();
    }

    public function kategori(): JsonResponse
    {
        return response()->json([
            'data' => TransactionCategory::query()
                ->orderBy('type')
                ->orderBy('name')
                ->get()
                ->map(fn (TransactionCategory $category) => [
                    'id' => $category->id,
                    'nama' => $category->name,
                    'jenis' => $category->type,
                ]),
        ]);
    }
}

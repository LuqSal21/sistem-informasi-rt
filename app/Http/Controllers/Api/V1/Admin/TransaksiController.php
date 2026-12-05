<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Models\Transaction;
use App\Services\KeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransaksiController extends Controller
{
    public function __construct(private KeuanganService $keuangan) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date|after_or_equal:dari',
            'jenis' => 'nullable|in:income,expense',
            'kategori_id' => 'nullable|integer',
            'q' => 'nullable|string|max:100',
        ]);

        $transactions = Transaction::with(['category', 'creator'])
            ->periode($filters['dari'] ?? null, $filters['sampai'] ?? null)
            ->when($filters['jenis'] ?? null, fn ($query, $type) => $query->where('type', $type))
            ->when($filters['kategori_id'] ?? null, fn ($query, $categoryId) => $query->where('category_id', $categoryId))
            ->when($filters['q'] ?? null, fn ($query, $search) => $query->where('description', 'like', "%{$search}%"))
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate($this->perHalaman($request));

        return TransactionResource::collection($transactions)->additional([
            'ringkasan' => $this->keuangan->ringkasan($filters['dari'] ?? null, $filters['sampai'] ?? null),
        ])->response();
    }

    public function ringkasan(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date|after_or_equal:dari',
        ]);

        return response()->json([
            'data' => $this->keuangan->ringkasan($filters['dari'] ?? null, $filters['sampai'] ?? null),
        ]);
    }

    public function show(int $id): TransactionResource
    {
        return new TransactionResource(Transaction::with(['category', 'creator'])->findOrFail($id));
    }

    public function store(TransactionRequest $request): JsonResponse
    {
        $transaction = $this->keuangan->catat(
            $request->dataTransaksi(),
            $request->user(),
            $request->file('bukti')
        );

        return (new TransactionResource($transaction->load(['category', 'creator'])))
            ->additional(['ringkasan' => $this->keuangan->ringkasan(denganGrafik: false)])
            ->response()
            ->setStatusCode(201);
    }

    public function update(TransactionRequest $request, int $id): JsonResponse
    {
        $transaction = $this->keuangan->ubah(
            Transaction::findOrFail($id),
            $request->dataTransaksi(),
            $request->user(),
            $request->file('bukti'),
            $request->boolean('hapus_bukti')
        );

        return (new TransactionResource($transaction->load(['category', 'creator'])))
            ->additional(['ringkasan' => $this->keuangan->ringkasan(denganGrafik: false)])
            ->response();
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->keuangan->hapus(Transaction::findOrFail($id), $request->user());

        return response()->json([
            'message' => 'Transaksi dihapus. Riwayatnya tetap tersimpan pada jejak audit.',
            'ringkasan' => $this->keuangan->ringkasan(denganGrafik: false),
        ]);
    }

    public function bukti(Request $request, int $id): StreamedResponse
    {
        $user = $request->user();
        $bolehLihat = ($user->isPengurus() && $user->hasPermission('keuangan.lihat'))
            || ($user->isWarga() && config('rt.keuangan.bukti_terlihat_warga'));

        abort_unless($bolehLihat, 403, 'Bukti transaksi tidak dapat diakses.');

        $transaction = Transaction::findOrFail($id);
        abort_unless(
            $transaction->proof_path && Storage::disk('local')->exists($transaction->proof_path),
            404
        );

        return Storage::disk('local')->response($transaction->proof_path);
    }
}

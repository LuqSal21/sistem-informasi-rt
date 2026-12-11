<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DuePaymentResource;
use App\Models\Due;
use App\Models\DuePayment;
use App\Services\IuranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IuranPembayaranController extends Controller
{
    public function __construct(private IuranService $iuran) {}

    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'status' => ['nullable', 'in:pending,verified,rejected'],
        ]);
        $pembayaran = DuePayment::with([
            'due.user:id,name',
            'due.property:id,code',
            'submitter:id,name',
        ])->where('status', $filter['status'] ?? DuePayment::PENDING)
            ->latest()
            ->paginate($this->perHalaman($request));

        return response()->json([
            'data' => $pembayaran->getCollection()->map(fn (DuePayment $payment) => [
                ...(new DuePaymentResource($payment))->resolve($request),
                'warga' => $payment->due->user->name,
                'properti' => $payment->due->property?->code,
                'periode' => $payment->due->period,
            ]),
            'meta' => $this->meta($pembayaran),
        ]);
    }

    public function store(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'nominal' => ['required', 'integer', 'min:1', 'max:999999999999'],
            'tanggal_bayar' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'metode' => ['required', 'in:tunai,transfer'],
            'referensi' => ['nullable', 'string', 'max:150'],
            'bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
            'langsung_verifikasi' => ['sometimes', 'boolean'],
            'kategori_id' => ['nullable', 'integer', 'exists:transaction_categories,id'],
        ]);

        $langsung = $request->boolean('langsung_verifikasi');
        $kategoriId = $data['kategori_id'] ?? null;

        abort_if(
            $kategoriId && ! $langsung,
            422,
            'Pencatatan ke kas hanya untuk pembayaran yang langsung terverifikasi.'
        );
        abort_if(
            $kategoriId && ! $request->user()->hasPermission('transaksi.catat'),
            403,
            'Anda tidak berizin mencatat transaksi.'
        );

        $pembayaran = $this->iuran->catatPembayaran(
            Due::findOrFail($id),
            [
                'amount' => $data['nominal'],
                'paid_at' => $data['tanggal_bayar'],
                'method' => $data['metode'],
                'reference' => $data['referensi'] ?? null,
            ],
            $request->user(),
            $request->file('bukti'),
            $langsung,
            $kategoriId
        );

        return (new DuePaymentResource($pembayaran))->response()->setStatusCode(201);
    }

    public function verifikasi(Request $request, int $id): DuePaymentResource
    {
        $data = $request->validate([
            'kategori_id' => ['nullable', 'integer', 'exists:transaction_categories,id'],
        ]);
        $kategoriId = $data['kategori_id'] ?? null;

        abort_if(
            $kategoriId && ! $request->user()->hasPermission('transaksi.catat'),
            403,
            'Anda tidak berizin mencatat transaksi.'
        );

        return new DuePaymentResource(
            $this->iuran->verifikasi(
                DuePayment::findOrFail($id),
                $request->user(),
                $kategoriId
            )
        );
    }

    public function tolak(Request $request, int $id): DuePaymentResource
    {
        $data = $request->validate([
            'alasan' => ['required', 'string', 'max:500'],
        ]);

        return new DuePaymentResource(
            $this->iuran->tolak(DuePayment::findOrFail($id), $request->user(), $data['alasan'])
        );
    }

    public function bukti(int $id): StreamedResponse
    {
        $pembayaran = DuePayment::findOrFail($id);
        abort_unless(
            $pembayaran->proof_path && Storage::disk('local')->exists($pembayaran->proof_path),
            404
        );

        return Storage::disk('local')->response($pembayaran->proof_path);
    }
}

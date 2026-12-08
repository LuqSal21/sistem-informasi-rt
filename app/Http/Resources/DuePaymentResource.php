<?php

namespace App\Http\Resources;

use App\Models\DuePayment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DuePaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canViewProof = $this->proof_path
            && $user?->isPengurus()
            && $user->hasPermission('iuran.kelola');

        return [
            'id' => $this->id,
            'tagihan_id' => $this->due_id,
            'nominal' => $this->amount,
            'tanggal_bayar' => $this->paid_at->toDateString(),
            'metode' => $this->method,
            'referensi' => $this->reference,
            'status' => $this->status,
            'status_label' => DuePayment::STATUS_LABEL[$this->status],
            'alasan_penolakan' => $this->rejection_reason,
            'diverifikasi_pada' => $this->verified_at,
            'ada_bukti' => (bool) $this->proof_path,
            'bukti_url' => $canViewProof ? route('iuran.pembayaran.bukti', $this->id) : null,
            'transaksi_id' => $user?->isPengurus() ? $this->transaction_id : null,
            'dicatat_oleh' => $this->when(
                $user?->isPengurus(),
                fn () => $this->submitter?->name
            ),
            'dibuat_pada' => $this->created_at,
        ];
    }
}

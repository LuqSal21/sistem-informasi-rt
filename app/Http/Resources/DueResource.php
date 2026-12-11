<?php

namespace App\Http\Resources;

use App\Models\DuePayment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DueResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'periode' => $this->period,
            'properti' => $this->whenLoaded('property', fn () => $this->property ? [
                'id' => $this->property->id,
                'kode' => $this->property->code,
            ] : null),
            'penanggung_jawab' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'nama' => $this->user->name,
            ]),
            'aturan' => $this->whenLoaded('rule', fn () => [
                'id' => $this->rule->id,
                'nama' => $this->rule->name,
            ]),
            'nominal' => $this->amount,
            'tenggat' => $this->due_date?->toDateString(),
            'dibayar' => $this->paid_amount,
            'sisa' => $this->remaining_amount,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'ada_pembayaran_menunggu' => $this->whenLoaded('payments', fn () => $this->payments->contains('status', DuePayment::PENDING)),
            'pembayaran' => $this->whenLoaded('payments', fn () => DuePaymentResource::collection($this->payments)),
        ];
    }
}

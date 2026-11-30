<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canViewProof = $this->proof_path && $user
            && (($user->isPengurus() && $user->hasPermission('keuangan.lihat'))
                || ($user->isWarga() && config('rt.keuangan.bukti_terlihat_warga')));

        return [
            'id' => $this->id,
            'tanggal' => $this->transaction_date->toDateString(),
            'jenis' => $this->type,
            'jenis_label' => $this->type === 'income' ? 'Pemasukan' : 'Pengeluaran',
            'kategori' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'nama' => $this->category->name,
            ]),
            'nominal' => $this->amount,
            'deskripsi' => $this->description,
            'ada_bukti' => (bool) $this->proof_path,
            'bukti_url' => $canViewProof ? route('transaksi.bukti', $this->id) : null,
            'dicatat_oleh' => $this->when($user?->isPengurus(), fn () => $this->creator?->name),
            'dibuat_pada' => $this->created_at,
            'diperbarui_pada' => $this->updated_at,
        ];
    }
}

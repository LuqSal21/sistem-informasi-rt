<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ComplaintResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'kategori' => $this->category,
            'subjek' => $this->subject,
            'isi' => $this->content,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'tanggapan' => $this->response,
            'ditanggapi_oleh' => $this->whenLoaded('responder', fn () => $this->responder?->role_label),
            'ditanggapi_pada' => $this->responded_at,
            'selesai_pada' => $this->resolved_at,
            'pelapor' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'nama' => $this->user->name,
                'telepon' => $this->user->phone,
            ]),
            'dibuat_pada' => $this->created_at,
            'diperbarui_pada' => $this->updated_at,
        ];
    }
}

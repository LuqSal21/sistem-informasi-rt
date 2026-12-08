<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DueRuleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->name,
            'nominal_dihuni' => $this->amount,
            'nominal_kosong' => $this->vacant_amount,
            'nominal_per_10_kamar' => $this->amount_per_10_rooms,
            'keterangan' => $this->description,
            'aktif' => $this->is_active,
        ];
    }
}

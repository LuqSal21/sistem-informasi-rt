<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->name,
            'email' => $this->email,
            'telepon' => $this->phone,
            'peran' => $this->role,
            'peran_label' => $this->role_label,
            'izin' => $this->permissions(),
            'izin_tambahan' => $this->extra_permissions ?? [],
            'aktif' => $this->is_active,
            'property_id' => $this->property_id,
            'login_terakhir' => $this->last_login_at,
        ];
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;

class Facility extends Model
{
    protected $fillable = ['name', 'type', 'description', 'photo_path', 'photo_position', 'is_published', 'sort_order'];

    protected $hidden = ['photo_path'];

    protected $appends = ['photo_url'];

    protected function casts(): array
    {
        return ['is_published' => 'boolean'];
    }

    public function getPhotoUrlAttribute(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        $parameters = ['jenis' => 'fasilitas', 'id' => $this->getKey()];

        return $this->is_published
            ? route('publik.foto-konten', $parameters)
            : URL::temporarySignedRoute('publik.foto-konten', now()->addMinutes(10), $parameters);
    }
}

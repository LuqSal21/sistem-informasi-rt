<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

trait GeneratesSlug
{
    public static function bootGeneratesSlug(): void
    {
        static::creating(function ($model) {
            if (empty($model->slug)) {
                $model->slug = static::slugUnik($model->title);
            }
        });
    }

    protected static function slugUnik(string $judul): string
    {
        $dasar = Str::limit(Str::slug($judul) ?: 'tanpa-judul', 200, '');
        $slug = $dasar;
        $i = 2;

        while (static::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $dasar.'-'.$i++;
        }

        return $slug;
    }
}

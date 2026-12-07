<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use Auditable;

    protected $fillable = ['key', 'value'];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }

    public static function ambil(string $key, mixed $default = null): mixed
    {
        return static::query()->where('key', $key)->first()?->value ?? $default;
    }

    public static function ambilBanyak(array $keys): array
    {
        $baris = static::query()->whereIn('key', $keys)->get()->pluck('value', 'key');

        return collect($keys)->mapWithKeys(fn ($k) => [$k => $baris[$k] ?? null])->all();
    }

    public static function simpan(string $key, mixed $value): static
    {
        return static::updateOrCreate(['key' => $key], ['value' => $value]);
    }
}

<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use Auditable, HasApiTokens, HasFactory, Notifiable;

    public const ROLE_WARGA = 'warga';

    protected $attributes = ['role' => self::ROLE_WARGA, 'is_active' => true];

    protected array $auditAbaikan = ['last_login_at'];

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'role',
        'extra_permissions',
        'is_active',
        'property_id',
        'last_login_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'extra_permissions' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function isWarga(): bool
    {
        return $this->role === self::ROLE_WARGA;
    }

    public function isPengurus(): bool
    {
        return ! $this->isWarga() && array_key_exists($this->role, config('rt.peran'));
    }

    public function permissions(): array
    {
        if (! $this->isPengurus()) {
            return [];
        }

        $dasar = config("rt.matriks_izin.{$this->role}", []);

        return array_values(array_unique(array_merge($dasar, $this->extra_permissions ?? [])));
    }

    public function hasPermission(string $izin): bool
    {
        return in_array($izin, $this->permissions(), true);
    }

    public function getRoleLabelAttribute(): string
    {
        return config('rt.peran')[$this->role] ?? $this->role;
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}

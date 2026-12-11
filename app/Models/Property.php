<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Property extends Model
{
    protected $fillable = [
        'code',
        'address',
        'status',
        'room_count',
        'notes',
    ];

    protected function casts(): array
    {
        return ['room_count' => 'integer'];
    }

    protected static function booted(): void
    {
        static::created(fn (Property $property) => $property->catatRiwayatIuran());

        static::updated(function (Property $property) {
            if ($property->wasChanged(['status', 'room_count'])) {
                $property->catatRiwayatIuran();
            }
        });
    }

    public function tarifIuran(string $periode, DueRule $aturan): ?int
    {
        $kondisi = DB::table('property_due_histories')
            ->where('property_id', $this->id)
            ->where('effective_period', '<=', $periode)
            ->orderByDesc('effective_period')
            ->first();

        if (! $kondisi) {
            return null;
        }

        if ($kondisi->status === 'vacant') {
            return $aturan->vacant_amount;
        }

        if ($kondisi->room_count === null) {
            return $aturan->amount;
        }

        $jumlahKamar = (int) $kondisi->room_count;
        if ($jumlahKamar < 1 || $jumlahKamar % 10 !== 0) {
            return null;
        }

        return intdiv($jumlahKamar, 10) * $aturan->amount_per_10_rooms;
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function dues(): HasMany
    {
        return $this->hasMany(Due::class);
    }

    private function catatRiwayatIuran(): void
    {
        DB::table('property_due_histories')->updateOrInsert(
            [
                'property_id' => $this->id,
                'effective_period' => now()->format('Y-m'),
            ],
            [
                'status' => $this->status,
                'room_count' => $this->room_count,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}

<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DueRule extends Model
{
    use Auditable;

    protected $fillable = [
        'name',
        'amount',
        'vacant_amount',
        'amount_per_10_rooms',
        'due_day',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'vacant_amount' => 'integer',
            'amount_per_10_rooms' => 'integer',
            'due_day' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function dues(): HasMany
    {
        return $this->hasMany(Due::class);
    }
}

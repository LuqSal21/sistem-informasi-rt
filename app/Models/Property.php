<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Property extends Model
{
    protected $fillable = [
        'code',
        'address',
        'status',
        'notes',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}

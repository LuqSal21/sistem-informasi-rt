<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Due extends Model
{
    use Auditable;

    public const PAID = 'paid';

    public const PARTIAL = 'partial';

    public const OVERDUE = 'overdue';

    public const UNPAID = 'unpaid';

    protected $fillable = [
        'user_id',
        'property_id',
        'due_rule_id',
        'period',
        'amount',
        'due_date',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return ['amount' => 'integer', 'due_date' => 'date'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function rule(): BelongsTo
    {
        return $this->belongsTo(DueRule::class, 'due_rule_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(DuePayment::class);
    }
}

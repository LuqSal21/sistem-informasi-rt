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

    public const STATUS_LABEL = [
        self::PAID => 'Lunas',
        self::PARTIAL => 'Dibayar sebagian',
        self::OVERDUE => 'Menunggak',
        self::UNPAID => 'Belum dibayar',
    ];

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

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function rule(): BelongsTo
    {
        return $this->belongsTo(DueRule::class, 'due_rule_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(DuePayment::class);
    }

    public function getPaidAmountAttribute(): int
    {
        $payments = $this->relationLoaded('payments')
            ? $this->payments
            : $this->payments()->get();

        return (int) $payments->where('status', DuePayment::VERIFIED)->sum('amount');
    }

    public function getRemainingAmountAttribute(): int
    {
        return max(0, $this->amount - $this->paid_amount);
    }

    public function getStatusAttribute(): string
    {
        if ($this->paid_amount >= $this->amount) {
            return self::PAID;
        }

        if ($this->due_date && $this->due_date->lt(today())) {
            return self::OVERDUE;
        }

        return $this->paid_amount > 0 ? self::PARTIAL : self::UNPAID;
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUS_LABEL[$this->status];
    }
}

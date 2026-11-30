<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Transaction extends Model
{
    use Auditable, SoftDeletes;

    public const INCOME = 'income';

    public const EXPENSE = 'expense';

    protected $fillable = [
        'type',
        'transaction_date',
        'category_id',
        'amount',
        'description',
        'proof_path',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'amount' => 'integer',
        ];
    }

    public function scopePeriode(Builder $query, ?string $dari, ?string $sampai): Builder
    {
        return $query->when($dari, fn (Builder $query, string $tanggal) => $query->whereDate('transaction_date', '>=', $tanggal))
            ->when($sampai, fn (Builder $query, string $tanggal) => $query->whereDate('transaction_date', '<=', $tanggal));
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TransactionCategory::class, 'category_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function duePayment(): HasOne
    {
        return $this->hasOne(DuePayment::class, 'transaction_id');
    }
}

<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DuePayment extends Model
{
    use Auditable;

    public const PENDING = 'pending';

    public const VERIFIED = 'verified';

    public const REJECTED = 'rejected';

    protected $fillable = [
        'due_id',
        'amount',
        'paid_at',
        'method',
        'reference',
        'proof_path',
        'status',
        'submitted_by',
        'verified_by',
        'verified_at',
        'rejection_reason',
        'transaction_id',
    ];

    protected function casts(): array
    {
        return ['amount' => 'integer', 'paid_at' => 'date', 'verified_at' => 'datetime'];
    }

    public function due(): BelongsTo
    {
        return $this->belongsTo(Due::class);
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class)->withTrashed();
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }
}

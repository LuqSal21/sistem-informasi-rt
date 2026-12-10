<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Complaint extends Model
{
    public const STATUS_LABEL = [
        'submitted' => 'Diajukan',
        'in_review' => 'Sedang diproses',
        'resolved' => 'Selesai',
        'rejected' => 'Ditolak',
    ];

    protected $fillable = [
        'user_id', 'category', 'subject', 'content', 'status', 'response',
        'responded_by', 'responded_at', 'resolved_at',
    ];

    protected $attributes = [
        'status' => 'submitted',
    ];

    protected function casts(): array
    {
        return ['responded_at' => 'datetime', 'resolved_at' => 'datetime'];
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUS_LABEL[$this->status] ?? ($this->status ?? 'Diajukan');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }
}

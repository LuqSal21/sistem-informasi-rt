<?php

namespace App\Models;

use App\Models\Concerns\GeneratesSlug;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Announcement extends Model
{
    use GeneratesSlug, SoftDeletes;

    protected $table = 'announcements';

    protected $fillable = [
        'title', 'slug', 'excerpt', 'body', 'cover_path', 'status', 'published_at',
        'author_id', 'expires_at', 'is_pinned',
    ];

    protected $hidden = ['cover_path'];

    protected $appends = ['cover_url'];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'expires_at' => 'datetime',
            'is_pinned' => 'boolean',
        ];
    }

    public function scopeTayang(Builder $q): Builder
    {
        return $q->where('status', 'published')->where('published_at', '<=', now());
    }

    public function scopeAktif(Builder $q): Builder
    {
        return $q->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }

    public function getCoverUrlAttribute(): ?string
    {
        return $this->cover_path ? route('publik.pengumuman.sampul', ['slug' => $this->slug]) : null;
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}

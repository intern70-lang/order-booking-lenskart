<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Escalation extends Model
{
    protected $fillable = [
        'order_id',
        'raised_by_user_id',
        'reason',
        'status',
        'resolved_by_user_id',
        'resolution_notes',
        'resolved_at',
    ];

    protected $casts = ['resolved_at' => 'datetime'];

    const STATUS_OPEN     = 'open';
    const STATUS_RESOLVED = 'resolved';

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function raisedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'raised_by_user_id');
    }

    public function resolvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by_user_id');
    }
}

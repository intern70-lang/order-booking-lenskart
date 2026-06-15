<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_user_id',
        'service_id',
        'category_id',
        'assigned_worker_id',
        'status',
        'assigned_at',
        'in_progress_at',
        'submitted_at',
        'revision_requested_at',
        'completed_at',
        'cancelled_at',
        'total_amount',
        'credits_used',
        'internal_notes',
    ];

    protected $casts = [
        'credits_used'            => 'integer',
        'assigned_at'             => 'datetime',
        'in_progress_at'          => 'datetime',
        'submitted_at'            => 'datetime',
        'revision_requested_at'   => 'datetime',
        'completed_at'            => 'datetime',
        'cancelled_at'            => 'datetime',
    ];

    // Status constants
    const STATUS_PENDING    = 'pending';
    const STATUS_ASSIGNED   = 'assigned';
    const STATUS_IN_PROGRESS = 'in_progress';
    const STATUS_COMPLETED  = 'completed';
    const STATUS_CANCELLED  = 'cancelled';

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_user_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function assignedWorker(): BelongsTo
    {
        return $this->belongsTo(Worker::class, 'assigned_worker_id');
    }

    public function fieldValues(): HasMany
    {
        return $this->hasMany(OrderFieldValue::class);
    }

    public function deliverables(): HasMany
    {
        return $this->hasMany(OrderDeliverable::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function selections(): HasMany
    {
        return $this->hasMany(OrderSelection::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(OrderComment::class)->orderBy('created_at');
    }

    public function revisions(): HasMany
    {
        return $this->hasMany(Revision::class)->orderByDesc('created_at');
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    public function escalation(): HasOne
    {
        return $this->hasOne(Escalation::class);
    }
}

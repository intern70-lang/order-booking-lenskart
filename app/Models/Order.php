<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        'internal_notes',
    ];

    protected $casts = [
        'assigned_at' => 'datetime',
        'in_progress_at' => 'datetime',
        'submitted_at' => 'datetime',
        'revision_requested_at' => 'datetime',
        'completed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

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
}

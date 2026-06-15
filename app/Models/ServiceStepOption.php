<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceStepOption extends Model
{
    use HasFactory;

    protected $fillable = ['service_step_id', 'label', 'description', 'credit_cost', 'is_default', 'sort_order'];

    protected $casts = [
        'credit_cost' => 'decimal:2',
        'is_default' => 'boolean',
    ];

    public function step(): BelongsTo
    {
        return $this->belongsTo(ServiceStep::class, 'service_step_id');
    }
}

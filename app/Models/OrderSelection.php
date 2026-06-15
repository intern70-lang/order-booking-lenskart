<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderSelection extends Model
{
    protected $fillable = [
        'order_id',
        'service_step_id',
        'service_step_option_id',
        'step_name',
        'option_label',
        'credit_cost',
    ];

    protected $casts = [
        'credit_cost' => 'integer',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function step(): BelongsTo
    {
        return $this->belongsTo(ServiceStep::class, 'service_step_id');
    }

    public function option(): BelongsTo
    {
        return $this->belongsTo(ServiceStepOption::class, 'service_step_option_id');
    }
}

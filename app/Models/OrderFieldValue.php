<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderFieldValue extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'dynamic_field_id',
        'value_text',
        'value_json',
        'value_number',
    ];

    protected $casts = [
        'value_json' => 'array',
        'value_number' => 'decimal:6',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function field(): BelongsTo
    {
        return $this->belongsTo(DynamicField::class, 'dynamic_field_id');
    }
}

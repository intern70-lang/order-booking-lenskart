<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderDeliverable extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'uploaded_by_user_id',
        'type',
        'disk',
        'path',
        'original_name',
        'size_bytes',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}

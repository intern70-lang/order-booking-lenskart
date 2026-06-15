<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'user_id',
        'credit_package_id',
        'type',
        'credits',
        'description',
        'amount',
        'currency',
        'status',
        'metadata',
    ];

    protected $casts = [
        'credits'  => 'integer',
        'amount'   => 'decimal:2',
        'metadata' => 'array',
    ];

    // type constants
    const TYPE_CREDIT_PURCHASE = 'credit_purchase';
    const TYPE_CREDIT_SPEND    = 'credit_spend';
    const TYPE_REVISION_CHARGE = 'revision_charge';
    const TYPE_REFUND          = 'refund';

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function creditPackage(): BelongsTo
    {
        return $this->belongsTo(CreditPackage::class);
    }
}

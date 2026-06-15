<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class CreditPackage extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'price_cents',
        'base_credits',
        'bonus_credits',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'price_cents'   => 'integer',
        'base_credits'  => 'integer',
        'bonus_credits' => 'integer',
        'is_active'     => 'boolean',
        'sort_order'    => 'integer',
    ];

    /** Total credits this package grants (base + bonus). */
    public function getTotalCreditsAttribute(): int
    {
        return $this->base_credits + $this->bonus_credits;
    }

    /** Price formatted as dollars. */
    public function getPriceFormattedAttribute(): string
    {
        return '$' . number_format($this->price_cents / 100, 2);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('price_cents');
    }
}

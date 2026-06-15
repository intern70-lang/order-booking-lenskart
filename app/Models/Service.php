<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id', 'name', 'slug', 'description', 
        'status', 'service_image', 'base_credit_cost', 
        'delivery_days', 'free_revisions', 'extra_revision_cost'
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function templates(): HasMany
    {
        return $this->hasMany(ServiceDynamicFormTemplate::class, 'service_id');
    }

    public function steps(): HasMany
    {
        return $this->hasMany(ServiceStep::class);
    }

    public function skills()
    {
        return $this->belongsToMany(Skill::class, 'service_skill');
    }
}

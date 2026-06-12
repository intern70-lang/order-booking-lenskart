<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServiceDynamicFormTemplate extends Model
{
    use HasFactory;

    protected $table = 'service_dynamic_form_templates';
    protected $fillable = ['service_id', 'name'];

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function fields(): HasMany
    {
        return $this->hasMany(DynamicField::class, 'template_id');
    }
}

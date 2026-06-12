<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DynamicField extends Model
{
    use HasFactory;

    protected $fillable = [
        'template_id',
        'key',
        'type',
        'label',
        'placeholder',
        'help_text',
        'required',
        'unique',
        'readonly',
        'disabled',
        'visible',
        'searchable',
        'sortable',
        'filterable',
        'min_length',
        'max_length',
        'min_value',
        'max_value',
        'regex_pattern',
        'allowed_extensions',
        'allowed_file_size',
        'validation_rules',
        'config',
        'sort_order',
    ];

    protected $casts = [
        'validation_rules' => 'array',
        'config' => 'array',
        'required' => 'boolean',
        'unique' => 'boolean',
        'readonly' => 'boolean',
        'disabled' => 'boolean',
        'visible' => 'boolean',
        'searchable' => 'boolean',
        'sortable' => 'boolean',
        'filterable' => 'boolean',
    ];

    public function template(): BelongsTo
    {
        return $this->belongsTo(ServiceDynamicFormTemplate::class, 'template_id');
    }

    public function values(): HasMany
    {
        return $this->hasMany(OrderFieldValue::class, 'dynamic_field_id');
    }
}

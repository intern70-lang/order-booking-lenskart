<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Category extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'description'];

    public function services(): HasMany
    {
        return $this->hasMany(Service::class);
    }

    public function formTemplate(): HasOne
    {
        return $this->hasOne(DynamicFormTemplate::class);
    }
}

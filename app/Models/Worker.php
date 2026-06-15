<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Worker extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'status',
        'phone',
        'bio',
        'experience_years',
        'portfolio_url',
        'skill_group_id',
        'selected_skills',
    ];

    protected $casts = [
        'selected_skills' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'assigned_worker_id');
    }

    public function skillGroup(): BelongsTo
    {
        return $this->belongsTo(SkillGroup::class, 'skill_group_id');
    }


    public function getFullNameAttribute(): string
    {
        return $this->user?->name ?? '';
    }

    public function getEmailAttribute(): string
    {
        return $this->user?->email ?? '';
    }
}

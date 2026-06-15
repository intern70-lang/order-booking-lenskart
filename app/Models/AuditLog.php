<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'event',
        'entity_type',
        'entity_id',
        'actor_user_id',
        'payload',
    ];

    protected $casts = [
        'payload' => 'array',
    ];

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }

    /** Convenience static logger */
    public static function record(string $event, ?Model $entity = null, array $payload = []): self
    {
        return static::create([
            'event'         => $event,
            'entity_type'   => $entity ? class_basename($entity) : null,
            'entity_id'     => $entity?->getKey(),
            'actor_user_id' => auth()->id(),
            'payload'       => $payload ?: null,
        ]);
    }
}

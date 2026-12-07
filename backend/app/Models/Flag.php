<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Flag extends Model
{
    /** Types signalables exposés à l'API → classe Eloquent. */
    public const TYPES = ['offer' => Offer::class, 'company' => Company::class, 'user' => User::class];

    protected $attributes = ['statut' => 'ouvert'];

    protected $fillable = ['reporter_id', 'flaggable_type', 'flaggable_id', 'motif', 'description', 'statut', 'handled_by', 'resolution', 'handled_at'];

    protected function casts(): array
    {
        return ['handled_at' => 'datetime'];
    }

    public function flaggable(): MorphTo
    {
        return $this->morphTo();
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }
}

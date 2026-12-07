<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InterviewSlot extends Model
{
    protected $fillable = ['interview_id', 'starts_at', 'chosen'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'chosen' => 'boolean'];
    }

    public function interview(): BelongsTo
    {
        return $this->belongsTo(Interview::class);
    }
}

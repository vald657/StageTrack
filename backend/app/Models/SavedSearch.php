<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavedSearch extends Model
{
    protected $attributes = ['alerte_active' => true];

    protected $fillable = ['student_profile_id', 'nom', 'criteres', 'alerte_active', 'last_notified_at'];

    protected function casts(): array
    {
        return ['criteres' => 'array', 'alerte_active' => 'boolean', 'last_notified_at' => 'datetime'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_profile_id');
    }
}

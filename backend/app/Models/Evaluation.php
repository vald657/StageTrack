<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Evaluation extends Model
{
    /** Grille de compétences par défaut (notes de 1 à 5). */
    public const CRITERES = ['competences_techniques', 'autonomie', 'travail_en_equipe', 'communication', 'ponctualite', 'esprit_initiative'];

    protected $fillable = ['internship_id', 'criteres', 'note_globale', 'appreciation'];

    protected function casts(): array
    {
        return ['criteres' => 'array', 'note_globale' => 'float'];
    }

    public function internship(): BelongsTo
    {
        return $this->belongsTo(Internship::class);
    }
}

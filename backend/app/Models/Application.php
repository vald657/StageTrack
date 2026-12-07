<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Application extends Model
{
    use HasFactory;

    /** Colonnes du kanban, dans l'ordre d'affichage. */
    public const STATUTS = ['recue', 'preselectionnee', 'entretien', 'acceptee', 'refusee', 'retiree'];

    /** Transitions autorisées pour l'entreprise. */
    public const TRANSITIONS = [
        'recue' => ['preselectionnee', 'entretien', 'acceptee', 'refusee'],
        'preselectionnee' => ['entretien', 'acceptee', 'refusee', 'recue'],
        'entretien' => ['acceptee', 'refusee', 'preselectionnee'],
        'acceptee' => [],
        'refusee' => [],
        'retiree' => [],
    ];

    protected $attributes = ['statut' => 'recue'];

    protected $fillable = ['offer_id', 'student_profile_id', 'lettre_motivation', 'statut', 'responded_at', 'reminded_at'];

    protected function casts(): array
    {
        return ['responded_at' => 'datetime', 'reminded_at' => 'datetime'];
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_profile_id');
    }

    public function interviews(): HasMany
    {
        return $this->hasMany(Interview::class);
    }

    public function internship(): HasOne
    {
        return $this->hasOne(Internship::class);
    }

    public function canMoveTo(string $statut): bool
    {
        return in_array($statut, self::TRANSITIONS[$this->statut] ?? [], true);
    }
}

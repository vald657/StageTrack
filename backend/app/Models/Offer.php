<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Offer extends Model
{
    use HasFactory;

    public const STATUTS = ['brouillon', 'en_attente', 'publiee', 'refusee', 'cloturee'];
    public const MODES = ['presentiel', 'hybride', 'teletravail'];

    protected $attributes = ['statut' => 'brouillon', 'mode' => 'presentiel'];

    protected $fillable = [
        'company_id', 'titre', 'description', 'domaine', 'ville', 'mode', 'duree_mois', 'indemnite',
        'niveau_requis', 'filieres', 'competences', 'date_limite', 'statut', 'moderation_note', 'published_at',
    ];

    protected function casts(): array
    {
        return [
            'filieres' => 'array',
            'competences' => 'array',
            'date_limite' => 'date:Y-m-d',
            'published_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function flags(): MorphMany
    {
        return $this->morphMany(Flag::class, 'flaggable');
    }

    /** Offres visibles publiquement : publiées et non expirées. */
    public function scopeVisible(Builder $q): Builder
    {
        return $q->where('statut', 'publiee')->whereDate('date_limite', '>=', now()->toDateString());
    }

    /** Filtres de recherche partagés par le catalogue et les alertes. */
    public function scopeSearch(Builder $q, array $c): Builder
    {
        return $q
            ->when($c['q'] ?? null, fn ($q, $term) => $q->where(fn ($q) => $q
                ->where('titre', 'like', "%{$term}%")
                ->orWhere('description', 'like', "%{$term}%")
                ->orWhereHas('company', fn ($q) => $q->where('raison_sociale', 'like', "%{$term}%"))))
            ->when($c['ville'] ?? null, fn ($q, $v) => $q->where('ville', $v))
            ->when($c['domaine'] ?? null, fn ($q, $v) => $q->where('domaine', $v))
            ->when($c['mode'] ?? null, fn ($q, $v) => $q->where('mode', $v));
    }

    public function matchesCriteria(array $c): bool
    {
        return static::query()->whereKey($this->id)->search($c)->exists();
    }
}

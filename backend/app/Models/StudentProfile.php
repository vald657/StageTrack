<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProfile extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'filiere', 'niveau', 'ville', 'etablissement', 'competences', 'bio', 'cv_path'];

    protected $hidden = ['cv_path'];

    protected function casts(): array
    {
        return ['competences' => 'array'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function favoriteOffers(): BelongsToMany
    {
        return $this->belongsToMany(Offer::class, 'favorites')->withTimestamps();
    }

    public function savedSearches(): HasMany
    {
        return $this->hasMany(SavedSearch::class);
    }

    /** Pourcentage de complétion du profil (affiché dans le tableau de bord). */
    public function completion(): int
    {
        $fields = ['filiere', 'niveau', 'ville', 'etablissement', 'bio', 'cv_path'];
        $filled = collect($fields)->filter(fn ($f) => filled($this->{$f}))->count()
            + (empty($this->competences) ? 0 : 1);

        return (int) round($filled / (count($fields) + 1) * 100);
    }
}

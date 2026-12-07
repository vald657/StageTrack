<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Internship extends Model
{
    use HasFactory;

    protected $attributes = ['statut' => 'en_cours'];

    protected $fillable = ['application_id', 'date_debut', 'date_fin', 'statut', 'completed_at'];

    protected function casts(): array
    {
        return ['date_debut' => 'date:Y-m-d', 'date_fin' => 'date:Y-m-d', 'completed_at' => 'datetime'];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    public function weeklyReports(): HasMany
    {
        return $this->hasMany(WeeklyReport::class)->orderBy('semaine');
    }

    public function evaluation(): HasOne
    {
        return $this->hasOne(Evaluation::class);
    }

    public function certificate(): HasOne
    {
        return $this->hasOne(Certificate::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(CompanyReview::class);
    }

    public function student(): StudentProfile
    {
        return $this->application->student;
    }

    public function company(): Company
    {
        return $this->application->offer->company;
    }

    /** Nombre de semaines écoulées depuis le début (rapports attendus à ce jour). */
    public function expectedReports(): int
    {
        $end = now()->min($this->date_fin);
        if ($end->lt($this->date_debut)) {
            return 0;
        }

        return intdiv((int) $this->date_debut->diffInDays($end), 7);
    }

    public function currentWeek(): int
    {
        return max(1, intdiv((int) $this->date_debut->diffInDays(now()), 7) + 1);
    }
}

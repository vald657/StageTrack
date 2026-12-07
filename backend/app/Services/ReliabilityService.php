<?php

namespace App\Services;

use App\Models\Application;
use App\Models\Company;
use App\Models\CompanyReview;
use App\Models\Flag;

/**
 * Fonctionnalité 8 : score de fiabilité d'une entreprise (0-100).
 * 40 % délai de réponse, 40 % avis des anciens stagiaires, 20 % signalements fondés.
 */
class ReliabilityService
{
    public function forCompany(Company $company): array
    {
        $apps = Application::query()
            ->whereHas('offer', fn ($q) => $q->where('company_id', $company->id))
            ->where('statut', '!=', 'retiree');

        $total = (clone $apps)->count();
        $responded = (clone $apps)->whereNotNull('responded_at')->get(['created_at', 'responded_at']);
        $avgDays = $responded->isEmpty()
            ? null
            : round($responded->avg(fn ($a) => $a->created_at->diffInHours($a->responded_at) / 24), 1);
        $responseRate = $total ? round($responded->count() / $total * 100) : null;

        $reviews = CompanyReview::where('company_id', $company->id);
        $avgRating = (clone $reviews)->avg('note');
        $reviewCount = (clone $reviews)->count();

        $offerIds = $company->offers()->pluck('id');
        $upheldFlags = Flag::where('statut', 'fonde')
            ->where(fn ($q) => $q
                ->where(fn ($q) => $q->where('flaggable_type', 'company')->where('flaggable_id', $company->id))
                ->orWhere(fn ($q) => $q->where('flaggable_type', 'offer')->whereIn('flaggable_id', $offerIds)))
            ->count();

        // Délai : ≤ 2 jours = 40 pts, dégressif jusqu'à 0 à 14 jours. Sans historique : neutre.
        $responsePts = $avgDays === null ? 20 : max(0, min(40, 40 - ($avgDays - 2) * 40 / 12));
        $ratingPts = $avgRating === null ? 20 : ($avgRating - 1) / 4 * 40;
        $flagPts = max(0, 20 - $upheldFlags * 10);

        return [
            'score' => (int) round($responsePts + $ratingPts + $flagPts),
            'delai_moyen_reponse_jours' => $avgDays,
            'taux_reponse' => $responseRate,
            'note_moyenne' => $avgRating === null ? null : round((float) $avgRating, 1),
            'nombre_avis' => $reviewCount,
            'signalements_fondes' => $upheldFlags,
        ];
    }
}

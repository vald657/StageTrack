<?php

namespace App\Services;

use App\Models\Offer;
use App\Models\SavedSearch;
use App\Notifications\StageTrackNotification;

/**
 * Fonctionnalité 2 : quand une offre est publiée, prévenir les étudiants
 * dont une recherche enregistrée correspond.
 */
class SavedSearchAlerter
{
    public function offerPublished(Offer $offer): int
    {
        $sent = 0;
        SavedSearch::with('student.user')->where('alerte_active', true)->chunkById(100, function ($searches) use ($offer, &$sent) {
            foreach ($searches as $search) {
                if (! $offer->matchesCriteria($search->criteres ?? [])) {
                    continue;
                }
                $search->student->user->notify(new StageTrackNotification('saved_search_match', [
                    'recherche' => $search->nom,
                    'offre' => $offer->titre,
                    'ville' => $offer->ville,
                ], "/offres/{$offer->id}"));
                $search->update(['last_notified_at' => now()]);
                $sent++;
            }
        });

        return $sent;
    }
}

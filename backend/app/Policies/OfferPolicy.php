<?php

namespace App\Policies;

use App\Models\Offer;
use App\Models\User;

class OfferPolicy
{
    /** Offre publiée visible par tous ; sinon propriétaire ou admin. */
    public function view(?User $user, Offer $offer): bool
    {
        return $offer->statut === 'publiee' || $this->own($user, $offer) || $user?->isAdmin();
    }

    public function manage(User $user, Offer $offer): bool
    {
        return $this->own($user, $offer);
    }

    private function own(?User $user, Offer $offer): bool
    {
        return $user?->isCompany() && $user->company?->id === $offer->company_id;
    }
}

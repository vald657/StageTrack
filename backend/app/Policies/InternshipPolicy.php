<?php

namespace App\Policies;

use App\Models\Internship;
use App\Models\User;

class InternshipPolicy
{
    public function view(User $user, Internship $internship): bool
    {
        return $user->isAdmin() || $this->isIntern($user, $internship) || $this->isHost($user, $internship);
    }

    /** L'étudiant stagiaire : rapports hebdomadaires, avis sur l'entreprise. */
    public function actAsIntern(User $user, Internship $internship): bool
    {
        return $this->isIntern($user, $internship);
    }

    /** L'entreprise d'accueil : validation des rapports, évaluation, fin de stage. */
    public function actAsHost(User $user, Internship $internship): bool
    {
        return $this->isHost($user, $internship);
    }

    private function isIntern(User $user, Internship $i): bool
    {
        return $user->isStudent() && $user->studentProfile?->id === $i->application->student_profile_id;
    }

    private function isHost(User $user, Internship $i): bool
    {
        return $user->isCompany() && $user->company?->id === $i->application->offer->company_id;
    }
}

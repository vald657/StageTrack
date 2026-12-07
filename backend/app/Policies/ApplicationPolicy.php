<?php

namespace App\Policies;

use App\Models\Application;
use App\Models\User;

class ApplicationPolicy
{
    public function view(User $user, Application $application): bool
    {
        return $user->isAdmin() || $this->isStudent($user, $application) || $this->isCompany($user, $application);
    }

    /** Actions de recrutement (kanban, entretiens) : entreprise propriétaire de l'offre. */
    public function manage(User $user, Application $application): bool
    {
        return $this->isCompany($user, $application);
    }

    public function withdraw(User $user, Application $application): bool
    {
        return $this->isStudent($user, $application);
    }

    private function isStudent(User $user, Application $a): bool
    {
        return $user->isStudent() && $user->studentProfile?->id === $a->student_profile_id;
    }

    private function isCompany(User $user, Application $a): bool
    {
        return $user->isCompany() && $user->company?->id === $a->offer->company_id;
    }
}

<?php

namespace App\Services;

use App\Models\Application;
use App\Models\Certificate;
use App\Models\Flag;
use App\Models\Internship;
use App\Models\Offer;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Fonctionnalité 7 : statistiques du tableau de bord administrateur.
 */
class StatsService
{
    public function dashboard(): array
    {
        $students = StudentProfile::count();
        $placed = StudentProfile::whereHas('applications.internship')->count();

        $responded = Application::whereNotNull('responded_at')->get(['created_at', 'responded_at']);

        return [
            'totaux' => [
                'etudiants' => $students,
                'entreprises' => User::where('role', 'company')->count(),
                'entreprises_en_attente' => User::where('role', 'company')->where('status', 'pending')->count(),
                'offres_publiees' => Offer::where('statut', 'publiee')->count(),
                'offres_en_attente' => Offer::where('statut', 'en_attente')->count(),
                'candidatures' => Application::count(),
                'stages_en_cours' => Internship::where('statut', 'en_cours')->count(),
                'attestations' => Certificate::whereNull('revoked_at')->count(),
                'signalements_ouverts' => Flag::where('statut', 'ouvert')->count(),
            ],
            'taux_placement_global' => $students ? round($placed / $students * 100, 1) : 0,
            'placement_par_filiere' => StudentProfile::query()
                ->select('filiere')
                ->selectRaw('COUNT(*) as etudiants')
                ->selectRaw('SUM(EXISTS (SELECT 1 FROM applications a JOIN internships i ON i.application_id = a.id WHERE a.student_profile_id = student_profiles.id)) as places')
                ->whereNotNull('filiere')
                ->groupBy('filiere')
                ->orderByDesc('etudiants')
                ->get()
                ->map(fn ($r) => [
                    'filiere' => $r->filiere,
                    'etudiants' => (int) $r->etudiants,
                    'places' => (int) $r->places,
                    'taux' => $r->etudiants ? round($r->places / $r->etudiants * 100, 1) : 0,
                ]),
            'offres_par_domaine' => $this->groupCount('domaine'),
            'offres_par_ville' => $this->groupCount('ville'),
            'candidatures_par_statut' => Application::select('statut', DB::raw('COUNT(*) as total'))
                ->groupBy('statut')->pluck('total', 'statut'),
            'delai_moyen_reponse_jours' => $responded->isEmpty()
                ? null
                : round($responded->avg(fn ($a) => $a->created_at->diffInHours($a->responded_at) / 24), 1),
            'candidatures_par_mois' => Application::query()
                ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as mois, COUNT(*) as total")
                ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
                ->groupBy('mois')->orderBy('mois')->pluck('total', 'mois'),
        ];
    }

    private function groupCount(string $column)
    {
        return Offer::where('statut', 'publiee')
            ->select($column, DB::raw('COUNT(*) as total'))
            ->groupBy($column)->orderByDesc('total')->pluck('total', $column);
    }
}

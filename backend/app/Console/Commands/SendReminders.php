<?php

namespace App\Console\Commands;

use App\Models\Application;
use App\Models\Company;
use App\Models\Internship;
use App\Notifications\StageTrackNotification;
use Illuminate\Console\Command;

/**
 * Fonctionnalité 11 : rappels automatiques (planifiés chaque jour, voir routes/console.php).
 *  - étudiant : rapports hebdomadaires en retard ;
 *  - entreprise : candidatures sans réponse depuis N jours (un seul rappel par candidature).
 */
class SendReminders extends Command
{
    protected $signature = 'stagetrack:reminders';

    protected $description = 'Envoie les rappels : rapports hebdomadaires en retard et candidatures sans réponse';

    public function handle(): int
    {
        $students = 0;
        Internship::with(['application.student.user', 'application.offer.company'])
            ->withCount('weeklyReports')
            ->where('statut', 'en_cours')
            ->each(function (Internship $internship) use (&$students) {
                $missing = $internship->expectedReports() - $internship->weekly_reports_count;
                if ($missing > 0) {
                    $internship->application->student->user->notify(new StageTrackNotification('weekly_report_reminder', [
                        'manquants' => $missing,
                        'entreprise' => $internship->application->offer->company->raison_sociale,
                    ], "/stages/{$internship->id}"));
                    $students++;
                }
            });

        $days = config('stagetrack.reminders.application_pending_days');
        $pending = Application::with('offer:id,company_id')
            ->where('statut', 'recue')
            ->whereNull('responded_at')
            ->whereNull('reminded_at')
            ->where('created_at', '<=', now()->subDays($days))
            ->get();

        $pending->groupBy('offer.company_id')->each(function ($apps, $companyId) use ($days) {
            Company::with('user')->find($companyId)?->user->notify(new StageTrackNotification('application_pending_reminder', [
                'nombre' => $apps->count(),
                'jours' => $days,
            ], '/entreprise/candidatures'));
            Application::whereIn('id', $apps->pluck('id'))->update(['reminded_at' => now()]);
        });

        $this->info("Rappels envoyés : {$students} étudiant(s), {$pending->groupBy('offer.company_id')->count()} entreprise(s).");

        return self::SUCCESS;
    }
}

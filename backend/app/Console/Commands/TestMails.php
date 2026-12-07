<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Notifications\StageTrackNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;
use Throwable;

/**
 * Envoie à une adresse réelle un exemple de chaque e-mail de la plateforme,
 * par le vrai serveur SMTP, sans créer de compte ni toucher à la base.
 *
 *   php artisan stagetrack:test-mails vous@exemple.com
 *   php artisan stagetrack:test-mails vous@exemple.com --only=application_status --lang=en
 */
class TestMails extends Command
{
    protected $signature = 'stagetrack:test-mails {email} {--only= : une seule clé de notification} {--lang=fr : fr ou en}';

    protected $description = 'Envoie un exemple de chaque e-mail StageTrack à une adresse de test';

    /** Exemples de paramètres et de liens pour chaque notification. */
    private const SAMPLES = [
        'account_validated' => [[], '/entreprise'],
        'account_suspended' => [['motif' => 'Test d\'envoi'], null],
        'offer_approved' => [['offre' => 'Développeur Full-Stack'], '/entreprise/offres'],
        'offer_rejected' => [['offre' => 'Développeur Full-Stack', 'motif' => 'Test d\'envoi'], '/entreprise/offres'],
        'new_application' => [['etudiant' => 'Awa Test', 'offre' => 'Développeur Full-Stack'], '/entreprise/candidatures'],
        'application_status' => [['offre' => 'Développeur Full-Stack', 'statut' => 'Présélectionnée'], '/candidatures'],
        'interview_proposed' => [['entreprise' => 'Kamtech Solutions', 'offre' => 'Développeur Full-Stack'], '/entretiens'],
        'interview_confirmed' => [['offre' => 'Développeur Full-Stack', 'date' => '15/12/2026 10:00'], '/entretiens'],
        'interview_cancelled' => [['offre' => 'Développeur Full-Stack'], '/entretiens'],
        'weekly_report_submitted' => [['etudiant' => 'Awa Test', 'semaine' => 3], '/entreprise/stages'],
        'weekly_report_reviewed' => [['semaine' => 3, 'statut' => 'Validé', 'commentaire' => 'Très bon travail.'], '/stages'],
        'internship_started' => [['entreprise' => 'Kamtech Solutions', 'offre' => 'Développeur Full-Stack', 'debut' => '05/01/2027'], '/stages'],
        'certificate_issued' => [['entreprise' => 'Kamtech Solutions', 'reference' => 'ST-2026-TEST0000'], '/attestations'],
        'certificate_revoked' => [['reference' => 'ST-2026-TEST0000', 'motif' => 'Test d\'envoi'], '/attestations'],
        'saved_search_match' => [['recherche' => 'Laravel', 'offre' => 'Développeur Full-Stack', 'ville' => 'Douala'], '/offres'],
        'weekly_report_reminder' => [['manquants' => 2, 'entreprise' => 'Kamtech Solutions'], '/stages'],
        'application_pending_reminder' => [['nombre' => 3, 'jours' => 7], '/entreprise/candidatures'],
        'flag_resolved' => [['motif' => 'Offre trompeuse', 'statut' => 'Traité'], null],
    ];

    public function handle(): int
    {
        $email = $this->argument('email');
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error("Adresse invalide : $email");

            return self::FAILURE;
        }

        // Destinataire fictif en mémoire : rien n'est enregistré en base.
        $recipient = new User(['name' => 'Test StageTrack', 'email' => $email]);
        $recipient->locale = $this->option('lang');

        $samples = self::SAMPLES;
        if ($only = $this->option('only')) {
            if (! isset($samples[$only])) {
                $this->error("Clé inconnue : $only. Clés possibles : ".implode(', ', array_keys($samples)));

                return self::FAILURE;
            }
            $samples = [$only => $samples[$only]];
        }

        $this->info('SMTP : '.config('mail.default').' via '.config('mail.mailers.smtp.host').':'.config('mail.mailers.smtp.port'));
        $failed = 0;
        foreach ($samples as $key => [$params, $path]) {
            try {
                Notification::sendNow($recipient, new StageTrackNotification($key, $params, $path), ['mail']);
                $this->line("  <fg=green>✓</> $key");
            } catch (Throwable $e) {
                $failed++;
                $this->line("  <fg=red>✗</> $key : ".$e->getMessage());
            }
        }

        $this->newLine();
        $failed
            ? $this->error("$failed envoi(s) en échec sur ".count($samples).'.')
            : $this->info(count($samples)." e-mail(s) envoyé(s) à $email.");

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}

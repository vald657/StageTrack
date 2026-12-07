<?php

namespace App\Services;

use App\Models\Interview;

/**
 * Fonctionnalité 5 : fichier calendrier .ics pour un entretien confirmé.
 */
class IcsService
{
    public function forInterview(Interview $interview): string
    {
        $app = $interview->application->load('offer.company');
        $start = $interview->scheduled_at->copy()->utc();
        $end = $start->copy()->addMinutes($interview->duree_minutes);
        $fmt = fn ($d) => $d->format('Ymd\THis\Z');
        $esc = fn (?string $s) => str_replace(["\\", ';', ',', "\n"], ["\\\\", '\;', '\,', '\n'], (string) $s);

        $summary = __('messages.ics.summary', ['offre' => $app->offer->titre, 'entreprise' => $app->offer->company->raison_sociale]);

        return implode("\r\n", [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//StageTrack//Entretiens//FR',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            'UID:interview-'.$interview->id.'@stagetrack',
            'DTSTAMP:'.$fmt(now()->utc()),
            'DTSTART:'.$fmt($start),
            'DTEND:'.$fmt($end),
            'SUMMARY:'.$esc($summary),
            'LOCATION:'.$esc($interview->lieu_ou_lien),
            'DESCRIPTION:'.$esc(__('messages.ics.mode', ['mode' => $interview->mode]).($interview->notes ? ' - '.$interview->notes : '')),
            'END:VEVENT',
            'END:VCALENDAR',
            '',
        ]);
    }
}

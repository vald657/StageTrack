<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
<meta charset="utf-8">
<title>{{ __('messages.pdf.journal_title') }}</title>
<style>
    body { font-family: DejaVu Sans, sans-serif; color: #1a1c1b; font-size: 11px; }
    h1 { color: #005129; font-size: 20px; margin: 0 0 4px; }
    .muted { color: #3f4940; }
    .header { border-bottom: 3px solid #0b6b3a; padding-bottom: 10px; margin-bottom: 16px; }
    .week { border: 1px solid #e2e3e0; border-radius: 6px; padding: 10px 12px; margin-bottom: 12px; page-break-inside: avoid; }
    .week h2 { font-size: 13px; margin: 0 0 6px; color: #005129; }
    .badge { font-size: 9px; padding: 2px 6px; border-radius: 8px; }
    .valide { background: #d4f5df; color: #00522a; }
    .soumis { background: #ffdf9d; color: #5b4300; }
    .a_corriger { background: #ffdad8; color: #92001c; }
    h3 { font-size: 10px; text-transform: uppercase; color: #3f4940; margin: 8px 0 2px; }
    .comment { background: #f4f4f1; padding: 6px 8px; margin-top: 6px; }
</style>
</head>
<body>
<div class="header">
    <h1>{{ __('messages.pdf.journal_title') }}</h1>
    <div><strong>{{ $student->user->name }}</strong> — {{ $offer->titre }} chez {{ $company->raison_sociale }}</div>
    <div class="muted">Du {{ $internship->date_debut->format('d/m/Y') }} au {{ $internship->date_fin->format('d/m/Y') }} · {{ $internship->weeklyReports->count() }} rapport(s)</div>
</div>

@forelse($internship->weeklyReports as $report)
    <div class="week">
        <h2>Semaine {{ $report->semaine }}
            <span class="badge {{ $report->statut }}">{{ __("messages.report.statuts.{$report->statut}") }}</span>
            <span class="muted" style="font-weight:normal; font-size:9px"> — soumis le {{ $report->created_at->format('d/m/Y') }}</span>
        </h2>
        <h3>Activités réalisées</h3>
        <div>{!! nl2br(e($report->activites)) !!}</div>
        @if($report->difficultes)
            <h3>Difficultés rencontrées</h3>
            <div>{!! nl2br(e($report->difficultes)) !!}</div>
        @endif
        @if($report->attachments->isNotEmpty())
            <h3>Pièces jointes</h3>
            <div class="muted">{{ $report->attachments->pluck('original_name')->join(', ') }}</div>
        @endif
        @if($report->commentaire_entreprise)
            <div class="comment"><strong>Commentaire de l'entreprise :</strong> {{ $report->commentaire_entreprise }}</div>
        @endif
    </div>
@empty
    <p class="muted">Aucun rapport soumis.</p>
@endforelse

@if($internship->evaluation)
    <div class="week">
        <h2>Évaluation finale — {{ number_format($internship->evaluation->note_globale, 1, ',', ' ') }} / 5</h2>
        @if($internship->evaluation->appreciation)<div>{{ $internship->evaluation->appreciation }}</div>@endif
    </div>
@endif
</body>
</html>

<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
<meta charset="utf-8">
<title>{{ __('messages.pdf.certificate_title') }} {{ $certificate->reference }}</title>
<style>
    @page { margin: 0; }
    body { font-family: DejaVu Sans, sans-serif; color: #1a1c1b; margin: 0; font-size: 12px; }
    .frame { margin: 28px; border: 3px solid #0b6b3a; padding: 34px 44px; height: 990px; position: relative; }
    .brand { color: #0b6b3a; font-weight: bold; font-size: 16px; letter-spacing: 1px; }
    .ref { position: absolute; top: 34px; right: 44px; font-size: 10px; color: #3f4940; text-align: right; }
    h1 { text-align: center; color: #005129; font-size: 26px; letter-spacing: 3px; margin: 46px 0 6px; }
    .rule { width: 90px; height: 4px; background: #f2b705; margin: 0 auto 34px; }
    p { line-height: 1.75; font-size: 13px; }
    .name { font-size: 20px; font-weight: bold; color: #005129; }
    table.eval { width: 100%; border-collapse: collapse; margin-top: 14px; }
    table.eval td { padding: 5px 8px; border-bottom: 1px solid #e2e3e0; font-size: 11px; }
    .stars { color: #b38600; letter-spacing: 2px; }
    .footer { margin-top: 70px; }
    .qr { float: right; text-align: center; font-size: 9px; color: #3f4940; width: 150px; }
    .sign { float: left; width: 300px; font-size: 11px; }
    .revoked { position: absolute; top: 420px; left: 60px; right: 60px; text-align: center; font-size: 54px; color: rgba(187,0,39,.25); transform: rotate(-24deg); font-weight: bold; }
</style>
</head>
<body>
<div class="frame">
    <div class="brand">StageTrack</div>
    <div class="ref">Réf. {{ $certificate->reference }}<br>{{ $certificate->issued_at->format('d/m/Y') }}</div>

    <h1>{{ __('messages.pdf.certificate_title') }}</h1>
    <div class="rule"></div>

    <p>L'entreprise <strong>{{ $company->raison_sociale }}</strong>@if($company->ville), située à {{ $company->ville }},@endif atteste que</p>
    <p class="name">{{ $student->user->name }}</p>
    @php
        $cursus = collect([
            $student->filiere ? 'étudiant(e) en '.$student->filiere.($student->niveau ? ' ('.$student->niveau.')' : '') : null,
            $student->etablissement,
        ])->filter()->join(', ');
    @endphp
    <p>
        @if($cursus){{ $cursus }},@endif
        a effectué un stage au poste de <strong>{{ $offer->titre }}</strong>
        du <strong>{{ $internship->date_debut->format('d/m/Y') }}</strong> au <span style="white-space: nowrap"><strong>{{ $internship->date_fin->format('d/m/Y') }}</strong>.</span>    </p>

    @if($evaluation)
        <p style="margin-top:22px"><strong>Évaluation du stagiaire</strong> — note globale : {{ number_format($evaluation->note_globale, 1, ',', ' ') }} / 5</p>
        <table class="eval">
            @foreach($evaluation->criteres as $critere => $note)
                <tr>
                    <td>{{ __("messages.criteres.$critere") }}</td>
                    <td class="stars" style="text-align:right">{{ str_repeat('★', $note) }}{{ str_repeat('☆', 5 - $note) }}</td>
                </tr>
            @endforeach
        </table>
        @if($evaluation->appreciation)
            <p style="font-style:italic; margin-top:12px">« {{ $evaluation->appreciation }} »</p>
        @endif
    @endif

    <p style="margin-top:22px">Cette attestation est délivrée pour servir et valoir ce que de droit.</p>

    @if($certificate->revoked_at)
        <div class="revoked">RÉVOQUÉE</div>
    @endif

    <div class="footer">
        <div class="sign">
            Fait le {{ $certificate->issued_at->format('d/m/Y') }}<br>
            Pour {{ $company->raison_sociale }}<br><br>
            <span style="color:#3f4940">Document généré par StageTrack. Son authenticité se vérifie en scannant le QR code.</span>
        </div>
        <div class="qr">
            <img src="{{ $qr }}" width="130" height="130" alt="QR"><br>
            Vérifier l'attestation
        </div>
        <div style="clear: both"></div>
    </div>
</div>
</body>
</html>

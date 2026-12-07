<?php

namespace App\Services;

use App\Models\Certificate;
use App\Models\Internship;
use Barryvdh\DomPDF\Facade\Pdf;
use Endroid\QrCode\Builder\Builder;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Attestation PDF avec QR code (fonctionnalités 6 et 10).
 * La signature HMAC lie la référence au stage : une référence inventée ne peut pas être validée.
 */
class CertificateService
{
    /** Date signée telle que stockée en base : la signature ne dépend pas du fuseau de l'application. */
    private const SIGNED_DATE = 'Y-m-d H:i:s';

    public function issue(Internship $internship): Certificate
    {
        $reference = 'ST-'.now()->format('Y').'-'.Str::upper(Str::random(8));
        $issuedAt = now();

        $certificate = Certificate::create([
            'internship_id' => $internship->id,
            'reference' => $reference,
            'signature' => $this->sign($reference, $internship->id, $issuedAt->format(self::SIGNED_DATE)),
            'issued_at' => $issuedAt,
        ]);

        $path = "certificates/{$reference}.pdf";
        Storage::disk('local')->put($path, $this->renderPdf($certificate)->output());
        $certificate->update(['pdf_path' => $path]);

        return $certificate;
    }

    public function sign(string $reference, int $internshipId, string $issuedAt): string
    {
        return hash_hmac('sha256', "{$reference}|{$internshipId}|{$issuedAt}", config('app.key'));
    }

    public function verify(Certificate $certificate, ?string $signature): bool
    {
        $expected = $this->sign($certificate->reference, $certificate->internship_id, $certificate->issued_at->format(self::SIGNED_DATE));

        return $signature !== null
            && hash_equals($certificate->signature, $expected)
            && hash_equals($expected, $signature);
    }

    public function renderPdf(Certificate $certificate)
    {
        $internship = $certificate->internship->load(['application.offer.company', 'application.student.user', 'evaluation']);

        return Pdf::loadView('pdf.certificate', [
            'certificate' => $certificate,
            'internship' => $internship,
            'student' => $internship->application->student,
            'offer' => $internship->application->offer,
            'company' => $internship->application->offer->company,
            'evaluation' => $internship->evaluation,
            'qr' => $this->qrDataUri($certificate->verification_url),
        ])->setPaper('a4');
    }

    public function qrDataUri(string $content): string
    {
        return (new Builder(writer: new PngWriter, data: $content, size: 220, margin: 8))->build()->getDataUri();
    }
}

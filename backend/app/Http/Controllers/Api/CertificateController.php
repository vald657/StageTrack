<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use App\Services\CertificateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class CertificateController extends Controller
{
    public function mine(Request $request): JsonResponse
    {
        $studentId = $request->user()->studentProfile->id;

        return response()->json(
            Certificate::with(['internship.application.offer.company:id,raison_sociale', 'internship.evaluation'])
                ->whereHas('internship.application', fn ($q) => $q->where('student_profile_id', $studentId))
                ->latest('issued_at')
                ->get()
        );
    }

    public function download(Certificate $certificate, CertificateService $service): Response
    {
        $this->authorize('view', $certificate->internship);
        $name = 'attestation-'.$certificate->reference.'.pdf';

        if ($certificate->pdf_path && Storage::disk('local')->exists($certificate->pdf_path)) {
            return Storage::disk('local')->download($certificate->pdf_path, $name);
        }

        return $service->renderPdf($certificate)->download($name);
    }

    /**
     * Fonctionnalité 10 : vérification publique (cible du QR code).
     * N'expose que le strict nécessaire (livrable, écran 6).
     */
    public function verify(Request $request, string $reference, CertificateService $service): JsonResponse
    {
        $certificate = Certificate::with(['internship.application.offer.company', 'internship.application.student.user'])
            ->where('reference', $reference)->first();

        if (! $certificate || ! $service->verify($certificate, $request->query('s'))) {
            return response()->json(['valide' => false, 'message' => __('messages.certificate.invalid')], 404);
        }

        $internship = $certificate->internship;

        return response()->json([
            'valide' => $certificate->isValid(),
            'message' => __($certificate->isValid() ? 'messages.certificate.valid' : 'messages.certificate.revoked'),
            'reference' => $certificate->reference,
            'etudiant' => $internship->application->student->user->name,
            'entreprise' => $internship->application->offer->company->raison_sociale,
            'intitule' => $internship->application->offer->titre,
            'date_debut' => $internship->date_debut->toDateString(),
            'date_fin' => $internship->date_fin->toDateString(),
            'emise_le' => $certificate->issued_at->toDateString(),
            'revoquee_le' => $certificate->revoked_at?->toDateString(),
        ]);
    }

    public function revoke(Request $request, Certificate $certificate): JsonResponse
    {
        abort_if($certificate->revoked_at, 422, __('messages.certificate.already_revoked'));
        $data = $request->validate(['motif' => ['required', 'string', 'max:255']]);

        $certificate->update(['revoked_at' => now(), 'revocation_reason' => $data['motif']]);
        AuditLogger::log('certificate.revoked', $certificate, ['motif' => $data['motif']]);

        $certificate->internship->application->student->user->notify(new StageTrackNotification('certificate_revoked', [
            'reference' => $certificate->reference,
            'motif' => $data['motif'],
        ], '/attestations'));

        return response()->json($certificate);
    }
}

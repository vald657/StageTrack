<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use App\Models\Internship;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use App\Services\CertificateService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class InternshipController extends Controller
{
    private const RELATIONS = ['application.offer.company:id,raison_sociale,ville', 'application.student.user:id,name,email,phone', 'certificate', 'evaluation'];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Internship::with(self::RELATIONS)->withCount([
            'weeklyReports',
            'weeklyReports as rapports_a_valider' => fn ($q) => $q->where('statut', 'soumis'),
        ]);

        if ($user->isStudent()) {
            $query->whereHas('application', fn ($q) => $q->where('student_profile_id', $user->studentProfile->id));
        } elseif ($user->isCompany()) {
            $query->whereHas('application.offer', fn ($q) => $q->where('company_id', $user->company->id));
        }

        return response()->json(
            $query->when($request->query('statut'), fn ($q, $s) => $q->where('statut', $s))->latest('date_debut')->paginate(20)
        );
    }

    /** Écran « Suivi de stage » : stage, progression, rapports, évaluation, attestation. */
    public function show(Internship $internship): JsonResponse
    {
        $this->authorize('view', $internship);
        $internship->load([...self::RELATIONS, 'weeklyReports.attachments', 'review']);
        $submitted = $internship->weeklyReports->count();

        return response()->json([
            ...$internship->toArray(),
            'progression' => [
                'semaine_courante' => $internship->currentWeek(),
                'semaines_totales' => max(1, (int) ceil($internship->date_debut->diffInDays($internship->date_fin) / 7)),
                'rapports_attendus' => $internship->expectedReports(),
                'rapports_soumis' => $submitted,
                'rapports_valides' => $internship->weeklyReports->where('statut', 'valide')->count(),
                'en_retard' => max(0, $internship->expectedReports() - $submitted),
            ],
            'grille_evaluation' => Evaluation::CRITERES,
            'stagiaire_a_un_cv' => (bool) $internship->application->student->cv_path,
        ]);
    }

    /** Fonctionnalité 6 : évaluation de fin de stage par l'entreprise. */
    public function evaluate(Request $request, Internship $internship): JsonResponse
    {
        $this->authorize('actAsHost', $internship);
        abort_if($internship->certificate()->exists(), 422, __('messages.internship.already_completed'));

        $rules = ['appreciation' => ['nullable', 'string', 'max:3000'], 'criteres' => ['required', 'array']];
        foreach (Evaluation::CRITERES as $c) {
            $rules["criteres.$c"] = ['required', 'integer', 'min:1', 'max:5'];
        }
        $data = $request->validate($rules);
        $criteres = collect($data['criteres'])->only(Evaluation::CRITERES)->map(fn ($n) => (int) $n);

        $evaluation = $internship->evaluation()->updateOrCreate([], [
            'criteres' => $criteres->all(),
            'note_globale' => round($criteres->avg(), 1),
            'appreciation' => $data['appreciation'] ?? null,
        ]);

        return response()->json($evaluation);
    }

    /** L'entreprise confirme la fin du stage : l'attestation est émise immédiatement. */
    public function complete(Internship $internship, CertificateService $certificates): JsonResponse
    {
        $this->authorize('actAsHost', $internship);
        abort_unless($internship->statut === 'en_cours', 422, __('messages.internship.already_completed'));
        abort_unless($internship->evaluation()->exists(), 422, __('messages.internship.evaluation_required'));

        $certificate = DB::transaction(function () use ($internship, $certificates) {
            // Fin anticipée : l'attestation doit porter la date réelle de fin, pas la date prévue.
            $internship->update([
                'statut' => 'termine',
                'completed_at' => now(),
                'date_fin' => $internship->date_fin->isFuture() ? today() : $internship->date_fin,
            ]);

            return $certificates->issue($internship);
        });
        AuditLogger::log('certificate.issued', $certificate, ['internship_id' => $internship->id, 'reference' => $certificate->reference]);

        $internship->application->student->user->notify(new StageTrackNotification('certificate_issued', [
            'entreprise' => $internship->application->offer->company->raison_sociale,
            'reference' => $certificate->reference,
        ], '/attestations'));

        return response()->json(['message' => __('messages.internship.completed'), 'certificate' => $certificate]);
    }

    /** Fonctionnalité 8 : avis de l'ancien stagiaire sur l'entreprise. */
    public function review(Request $request, Internship $internship): JsonResponse
    {
        $this->authorize('actAsIntern', $internship);
        abort_unless($internship->statut === 'termine', 422, __('messages.internship.not_completed'));
        abort_if($internship->review()->exists(), 422, __('messages.internship.review_exists'));

        $data = $request->validate([
            'note' => ['required', 'integer', 'min:1', 'max:5'],
            'commentaire' => ['nullable', 'string', 'max:2000'],
        ]);

        return response()->json($internship->review()->create([
            ...$data,
            'company_id' => $internship->application->offer->company_id,
        ]), 201);
    }

    /** Fonctionnalité 3 : journal de stage (tous les rapports) en PDF. */
    public function journal(Internship $internship): Response
    {
        $this->authorize('view', $internship);
        $internship->load(['application.offer.company', 'application.student.user', 'weeklyReports.attachments', 'evaluation']);

        return Pdf::loadView('pdf.journal', [
            'internship' => $internship,
            'student' => $internship->application->student,
            'offer' => $internship->application->offer,
            'company' => $internship->application->offer->company,
        ])->setPaper('a4')->download('journal-de-stage-'.$internship->id.'.pdf');
    }
}

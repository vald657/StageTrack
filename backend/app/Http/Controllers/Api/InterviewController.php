<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Interview;
use App\Notifications\StageTrackNotification;
use App\Services\IcsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Fonctionnalité 5 : entretiens avec créneaux proposés, choix par l'étudiant et export .ics. */
class InterviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Interview::with(['slots', 'application.offer:id,titre,company_id', 'application.offer.company:id,raison_sociale', 'application.student.user:id,name']);

        $user->isStudent()
            ? $query->whereHas('application', fn ($q) => $q->where('student_profile_id', $user->studentProfile->id))
            : $query->whereHas('application.offer', fn ($q) => $q->where('company_id', $user->company->id));

        return response()->json(
            $query->when($request->query('statut'), fn ($q, $s) => $q->where('statut', $s))
                ->orderByRaw('scheduled_at IS NULL, scheduled_at')
                ->get()
        );
    }

    public function store(Request $request, Application $application): JsonResponse
    {
        $this->authorize('manage', $application);
        abort_unless(in_array($application->statut, ['recue', 'preselectionnee', 'entretien'], true), 422, __('messages.interview.invalid_application'));

        $data = $request->validate([
            'mode' => ['required', Rule::in(['presentiel', 'visio', 'telephone'])],
            'lieu_ou_lien' => ['nullable', 'string', 'max:255'],
            'duree_minutes' => ['nullable', 'integer', 'min:10', 'max:240'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'creneaux' => ['required', 'array', 'min:1', 'max:5'],
            'creneaux.*' => ['required', 'date', 'after:now', 'distinct'],
        ]);

        $interview = DB::transaction(function () use ($application, $data) {
            $interview = $application->interviews()->create([
                'mode' => $data['mode'],
                'lieu_ou_lien' => $data['lieu_ou_lien'] ?? null,
                'duree_minutes' => $data['duree_minutes'] ?? 30,
                'notes' => $data['notes'] ?? null,
            ]);
            foreach ($data['creneaux'] as $start) {
                $interview->slots()->create(['starts_at' => $start]);
            }
            $application->update(['statut' => 'entretien', 'responded_at' => $application->responded_at ?? now()]);

            return $interview;
        });

        $application->student->user->notify(new StageTrackNotification('interview_proposed', [
            'entreprise' => $application->offer->company->raison_sociale,
            'offre' => $application->offer->titre,
        ], '/entretiens'));

        return response()->json($interview->load('slots'), 201);
    }

    /** Étudiant : choisir un des créneaux proposés. */
    public function chooseSlot(Request $request, Interview $interview): JsonResponse
    {
        $this->authorize('withdraw', $interview->application); // = l'étudiant propriétaire
        abort_unless($interview->statut === 'propose', 422, __('messages.interview.not_proposed'));
        $data = $request->validate(['slot_id' => ['required', 'integer', Rule::exists('interview_slots', 'id')->where('interview_id', $interview->id)]]);

        $slot = $interview->slots()->findOrFail($data['slot_id']);
        DB::transaction(function () use ($interview, $slot) {
            $slot->update(['chosen' => true]);
            $interview->update(['statut' => 'confirme', 'scheduled_at' => $slot->starts_at]);
        });

        $company = $interview->application->offer->company->user;
        $company->notify(new StageTrackNotification('interview_confirmed', [
            'offre' => $interview->application->offer->titre,
            'date' => $slot->starts_at->format('d/m/Y H:i'),
        ], '/entreprise/entretiens'));

        return response()->json(['message' => __('messages.interview.slot_chosen'), 'interview' => $interview->fresh('slots')]);
    }

    /** Entreprise : marquer terminé ou annuler. */
    public function update(Request $request, Interview $interview): JsonResponse
    {
        $this->authorize('manage', $interview->application);
        $data = $request->validate([
            'statut' => ['required', Rule::in(['termine', 'annule'])],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);
        $interview->update($data);

        if ($data['statut'] === 'annule') {
            $interview->application->student->user->notify(new StageTrackNotification('interview_cancelled', [
                'offre' => $interview->application->offer->titre,
            ], '/entretiens'));
        }

        return response()->json($interview);
    }

    public function ics(Interview $interview, IcsService $ics): Response
    {
        $this->authorize('view', $interview->application);
        abort_unless($interview->statut === 'confirme' && $interview->scheduled_at, 422, __('messages.interview.not_confirmed'));

        return response($ics->forInterview($interview), 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="entretien-'.$interview->id.'.ics"',
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Internship;
use App\Models\Offer;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use App\Services\MatchingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ApplicationController extends Controller
{
    public function __construct(private MatchingService $matching) {}

    /** Étudiant : postuler (livrable §6, flux de candidature). */
    public function store(Request $request, Offer $offer): JsonResponse
    {
        $data = $request->validate(['lettre_motivation' => ['nullable', 'string', 'max:5000']]);
        $student = $request->user()->studentProfile;

        abort_unless(Offer::visible()->whereKey($offer->id)->exists(), 422, __('messages.offer.not_open'));
        abort_unless($student->filiere && $student->niveau, 422, __('messages.application.profile_incomplete'));
        abort_if($student->applications()->where('offer_id', $offer->id)->exists(), 422, __('messages.application.already_applied'));

        $application = $student->applications()->create([
            'offer_id' => $offer->id,
            'lettre_motivation' => $data['lettre_motivation'] ?? null,
        ]);

        $offer->company->user->notify(new StageTrackNotification('new_application', [
            'etudiant' => $request->user()->name,
            'offre' => $offer->titre,
        ], "/entreprise/candidatures/{$application->id}"));

        return response()->json($application->load('offer.company:id,raison_sociale'), 201);
    }

    /** Étudiant : suivi de ses candidatures (écran « Candidatures »). */
    public function mine(Request $request): JsonResponse
    {
        $student = $request->user()->studentProfile;
        $apps = $student->applications()
            ->with(['offer.company:id,raison_sociale,ville', 'interviews.slots', 'internship:id,application_id,statut'])
            ->when($request->query('statut'), fn ($q, $s) => $q->where('statut', $s))
            ->latest()
            ->get();

        return response()->json([
            'compteurs' => $student->applications()->selectRaw('statut, COUNT(*) as total')->groupBy('statut')->pluck('total', 'statut'),
            'candidatures' => $apps,
        ]);
    }

    public function show(Application $application): JsonResponse
    {
        $this->authorize('view', $application);
        $application->load(['offer.company:id,raison_sociale', 'student.user:id,name,email,phone', 'interviews.slots', 'internship']);
        $data = $application->toArray();
        $data['student']['has_cv'] = (bool) $application->student->cv_path;
        $data['match'] = $this->matching->score($application->student, $application->offer);

        return response()->json($data);
    }

    public function withdraw(Application $application): JsonResponse
    {
        $this->authorize('withdraw', $application);
        abort_unless(in_array($application->statut, ['recue', 'preselectionnee', 'entretien'], true), 422, __('messages.application.cannot_withdraw'));
        $application->update(['statut' => 'retiree']);
        $application->interviews()->whereIn('statut', ['propose', 'confirme'])->update(['statut' => 'annule']);

        return response()->json(['message' => __('messages.application.withdrawn')]);
    }

    /** Fonctionnalité 4 : kanban des candidatures de l'entreprise, groupées par colonne. */
    public function kanban(Request $request): JsonResponse
    {
        $company = $request->user()->company;
        $apps = Application::query()
            ->whereHas('offer', fn ($q) => $q->where('company_id', $company->id))
            ->when($request->query('offer_id'), fn ($q, $id) => $q->where('offer_id', $id))
            ->where('statut', '!=', 'retiree')
            ->with(['offer:id,titre,competences,filieres,ville,mode,niveau_requis', 'student.user:id,name,email', 'interviews' => fn ($q) => $q->latest()])
            ->latest()
            ->get()
            ->each(fn ($a) => $a->setAttribute('match', $this->matching->score($a->student, $a->offer)['score']));

        $columns = collect(array_diff(Application::STATUTS, ['retiree']))
            ->mapWithKeys(fn ($s) => [$s => [
                'label' => __("messages.application.statuts.$s"),
                'candidatures' => $apps->where('statut', $s)->sortByDesc('match')->values(),
            ]]);

        return response()->json(['colonnes' => $columns, 'transitions' => Application::TRANSITIONS]);
    }

    /** Entreprise : déplacer une carte du kanban. Accepter crée le stage. */
    public function updateStatus(Request $request, Application $application): JsonResponse
    {
        $this->authorize('manage', $application);
        $data = $request->validate([
            'statut' => ['required', Rule::in(['recue', 'preselectionnee', 'entretien', 'acceptee', 'refusee'])],
            'date_debut' => ['required_if:statut,acceptee', 'nullable', 'date'],
            'date_fin' => ['nullable', 'date', 'after:date_debut'],
        ]);

        $from = $application->statut;
        abort_unless($application->canMoveTo($data['statut']), 422, __('messages.application.invalid_transition', [
            'from' => __("messages.application.statuts.$from"),
            'to' => __("messages.application.statuts.{$data['statut']}"),
        ]));

        $internship = DB::transaction(function () use ($application, $data) {
            $application->update([
                'statut' => $data['statut'],
                'responded_at' => $application->responded_at ?? now(),
            ]);

            if ($data['statut'] !== 'acceptee') {
                return null;
            }
            $debut = Carbon::parse($data['date_debut']);

            return Internship::create([
                'application_id' => $application->id,
                'date_debut' => $debut,
                'date_fin' => isset($data['date_fin']) ? Carbon::parse($data['date_fin']) : $debut->copy()->addMonths($application->offer->duree_mois),
            ]);
        });

        AuditLogger::log('application.status', $application, ['de' => $from, 'vers' => $data['statut']]);

        $student = $application->student->user;
        $offer = $application->offer;
        $student->notify(new StageTrackNotification('application_status', [
            'offre' => $offer->titre,
            'statut' => __("messages.application.statuts.{$data['statut']}", [], $student->preferredLocale()),
        ], '/candidatures'));

        if ($internship) {
            $student->notify(new StageTrackNotification('internship_started', [
                'entreprise' => $offer->company->raison_sociale,
                'offre' => $offer->titre,
                'debut' => $internship->date_debut->format('d/m/Y'),
            ], "/stages/{$internship->id}"));
        }

        return response()->json($application->fresh(['internship']));
    }
}

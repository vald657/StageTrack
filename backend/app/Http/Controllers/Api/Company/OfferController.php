<?php

namespace App\Http\Controllers\Api\Company;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Gestion de ses offres par l'entreprise (écran « Créer une offre » / « Mes offres »). */
class OfferController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $offers = $request->user()->company->offers()
            ->withCount([
                'applications',
                'applications as candidatures_nouvelles' => fn ($q) => $q->where('statut', 'recue'),
            ])
            ->when($request->query('statut'), fn ($q, $s) => $q->where('statut', $s))
            ->latest()
            ->paginate(20);

        return response()->json($offers);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $submit = $request->boolean('soumettre');

        $offer = $request->user()->company->offers()->create([
            ...$data,
            'statut' => $submit ? 'en_attente' : 'brouillon',
        ]);
        AuditLogger::log('offer.created', $offer, ['statut' => $offer->statut]);

        return response()->json($offer, 201);
    }

    public function show(Offer $offer): JsonResponse
    {
        $this->authorize('manage', $offer);

        return response()->json($offer->loadCount('applications'));
    }

    public function update(Request $request, Offer $offer): JsonResponse
    {
        $this->authorize('manage', $offer);
        abort_unless(in_array($offer->statut, ['brouillon', 'refusee', 'en_attente'], true), 422, __('messages.offer.not_editable'));

        // Toute modification renvoie l'offre en brouillon (à resoumettre en modération).
        $offer->update([...$this->validated($request, partial: true), 'statut' => 'brouillon', 'moderation_note' => null]);

        return response()->json($offer);
    }

    public function destroy(Offer $offer): JsonResponse
    {
        $this->authorize('manage', $offer);
        abort_unless(in_array($offer->statut, ['brouillon', 'refusee'], true) && ! $offer->applications()->exists(), 422, __('messages.offer.only_drafts_deleted'));
        AuditLogger::log('offer.deleted', null, ['offer_id' => $offer->id, 'titre' => $offer->titre]);
        $offer->delete();

        return response()->json(['message' => __('messages.offer.deleted')]);
    }

    public function submit(Offer $offer): JsonResponse
    {
        $this->authorize('manage', $offer);
        abort_unless(in_array($offer->statut, ['brouillon', 'refusee'], true), 422, __('messages.offer.not_editable'));
        $offer->update(['statut' => 'en_attente']);
        AuditLogger::log('offer.submitted', $offer);

        return response()->json(['message' => __('messages.offer.submitted'), 'offer' => $offer]);
    }

    public function close(Offer $offer): JsonResponse
    {
        $this->authorize('manage', $offer);
        abort_unless($offer->statut === 'publiee', 422, __('messages.offer.not_editable'));
        $offer->update(['statut' => 'cloturee']);
        AuditLogger::log('offer.closed', $offer);

        return response()->json(['message' => __('messages.offer.closed'), 'offer' => $offer]);
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'titre' => [$req, 'string', 'max:160'],
            'description' => [$req, 'string', 'max:10000'],
            'domaine' => [$req, 'string', 'max:120'],
            'ville' => [$req, 'string', 'max:80'],
            'mode' => [$req, Rule::in(Offer::MODES)],
            'duree_mois' => [$req, 'integer', 'min:1', 'max:12'],
            'indemnite' => ['nullable', 'integer', 'min:0', 'max:2000000'],
            'niveau_requis' => ['nullable', 'string', 'max:60'],
            'filieres' => ['nullable', 'array', 'max:10'],
            'filieres.*' => ['string', 'max:120'],
            'competences' => ['nullable', 'array', 'max:20'],
            'competences.*' => ['string', 'max:60'],
            'date_limite' => [$req, 'date', 'after_or_equal:today'],
        ]);
    }
}

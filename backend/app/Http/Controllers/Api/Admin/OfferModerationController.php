<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use App\Services\SavedSearchAlerter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OfferModerationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Offer::with('company:id,raison_sociale,ville')
                ->withCount('flags')
                ->where('statut', $request->query('statut', 'en_attente'))
                ->oldest('updated_at')
                ->paginate(25)
        );
    }

    public function moderate(Request $request, Offer $offer, SavedSearchAlerter $alerter): JsonResponse
    {
        abort_unless($offer->statut === 'en_attente', 422, __('messages.offer.not_pending'));
        $data = $request->validate([
            'decision' => ['required', Rule::in(['approuver', 'refuser'])],
            'motif' => ['required_if:decision,refuser', 'nullable', 'string', 'max:1000'],
        ]);
        $approve = $data['decision'] === 'approuver';

        $offer->update([
            'statut' => $approve ? 'publiee' : 'refusee',
            'moderation_note' => $data['motif'] ?? null,
            'published_at' => $approve ? now() : null,
        ]);
        AuditLogger::log($approve ? 'offer.approved' : 'offer.rejected', $offer, ['motif' => $data['motif'] ?? null]);

        $offer->company->user->notify(new StageTrackNotification(
            $approve ? 'offer_approved' : 'offer_rejected',
            ['offre' => $offer->titre, 'motif' => $data['motif'] ?? ''],
            '/entreprise/offres'
        ));

        $alerts = $approve ? $alerter->offerPublished($offer) : 0;

        return response()->json(['message' => __('messages.offer.moderated'), 'offer' => $offer, 'alertes_envoyees' => $alerts]);
    }
}

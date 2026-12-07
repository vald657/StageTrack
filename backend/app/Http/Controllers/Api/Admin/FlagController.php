<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Flag;
use App\Models\Offer;
use App\Models\User;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FlagController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Flag::with(['reporter:id,name,email,role', 'flaggable'])
                ->where('statut', $request->query('statut', 'ouvert'))
                ->latest()
                ->paginate(25)
        );
    }

    /**
     * Traiter un signalement. Si fondé, une sanction optionnelle :
     * clôturer l'offre ou suspendre le compte visé.
     */
    public function update(Request $request, Flag $flag): JsonResponse
    {
        $data = $request->validate([
            'statut' => ['required', Rule::in(['fonde', 'rejete'])],
            'resolution' => ['nullable', 'string', 'max:2000'],
            'sanction' => ['nullable', Rule::in(['aucune', 'cloturer_offre', 'suspendre_compte'])],
        ]);

        $flag->update([
            'statut' => $data['statut'],
            'resolution' => $data['resolution'] ?? null,
            'handled_by' => $request->user()->id,
            'handled_at' => now(),
        ]);

        $sanction = $data['statut'] === 'fonde' ? ($data['sanction'] ?? 'aucune') : 'aucune';
        $target = $flag->flaggable;
        if ($sanction === 'cloturer_offre' && $target instanceof Offer) {
            $target->update(['statut' => 'cloturee']);
        }
        if ($sanction === 'suspendre_compte') {
            $user = match (true) {
                $target instanceof User => $target,
                $target instanceof Company => $target->user,
                $target instanceof Offer => $target->company->user,
                default => null,
            };
            $user?->update(['status' => 'suspended']);
            $user?->tokens()->delete();
        }

        AuditLogger::log('flag.handled', $flag, ['statut' => $data['statut'], 'sanction' => $sanction]);

        $reporter = $flag->reporter;
        $reporter->notify(new StageTrackNotification('flag_resolved', [
            'motif' => $flag->motif,
            'statut' => __("messages.flag.statuts.{$flag->statut}", [], $reporter->preferredLocale()),
        ]));

        return response()->json($flag->fresh(['flaggable']));
    }
}

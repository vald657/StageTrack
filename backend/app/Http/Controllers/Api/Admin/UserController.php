<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\StageTrackNotification;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Validation / suspension des comptes. */
class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->with(['company:id,user_id,raison_sociale,secteur,ville,validated_at', 'studentProfile:id,user_id,filiere,niveau,ville'])
            ->when($request->query('role'), fn ($q, $r) => $q->where('role', $r))
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), fn ($q, $t) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%$t%")->orWhere('email', 'like', "%$t%")
                ->orWhereHas('company', fn ($q) => $q->where('raison_sociale', 'like', "%$t%"))))
            ->latest()
            ->paginate(25);

        return response()->json($users);
    }

    public function updateStatus(Request $request, User $user): JsonResponse
    {
        abort_if($user->id === $request->user()->id, 422, __('messages.user.cannot_change_self'));
        $data = $request->validate([
            'status' => ['required', Rule::in(['active', 'suspended'])],
            'motif' => ['required_if:status,suspended', 'nullable', 'string', 'max:255'],
        ]);

        $previous = $user->status;
        $user->update(['status' => $data['status']]);

        // Première activation d'une entreprise = validation du compte.
        if ($user->isCompany() && $data['status'] === 'active' && ! $user->company->isValidated()) {
            $user->company->update(['validated_at' => now(), 'validated_by' => $request->user()->id]);
            $user->notify(new StageTrackNotification('account_validated', [], '/entreprise'));
        }
        if ($data['status'] === 'suspended') {
            $user->tokens()->delete();
            $user->notify(new StageTrackNotification('account_suspended', ['motif' => $data['motif']]));
        }

        AuditLogger::log('user.status', $user, ['de' => $previous, 'vers' => $data['status'], 'motif' => $data['motif'] ?? null]);

        return response()->json(['message' => __('messages.user.status_updated'), 'user' => $user->load('company')]);
    }
}

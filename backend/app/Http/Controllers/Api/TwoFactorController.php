<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LoginChallenge;
use App\Models\User;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Deuxième étape de la connexion : saisie du code reçu par e-mail. */
class TwoFactorController extends Controller
{
    public function __construct(private TwoFactorService $twoFactor) {}

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'challenge' => ['required', 'uuid'],
            'code' => ['required', 'string', 'regex:/^\d{6}$/'],
        ]);

        $challenge = LoginChallenge::find($data['challenge']);
        if (! $challenge) {
            return $this->fail('code_expired');
        }

        $result = $this->twoFactor->verify($challenge, $data['code']);
        if (! $result instanceof User) {
            return $this->fail($result);
        }
        if ($result->status === 'suspended') {
            return response()->json(['message' => __('messages.auth.suspended')], 403);
        }

        return response()->json([
            'token' => $result->createToken('spa')->plainTextToken,
            'user' => AuthController::payloadFor($result),
        ]);
    }

    public function resend(Request $request): JsonResponse
    {
        $data = $request->validate(['challenge' => ['required', 'uuid']]);
        $challenge = LoginChallenge::with('user')->find($data['challenge']);
        if (! $challenge || $challenge->expires_at->isPast()) {
            return $this->fail('code_expired');
        }

        $result = $this->twoFactor->resend($challenge);

        return is_array($result) ? response()->json($result) : $this->fail($result, 429);
    }

    /** restart : la connexion en attente n'existe plus, il faut ressaisir le mot de passe. */
    private function fail(string $key, int $status = 422): JsonResponse
    {
        return response()->json([
            'message' => __("messages.auth.$key"),
            'restart' => in_array($key, ['code_expired', 'code_locked'], true),
        ], $status);
    }
}

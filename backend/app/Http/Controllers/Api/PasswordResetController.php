<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;

/** Mot de passe oublié : demande du lien par e-mail, puis choix du nouveau mot de passe. */
class PasswordResetController extends Controller
{
    public function forgot(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        // Même réponse que le compte existe ou non : on ne révèle pas quelles adresses sont inscrites.
        Password::sendResetLink(['email' => $data['email']]);

        return response()->json(['message' => __('messages.auth.reset_link_sent')]);
    }

    public function reset(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)->letters()->numbers()],
        ]);

        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill(['password' => $password])->save();
            // Toutes les sessions ouvertes (y compris celle d'un éventuel intrus) sont fermées.
            $user->tokens()->delete();
            event(new PasswordReset($user));
            AuditLogger::log('user.password_reset', $user);
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json(['message' => __('messages.auth.reset_invalid')], 422);
        }

        return response()->json(['message' => __('messages.auth.reset_done')]);
    }
}

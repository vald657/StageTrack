<?php

namespace App\Services;

use App\Models\LoginChallenge;
use App\Models\User;
use App\Notifications\LoginCodeNotification;
use Illuminate\Support\Facades\Hash;

/**
 * Double authentification par e-mail : après un mot de passe correct, un code
 * à 6 chiffres est envoyé ; le jeton de connexion n'est remis qu'avec ce code.
 * Le code n'est jamais stocké en clair (seulement son hash).
 */
class TwoFactorService
{
    /** Les comptes de démonstration (.test) n'ont pas de boîte mail : pas de code. */
    public function required(User $user): bool
    {
        return config('stagetrack.two_factor.enabled')
            && ! str_ends_with(strtolower($user->email), '.test');
    }

    /** Ouvre une connexion en attente et envoie le code. */
    public function start(User $user): array
    {
        // Une seule demande en cours par compte : les anciens codes deviennent inutilisables.
        LoginChallenge::where('user_id', $user->id)->delete();

        $code = $this->newCode();
        $challenge = LoginChallenge::create([
            'user_id' => $user->id,
            'code_hash' => Hash::make($code),
            'code_sent_at' => now(),
            'expires_at' => now()->addMinutes(config('stagetrack.two_factor.ttl_minutes')),
        ]);
        $user->notify(new LoginCodeNotification($code));

        return $this->payload($challenge);
    }

    /**
     * Vérifie le code. Renvoie l'utilisateur si c'est bon, sinon une clé d'erreur
     * de messages.auth (code_invalid, code_expired, code_locked).
     */
    public function verify(LoginChallenge $challenge, string $code): User|string
    {
        if ($challenge->expires_at->isPast()) {
            $challenge->delete();

            return 'code_expired';
        }
        if ($challenge->attempts >= config('stagetrack.two_factor.max_attempts')) {
            $challenge->delete();

            return 'code_locked';
        }
        if (! Hash::check($code, $challenge->code_hash)) {
            $challenge->increment('attempts');

            return $challenge->attempts >= config('stagetrack.two_factor.max_attempts') ? 'code_locked' : 'code_invalid';
        }

        $user = $challenge->user;
        $challenge->delete();

        return $user;
    }

    /** Nouveau code pour la même connexion en attente (délai minimal entre deux envois). */
    public function resend(LoginChallenge $challenge): array|string
    {
        $cfg = config('stagetrack.two_factor');
        if ($challenge->resends >= $cfg['max_resends']) {
            return 'code_resend_limit';
        }
        if ($challenge->code_sent_at->diffInSeconds(now()) < $cfg['resend_after_seconds']) {
            return 'code_resend_wait';
        }

        $code = $this->newCode();
        $challenge->update([
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'resends' => $challenge->resends + 1,
            'code_sent_at' => now(),
            'expires_at' => now()->addMinutes($cfg['ttl_minutes']),
        ]);
        $challenge->user->notify(new LoginCodeNotification($code));

        return $this->payload($challenge);
    }

    private function newCode(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    private function payload(LoginChallenge $challenge): array
    {
        return [
            'two_factor' => true,
            'challenge' => $challenge->id,
            'email' => $this->mask($challenge->user->email),
            'expires_in' => (int) now()->diffInSeconds($challenge->expires_at),
            'resend_after' => config('stagetrack.two_factor.resend_after_seconds'),
        ];
    }

    /** a****z@domaine.com : l'utilisateur reconnaît son adresse sans qu'on l'expose entière. */
    private function mask(string $email): string
    {
        [$local, $domain] = explode('@', $email, 2);
        $visible = mb_strlen($local) <= 2 ? mb_substr($local, 0, 1) : mb_substr($local, 0, 1).str_repeat('*', mb_strlen($local) - 2).mb_substr($local, -1);

        return $visible.'@'.$domain;
    }
}

<?php

namespace Tests\Feature;

use App\Models\LoginChallenge;
use App\Models\User;
use App\Notifications\LoginCodeNotification;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Mot de passe oublié et double authentification par code e-mail. */
class AccountSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $email = 'awa@exemple.com'): User
    {
        return User::factory()->create(['email' => $email, 'password' => 'Ancien123']);
    }

    /** Lance une connexion et renvoie [challenge, code reçu par e-mail]. */
    private function startLogin(User $user): array
    {
        $res = $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'Ancien123'])
            ->assertOk()->assertJsonPath('two_factor', true)->assertJsonMissingPath('token');

        $code = null;
        Notification::assertSentTo($user, LoginCodeNotification::class, function ($n) use (&$code) {
            $code = $n->code;

            return true;
        });

        return [$res->json('challenge'), $code];
    }

    public function test_login_requires_the_emailed_code(): void
    {
        Notification::fake();
        $user = $this->user();
        [$challenge, $code] = $this->startLogin($user);

        $this->assertMatchesRegularExpression('/^\d{6}$/', $code);
        $this->assertNotSame($code, LoginChallenge::find($challenge)->code_hash, 'le code ne doit pas être stocké en clair');

        $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $code])
            ->assertOk()->assertJsonStructure(['token', 'user' => ['id', 'email']]);

        // Code à usage unique.
        $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $code])
            ->assertStatus(422)->assertJsonPath('restart', true);
    }

    public function test_wrong_codes_lock_the_login(): void
    {
        Notification::fake();
        [$challenge, $code] = $this->startLogin($this->user());
        $wrong = $code === '000000' ? '111111' : '000000';

        for ($i = 1; $i <= 4; $i++) {
            $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $wrong])
                ->assertStatus(422)->assertJsonPath('restart', false);
        }
        $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $wrong])
            ->assertStatus(422)->assertJsonPath('restart', true);

        // Même le bon code ne passe plus : il faut se reconnecter.
        $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $code])->assertStatus(422);
    }

    public function test_expired_code_is_refused(): void
    {
        Notification::fake();
        [$challenge, $code] = $this->startLogin($this->user());
        $this->travel(11)->minutes();

        $this->postJson('/api/auth/two-factor/verify', ['challenge' => $challenge, 'code' => $code])
            ->assertStatus(422)->assertJsonPath('restart', true);
    }

    public function test_resend_replaces_the_code_after_a_delay(): void
    {
        Notification::fake();
        $user = $this->user();
        [$challenge, $first] = $this->startLogin($user);

        $this->postJson('/api/auth/two-factor/resend', ['challenge' => $challenge])->assertStatus(429);
        $this->travel(61)->seconds();
        $this->postJson('/api/auth/two-factor/resend', ['challenge' => $challenge])->assertOk();

        Notification::assertSentToTimes($user, LoginCodeNotification::class, 2);
    }

    public function test_demo_accounts_skip_the_code(): void
    {
        Notification::fake();
        $demo = $this->user('etudiant@stagetrack.test');

        $this->postJson('/api/auth/login', ['email' => $demo->email, 'password' => 'Ancien123'])
            ->assertOk()->assertJsonStructure(['token']);
        Notification::assertNothingSent();
    }

    public function test_wrong_password_sends_no_code(): void
    {
        Notification::fake();
        $user = $this->user();

        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'Mauvais123'])->assertStatus(422);
        Notification::assertNothingSent();
    }

    public function test_forgot_password_does_not_reveal_unknown_addresses(): void
    {
        Notification::fake();
        $user = $this->user();

        $known = $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk()->json('message');
        $unknown = $this->postJson('/api/auth/forgot-password', ['email' => 'personne@exemple.com'])->assertOk()->json('message');

        $this->assertSame($known, $unknown);
        Notification::assertSentTo($user, ResetPasswordNotification::class);
    }

    public function test_reset_password_changes_it_and_closes_sessions(): void
    {
        Notification::fake();
        $user = $this->user();
        $user->createToken('ancienne-session');
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);

        $token = null;
        Notification::assertSentTo($user, ResetPasswordNotification::class, function ($n) use (&$token) {
            $token = $n->token;

            return true;
        });

        $this->postJson('/api/auth/reset-password', [
            'token' => 'faux', 'email' => $user->email, 'password' => 'Nouveau123', 'password_confirmation' => 'Nouveau123',
        ])->assertStatus(422);

        $this->postJson('/api/auth/reset-password', [
            'token' => $token, 'email' => $user->email, 'password' => 'Nouveau123', 'password_confirmation' => 'Nouveau123',
        ])->assertOk();

        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'Nouveau123'])->assertOk()->assertJsonPath('two_factor', true);
    }
}

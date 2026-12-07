<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_registers_active_with_profile_and_token(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Awa Ndiaye', 'email' => 'awa@etu.test', 'password' => 'secret123', 'password_confirmation' => 'secret123',
            'role' => 'student', 'filiere' => 'Génie Logiciel', 'niveau' => 'Licence 3',
        ])->assertCreated()
            ->assertJsonPath('user.status', 'active')
            ->assertJsonPath('user.student_profile.filiere', 'Génie Logiciel')
            ->assertJsonStructure(['token']);
    }

    public function test_company_registers_pending(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'RH', 'email' => 'rh@demo.test', 'password' => 'secret123', 'password_confirmation' => 'secret123',
            'role' => 'company', 'raison_sociale' => 'Demo SARL',
        ])->assertCreated()->assertJsonPath('user.status', 'pending')->assertJsonPath('user.company_validated', false);
    }

    public function test_cannot_register_as_admin(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'X', 'email' => 'x@demo.test', 'password' => 'secret123', 'password_confirmation' => 'secret123', 'role' => 'admin',
        ])->assertUnprocessable()->assertJsonValidationErrors('role');
    }

    public function test_login_and_suspended_account_refused(): void
    {
        $user = User::factory()->student()->create(['email' => 'a@a.test']);
        $this->postJson('/api/auth/login', ['email' => 'a@a.test', 'password' => 'password'])->assertOk()->assertJsonStructure(['token']);
        $this->postJson('/api/auth/login', ['email' => 'a@a.test', 'password' => 'faux'])->assertUnprocessable();

        $user->update(['status' => 'suspended']);
        $this->postJson('/api/auth/login', ['email' => 'a@a.test', 'password' => 'password'])->assertForbidden();
    }

    public function test_role_middleware_blocks_other_roles(): void
    {
        $this->actingAsStudent();
        $this->getJson('/api/admin/stats')->assertForbidden();
        $this->getJson('/api/company/applications')->assertForbidden();
    }

    public function test_messages_follow_requested_language(): void
    {
        $this->withHeader('Accept-Language', 'fr-FR,fr;q=0.9')->postJson('/api/auth/login', ['email' => 'no@one.test', 'password' => 'x'])
            ->assertJsonPath('message', 'Email ou mot de passe incorrect.');
        $this->postJson('/api/auth/login?lang=en', ['email' => 'no@one.test', 'password' => 'x'])
            ->assertJsonPath('message', 'Incorrect email or password.')
            ->assertHeader('Content-Language', 'en');
        $this->withHeader('Accept-Language', 'en-US,en;q=0.9')
            ->postJson('/api/auth/register', [])->assertJsonPath('errors.email.0', 'The email field is required.');
    }
}

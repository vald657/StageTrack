<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Offer;
use App\Models\User;
use App\Notifications\StageTrackNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RecruitmentTest extends TestCase
{
    use RefreshDatabase;

    private function setupOffer(): array
    {
        $company = User::factory()->company()->create();
        $offer = Offer::factory()->create(['company_id' => $company->company->id, 'duree_mois' => 3]);

        return [$company, $offer];
    }

    public function test_student_applies_once_and_company_is_notified(): void
    {
        Notification::fake();
        [$company, $offer] = $this->setupOffer();
        $this->actingAsStudent();

        $this->postJson("/api/offers/{$offer->id}/apply", ['lettre_motivation' => 'Motivé'])->assertCreated()->assertJsonPath('statut', 'recue');
        $this->postJson("/api/offers/{$offer->id}/apply")->assertUnprocessable();
        Notification::assertSentTo($company, StageTrackNotification::class, fn ($n) => $n->key === 'new_application');
        $this->getJson('/api/me/applications')->assertJsonPath('compteurs.recue', 1);
    }

    public function test_cannot_apply_to_unpublished_offer_or_with_incomplete_profile(): void
    {
        $offer = Offer::factory()->pending()->create();
        $this->actingAsStudent();
        $this->postJson("/api/offers/{$offer->id}/apply")->assertUnprocessable();

        $open = Offer::factory()->create();
        $this->actingAsStudent(['filiere' => null]);
        $this->postJson("/api/offers/{$open->id}/apply")->assertUnprocessable();
    }

    public function test_kanban_transitions_and_acceptance_creates_internship(): void
    {
        Notification::fake();
        [$company, $offer] = $this->setupOffer();
        $app = Application::factory()->create(['offer_id' => $offer->id]);
        Sanctum::actingAs($company);

        $this->getJson('/api/company/applications')->assertOk()
            ->assertJsonCount(1, 'colonnes.recue.candidatures')
            ->assertJsonStructure(['colonnes' => ['recue', 'preselectionnee', 'entretien', 'acceptee', 'refusee'], 'transitions']);

        $this->patchJson("/api/company/applications/{$app->id}/status", ['statut' => 'preselectionnee'])->assertOk();
        $this->assertNotNull($app->fresh()->responded_at);

        $this->patchJson("/api/company/applications/{$app->id}/status", ['statut' => 'acceptee'])
            ->assertUnprocessable()->assertJsonValidationErrors('date_debut');

        $this->patchJson("/api/company/applications/{$app->id}/status", ['statut' => 'acceptee', 'date_debut' => '2027-01-04'])
            ->assertOk()->assertJsonPath('internship.date_fin', '2027-04-04T00:00:00.000000Z');

        // Une candidature acceptée ne peut plus bouger.
        $this->patchJson("/api/company/applications/{$app->id}/status", ['statut' => 'refusee'])->assertUnprocessable();

        Notification::assertSentTo($app->student->user, StageTrackNotification::class, fn ($n) => $n->key === 'internship_started');
        $this->assertDatabaseHas('audit_logs', ['action' => 'application.status', 'subject_id' => $app->id]);
    }

    public function test_other_company_cannot_manage_application(): void
    {
        [, $offer] = $this->setupOffer();
        $app = Application::factory()->create(['offer_id' => $offer->id]);
        $this->actingAsCompany();
        $this->patchJson("/api/company/applications/{$app->id}/status", ['statut' => 'refusee'])->assertForbidden();
        $this->getJson("/api/applications/{$app->id}")->assertForbidden();
    }

    public function test_interview_slots_choice_and_ics(): void
    {
        Notification::fake();
        [$company, $offer] = $this->setupOffer();
        $app = Application::factory()->create(['offer_id' => $offer->id]);
        Sanctum::actingAs($company);

        $interview = $this->postJson("/api/company/applications/{$app->id}/interviews", [
            'mode' => 'visio', 'lieu_ou_lien' => 'https://meet.test/abc',
            'creneaux' => [now()->addDays(2)->setTime(10, 0)->toDateTimeString(), now()->addDays(3)->setTime(15, 0)->toDateTimeString()],
        ])->assertCreated()->assertJsonCount(2, 'slots')->json();
        $this->assertSame('entretien', $app->fresh()->statut);

        Sanctum::actingAs($app->student->user);
        $this->getJson("/api/interviews/{$interview['id']}/ics")->assertUnprocessable();
        $this->postJson("/api/interviews/{$interview['id']}/choose", ['slot_id' => $interview['slots'][1]['id']])
            ->assertOk()->assertJsonPath('interview.statut', 'confirme');

        $ics = $this->get("/api/interviews/{$interview['id']}/ics")->assertOk()->assertHeader('Content-Type', 'text/calendar; charset=utf-8');
        $this->assertStringContainsString('BEGIN:VEVENT', $ics->getContent());
        $this->assertStringContainsString('meet.test/abc', $ics->getContent());

        Notification::assertSentTo($company, StageTrackNotification::class, fn ($n) => $n->key === 'interview_confirmed');
    }

    public function test_student_can_withdraw(): void
    {
        $student = $this->actingAsStudent();
        $app = Application::factory()->create(['student_profile_id' => $student->studentProfile->id]);
        $this->postJson("/api/applications/{$app->id}/withdraw")->assertOk();
        $this->assertSame('retiree', $app->fresh()->statut);
    }
}

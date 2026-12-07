<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Internship;
use App\Models\Offer;
use App\Models\User;
use App\Notifications\StageTrackNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_validates_company_account(): void
    {
        Notification::fake();
        $company = User::factory()->company(validated: false)->create();
        $admin = $this->actingAsAdmin();

        $this->getJson('/api/admin/users?role=company&status=pending')->assertJsonCount(1, 'data');
        $this->patchJson("/api/admin/users/{$company->id}/status", ['status' => 'active'])->assertOk();

        $this->assertNotNull($company->company->fresh()->validated_at);
        $this->assertSame($admin->id, $company->company->fresh()->validated_by);
        Notification::assertSentTo($company, StageTrackNotification::class, fn ($n) => $n->key === 'account_validated');
        $this->assertDatabaseHas('audit_logs', ['action' => 'user.status', 'subject_id' => $company->id]);
    }

    public function test_flag_upheld_with_sanction_closes_offer(): void
    {
        Notification::fake();
        $offer = Offer::factory()->create();
        $reporter = $this->actingAsStudent();
        $this->postJson('/api/flags', ['type' => 'offer', 'id' => $offer->id, 'motif' => 'Arnaque'])->assertCreated();
        $this->postJson('/api/flags', ['type' => 'offer', 'id' => $offer->id, 'motif' => 'Arnaque'])->assertCreated(); // pas de doublon
        $this->assertDatabaseCount('flags', 1);

        $this->actingAsAdmin();
        $flagId = $this->getJson('/api/admin/flags')->assertJsonCount(1, 'data')->json('data.0.id');
        $this->patchJson("/api/admin/flags/$flagId", ['statut' => 'fonde', 'sanction' => 'cloturer_offre'])->assertOk();

        $this->assertSame('cloturee', $offer->fresh()->statut);
        Notification::assertSentTo($reporter, StageTrackNotification::class, fn ($n) => $n->key === 'flag_resolved');
    }

    public function test_stats_and_audit_log(): void
    {
        Internship::factory()->create();
        Application::factory()->count(2)->create();
        $this->actingAsAdmin();

        $this->getJson('/api/admin/stats')->assertOk()
            ->assertJsonPath('totaux.candidatures', 3)
            ->assertJsonPath('totaux.stages_en_cours', 1)
            ->assertJsonStructure(['placement_par_filiere', 'offres_par_domaine', 'offres_par_ville', 'candidatures_par_statut', 'candidatures_par_mois']);
        $this->getJson('/api/admin/audit-logs')->assertOk();
    }

    public function test_company_reliability_is_public(): void
    {
        $offer = Offer::factory()->create();
        Application::factory()->create(['offer_id' => $offer->id, 'responded_at' => now()]);

        $this->getJson("/api/companies/{$offer->company_id}")->assertOk()
            ->assertJsonStructure(['fiabilite' => ['score', 'delai_moyen_reponse_jours', 'taux_reponse', 'note_moyenne', 'signalements_fondes']])
            ->assertJsonPath('fiabilite.taux_reponse', 100);
    }

    public function test_reminders_command(): void
    {
        Notification::fake();
        $internship = Internship::factory()->create(['date_debut' => now()->subWeeks(3)->toDateString()]);
        $old = Application::factory()->create();
        $old->forceFill(['created_at' => now()->subDays(10)])->save();

        $this->artisan('stagetrack:reminders')->assertSuccessful();

        Notification::assertSentTo($internship->application->student->user, StageTrackNotification::class, fn ($n) => $n->key === 'weekly_report_reminder' && $n->params['manquants'] === 3);
        Notification::assertSentTo($old->offer->company->user, StageTrackNotification::class, fn ($n) => $n->key === 'application_pending_reminder');
        $this->assertNotNull($old->fresh()->reminded_at);

        // Pas de second rappel pour la même candidature.
        Notification::fake();
        $this->artisan('stagetrack:reminders');
        Notification::assertNotSentTo($old->offer->company->user, StageTrackNotification::class);
    }

    public function test_notifications_endpoint(): void
    {
        $user = User::factory()->student()->create();
        $user->notify(new StageTrackNotification('account_validated'));
        Sanctum::actingAs($user);

        $this->getJson('/api/notifications')->assertJsonPath('non_lues', 1)->assertJsonPath('data.0.data.key', 'account_validated');
        $this->postJson('/api/notifications/read-all')->assertJsonPath('non_lues', 0);
    }
}

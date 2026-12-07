<?php

namespace Tests\Feature;

use App\Models\Offer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class OfferTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_shows_only_published_non_expired_offers(): void
    {
        Offer::factory()->create(['titre' => 'Visible']);
        Offer::factory()->pending()->create(['titre' => 'En attente']);
        Offer::factory()->create(['titre' => 'Expirée', 'date_limite' => now()->subDay()]);

        $this->getJson('/api/offers')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.titre', 'Visible');
    }

    public function test_search_filters(): void
    {
        Offer::factory()->create(['titre' => 'Dev React', 'ville' => 'Douala']);
        Offer::factory()->create(['titre' => 'Comptable', 'ville' => 'Yaoundé']);

        $this->getJson('/api/offers?q=React')->assertJsonCount(1, 'data');
        $this->getJson('/api/offers?ville=Yaoundé')->assertJsonPath('data.0.titre', 'Comptable');
    }

    public function test_student_gets_match_score_and_sort_by_match(): void
    {
        $this->actingAsStudent(['filiere' => 'Génie Informatique', 'niveau' => 'Master 1', 'ville' => 'Douala', 'competences' => ['PHP', 'Laravel', 'SQL']]);
        Offer::factory()->create(['titre' => 'Bon match', 'ville' => 'Douala', 'mode' => 'presentiel', 'filieres' => ['Génie Informatique'], 'competences' => ['PHP', 'Laravel'], 'niveau_requis' => 'Licence 3']);
        Offer::factory()->create(['titre' => 'Mauvais match', 'ville' => 'Yaoundé', 'mode' => 'presentiel', 'filieres' => ['Marketing'], 'competences' => ['Canva'], 'niveau_requis' => 'Master 2']);

        $res = $this->getJson('/api/offers?sort=match')->assertOk();
        $res->assertJsonPath('data.0.titre', 'Bon match')->assertJsonPath('data.0.match.score', 100);
        $this->assertLessThan(20, $res->json('data.1.match.score'));
        $this->getJson('/api/offers/recommended')->assertOk()->assertJsonCount(1);
    }

    public function test_unvalidated_company_cannot_create_offers(): void
    {
        $this->actingAsCompany(validated: false);
        $this->postJson('/api/company/offers', [])->assertForbidden();
    }

    public function test_company_offer_lifecycle_with_moderation_and_alerts(): void
    {
        Notification::fake();
        $watcher = User::factory()->student()->create();
        $watcher->studentProfile->savedSearches()->create(['nom' => 'Douala', 'criteres' => ['ville' => 'Douala']]);
        $other = User::factory()->student()->create();
        $other->studentProfile->savedSearches()->create(['nom' => 'Garoua', 'criteres' => ['ville' => 'Garoua']]);

        $company = $this->actingAsCompany();
        $id = $this->postJson('/api/company/offers', [
            'titre' => 'Stage Laravel', 'description' => 'Missions backend', 'domaine' => 'Informatique & Tech', 'ville' => 'Douala',
            'mode' => 'hybride', 'duree_mois' => 4, 'date_limite' => now()->addMonth()->toDateString(), 'competences' => ['PHP'],
        ])->assertCreated()->assertJsonPath('statut', 'brouillon')->json('id');

        $this->postJson("/api/company/offers/$id/submit")->assertOk();
        $this->getJson('/api/offers')->assertJsonCount(0, 'data');

        $this->actingAsAdmin();
        $this->patchJson("/api/admin/offers/$id/moderate", ['decision' => 'approuver'])
            ->assertOk()->assertJsonPath('offer.statut', 'publiee')->assertJsonPath('alertes_envoyees', 1);

        Notification::assertSentTo($company, \App\Notifications\StageTrackNotification::class, fn ($n) => $n->key === 'offer_approved');
        Notification::assertSentTo($watcher, \App\Notifications\StageTrackNotification::class, fn ($n) => $n->key === 'saved_search_match');
        Notification::assertNotSentTo($other, \App\Notifications\StageTrackNotification::class);
        $this->getJson('/api/offers')->assertJsonCount(1, 'data');
        $this->assertDatabaseHas('audit_logs', ['action' => 'offer.approved', 'subject_type' => 'offer', 'subject_id' => $id]);
    }

    public function test_company_cannot_touch_another_company_offer(): void
    {
        $offer = Offer::factory()->create();
        $this->actingAsCompany();
        $this->putJson("/api/company/offers/{$offer->id}", ['titre' => 'Piratage'])->assertForbidden();
    }

    public function test_favorites(): void
    {
        $offer = Offer::factory()->create();
        $this->actingAsStudent();
        $this->postJson("/api/offers/{$offer->id}/favorite")->assertOk();
        $this->getJson('/api/me/favorites')->assertJsonCount(1);
        $this->getJson("/api/offers/{$offer->id}")->assertJsonPath('favori', true);
        $this->deleteJson("/api/offers/{$offer->id}/favorite")->assertJsonPath('favori', false);
    }
}

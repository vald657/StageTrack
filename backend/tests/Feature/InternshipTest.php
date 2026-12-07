<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\Internship;
use App\Notifications\StageTrackNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InternshipTest extends TestCase
{
    use RefreshDatabase;

    private Internship $internship;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Notification::fake();
        $this->internship = Internship::factory()->create(['date_debut' => now()->subWeeks(3)->toDateString()]);
    }

    private function intern()
    {
        return $this->internship->application->student->user;
    }

    private function host()
    {
        return $this->internship->application->offer->company->user;
    }

    private function evaluation(): array
    {
        return ['criteres' => ['competences_techniques' => 5, 'autonomie' => 4, 'travail_en_equipe' => 4, 'communication' => 3, 'ponctualite' => 5, 'esprit_initiative' => 3], 'appreciation' => 'Très bien'];
    }

    public function test_weekly_report_flow_with_attachment_and_review(): void
    {
        Sanctum::actingAs($this->intern());
        $id = $this->post("/api/internships/{$this->internship->id}/weekly-reports", [
            'semaine' => 1, 'activites' => 'Découverte de l\'équipe et du projet existant.',
            'pieces_jointes' => [UploadedFile::fake()->create('notes.pdf', 100, 'application/pdf')],
        ], ['Accept' => 'application/json'])->assertCreated()->assertJsonCount(1, 'attachments')->json('id');

        $this->postJson("/api/internships/{$this->internship->id}/weekly-reports", ['semaine' => 1, 'activites' => str_repeat('a', 30)])->assertUnprocessable();
        $this->postJson("/api/internships/{$this->internship->id}/weekly-reports", ['semaine' => 9, 'activites' => str_repeat('a', 30)])->assertUnprocessable();
        Notification::assertSentTo($this->host(), StageTrackNotification::class, fn ($n) => $n->key === 'weekly_report_submitted');

        Sanctum::actingAs($this->host());
        $this->patchJson("/api/company/weekly-reports/$id/review", ['statut' => 'a_corriger'])->assertJsonValidationErrors('commentaire_entreprise');
        $this->patchJson("/api/company/weekly-reports/$id/review", ['statut' => 'a_corriger', 'commentaire_entreprise' => 'Détaillez'])->assertOk();

        Sanctum::actingAs($this->intern());
        $this->postJson("/api/weekly-reports/$id", ['activites' => 'Version détaillée des activités de la semaine.'])->assertOk()->assertJsonPath('statut', 'soumis');

        $this->getJson("/api/internships/{$this->internship->id}")->assertOk()
            ->assertJsonPath('progression.rapports_attendus', 3)
            ->assertJsonPath('progression.en_retard', 2);

        $this->get("/api/internships/{$this->internship->id}/journal")->assertOk()->assertHeader('Content-Type', 'application/pdf');
    }

    public function test_completion_requires_evaluation_then_issues_verifiable_certificate(): void
    {
        Sanctum::actingAs($this->host());
        $this->postJson("/api/company/internships/{$this->internship->id}/complete")->assertUnprocessable();

        $this->putJson("/api/company/internships/{$this->internship->id}/evaluation", $this->evaluation())
            ->assertOk()->assertJsonPath('note_globale', 4);

        $this->postJson("/api/company/internships/{$this->internship->id}/complete")->assertOk()->assertJsonStructure(['certificate' => ['reference', 'verification_url']]);
        $this->postJson("/api/company/internships/{$this->internship->id}/complete")->assertUnprocessable();
        // Fin confirmée avant la date prévue : l'attestation porte la date réelle.
        $this->assertSame(today()->toDateString(), $this->internship->fresh()->date_fin->toDateString());

        $cert = Certificate::first();
        Storage::disk('local')->assertExists($cert->pdf_path);
        Notification::assertSentTo($this->intern(), StageTrackNotification::class, fn ($n) => $n->key === 'certificate_issued');

        // Vérification publique : bonne signature, signature falsifiée, référence inventée.
        $this->getJson("/api/certificates/verify/{$cert->reference}?s={$cert->signature}")
            ->assertOk()->assertJsonPath('valide', true)->assertJsonPath('etudiant', $this->intern()->name)
            ->assertJsonMissingPath('email');
        $this->getJson("/api/certificates/verify/{$cert->reference}?s=".str_repeat('0', 64))->assertNotFound()->assertJsonPath('valide', false);
        $this->getJson('/api/certificates/verify/ST-2026-INVENTE?s=x')->assertNotFound();

        // Révocation par l'admin
        $this->actingAsAdmin();
        $this->postJson("/api/admin/certificates/{$cert->id}/revoke", ['motif' => 'Erreur de dates'])->assertOk();
        $this->getJson("/api/certificates/verify/{$cert->reference}?s={$cert->signature}")->assertOk()->assertJsonPath('valide', false);

        // Téléchargement par l'étudiant, avis sur l'entreprise
        Sanctum::actingAs($this->intern());
        $this->get("/api/certificates/{$cert->id}/download")->assertOk();
        $this->getJson('/api/me/certificates')->assertJsonCount(1);
        $this->postJson("/api/internships/{$this->internship->id}/review", ['note' => 5, 'commentaire' => 'Top'])->assertCreated();
        $this->postJson("/api/internships/{$this->internship->id}/review", ['note' => 5])->assertUnprocessable();
    }

    public function test_strangers_cannot_see_internship(): void
    {
        $this->actingAsStudent();
        $this->getJson("/api/internships/{$this->internship->id}")->assertForbidden();
        $this->actingAsCompany();
        $this->putJson("/api/company/internships/{$this->internship->id}/evaluation", $this->evaluation())->assertForbidden();
    }
}

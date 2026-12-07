<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->restrictOnDelete();
            $table->string('titre');
            $table->text('description');
            $table->string('domaine')->index();
            $table->string('ville')->index();
            $table->enum('mode', ['presentiel', 'hybride', 'teletravail'])->default('presentiel');
            $table->unsignedTinyInteger('duree_mois');
            $table->unsignedInteger('indemnite')->nullable(); // FCFA / mois
            $table->string('niveau_requis')->nullable();
            $table->json('filieres')->nullable();
            $table->json('competences')->nullable();
            $table->date('date_limite');
            // brouillon → en_attente (modération) → publiee | refusee ; publiee → cloturee
            $table->enum('statut', ['brouillon', 'en_attente', 'publiee', 'refusee', 'cloturee'])->default('brouillon')->index();
            $table->text('moderation_note')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_profile_id')->constrained()->restrictOnDelete();
            $table->text('lettre_motivation')->nullable();
            // Colonnes du kanban entreprise
            $table->enum('statut', ['recue', 'preselectionnee', 'entretien', 'acceptee', 'refusee', 'retiree'])->default('recue')->index();
            $table->timestamp('responded_at')->nullable(); // 1re réaction de l'entreprise (score de fiabilité)
            $table->timestamp('reminded_at')->nullable();  // rappel "sans réponse depuis 7 jours"
            $table->timestamps();
            $table->unique(['offer_id', 'student_profile_id']);
        });

        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('offer_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['student_profile_id', 'offer_id']);
        });

        Schema::create('saved_searches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_profile_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->json('criteres'); // q, ville, domaine, mode
            $table->boolean('alerte_active')->default(true);
            $table->timestamp('last_notified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('interviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->enum('mode', ['presentiel', 'visio', 'telephone'])->default('visio');
            $table->string('lieu_ou_lien')->nullable();
            $table->unsignedSmallInteger('duree_minutes')->default(30);
            // propose (créneaux en attente de choix) → confirme → termine | annule
            $table->enum('statut', ['propose', 'confirme', 'termine', 'annule'])->default('propose')->index();
            $table->dateTime('scheduled_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('interview_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('interview_id')->constrained()->cascadeOnDelete();
            $table->dateTime('starts_at');
            $table->boolean('chosen')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interview_slots');
        Schema::dropIfExists('interviews');
        Schema::dropIfExists('saved_searches');
        Schema::dropIfExists('favorites');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('offers');
    }
};

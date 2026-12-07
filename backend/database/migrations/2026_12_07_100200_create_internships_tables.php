<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('internships', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->unique()->constrained()->restrictOnDelete();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->enum('statut', ['en_cours', 'termine', 'annule'])->default('en_cours')->index();
            $table->timestamp('completed_at')->nullable(); // fin confirmée par l'entreprise
            $table->timestamps();
        });

        Schema::create('weekly_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('semaine');
            $table->text('activites');
            $table->text('difficultes')->nullable();
            $table->enum('statut', ['soumis', 'valide', 'a_corriger'])->default('soumis')->index();
            $table->text('commentaire_entreprise')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->unique(['internship_id', 'semaine']);
        });

        Schema::create('report_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('weekly_report_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('original_name');
            $table->unsignedInteger('size');
            $table->timestamps();
        });

        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->unique()->constrained()->cascadeOnDelete();
            $table->json('criteres'); // { "autonomie": 4, "technique": 5, ... } notes de 1 à 5
            $table->decimal('note_globale', 3, 1);
            $table->text('appreciation')->nullable();
            $table->timestamps();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->unique()->constrained()->restrictOnDelete();
            $table->string('reference', 32)->unique();
            $table->string('signature', 64); // HMAC-SHA256 : empêche de forger une référence
            $table->dateTime('issued_at'); // DATETIME : un TIMESTAMP NOT NULL serait mis à jour automatiquement par MariaDB
            $table->string('pdf_path')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->string('revocation_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('company_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('internship_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('note'); // 1 à 5
            $table->text('commentaire')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_reviews');
        Schema::dropIfExists('certificates');
        Schema::dropIfExists('evaluations');
        Schema::dropIfExists('report_attachments');
        Schema::dropIfExists('weekly_reports');
        Schema::dropIfExists('internships');
    }
};

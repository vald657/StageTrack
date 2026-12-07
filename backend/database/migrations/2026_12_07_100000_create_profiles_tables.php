<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('filiere')->nullable();
            $table->string('niveau')->nullable(); // ex. Licence 3, Master 1
            $table->string('ville')->nullable();
            $table->string('etablissement')->nullable();
            $table->json('competences')->nullable();
            $table->text('bio')->nullable();
            $table->string('cv_path')->nullable();
            $table->timestamps();
        });

        Schema::create('companies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('raison_sociale');
            $table->string('secteur')->nullable();
            $table->string('adresse')->nullable();
            $table->string('ville')->nullable();
            $table->string('site_web')->nullable();
            $table->text('description')->nullable();
            $table->timestamp('validated_at')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('companies');
        Schema::dropIfExists('student_profiles');
    }
};

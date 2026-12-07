<?php

namespace Database\Factories;

use App\Models\Company;
use Illuminate\Database\Eloquent\Factories\Factory;

class OfferFactory extends Factory
{
    public function definition(): array
    {
        return [
            'company_id' => Company::factory(),
            'titre' => 'Stagiaire '.fake()->jobTitle(),
            'description' => fake()->paragraphs(2, true),
            'domaine' => fake()->randomElement(['Informatique & Tech', 'Logistique & Transport', 'Finance & Audit']),
            'ville' => fake()->randomElement(['Douala', 'Yaoundé']),
            'mode' => fake()->randomElement(['presentiel', 'hybride', 'teletravail']),
            'duree_mois' => fake()->randomElement([3, 4, 6]),
            'indemnite' => fake()->randomElement([40000, 50000, 65000, 75000]),
            'niveau_requis' => 'Licence 3',
            'filieres' => ['Génie Informatique'],
            'competences' => ['PHP', 'SQL'],
            'date_limite' => now()->addMonth()->toDateString(),
            'statut' => 'publiee',
            'published_at' => now(),
        ];
    }

    public function pending(): static
    {
        return $this->state(['statut' => 'en_attente', 'published_at' => null]);
    }
}

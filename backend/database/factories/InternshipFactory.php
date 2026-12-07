<?php

namespace Database\Factories;

use App\Models\Application;
use Illuminate\Database\Eloquent\Factories\Factory;

class InternshipFactory extends Factory
{
    public function definition(): array
    {
        return [
            'application_id' => Application::factory()->state(['statut' => 'acceptee', 'responded_at' => now()]),
            'date_debut' => now()->subWeeks(3)->toDateString(),
            'date_fin' => now()->addMonths(2)->toDateString(),
            'statut' => 'en_cours',
        ];
    }
}

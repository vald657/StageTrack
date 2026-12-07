<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class CompanyFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->state(['role' => 'company']),
            'raison_sociale' => fake()->company(),
            'secteur' => fake()->randomElement(['Informatique', 'Logistique', 'Finance', 'BTP', 'Agro-industrie']),
            'ville' => fake()->randomElement(['Douala', 'Yaoundé']),
            'adresse' => fake()->streetAddress(),
            'validated_at' => now(),
        ];
    }
}

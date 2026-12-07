<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class StudentProfileFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'filiere' => fake()->randomElement(['Génie Informatique', 'Génie Logiciel', 'Réseaux et Télécoms', 'Gestion', 'Marketing', 'Génie Civil']),
            'niveau' => fake()->randomElement(['Licence 3', 'Master 1', 'Master 2']),
            'ville' => fake()->randomElement(['Douala', 'Yaoundé', 'Bafoussam']),
            'etablissement' => 'Institut Universitaire de démonstration',
            'competences' => fake()->randomElements(['PHP', 'Laravel', 'React', 'JavaScript', 'SQL', 'Python', 'Excel', 'Communication'], 3),
            'bio' => fake()->sentence(12),
        ];
    }
}

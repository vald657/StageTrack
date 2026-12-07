<?php

namespace Database\Factories;

use App\Models\Offer;
use App\Models\StudentProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

class ApplicationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'offer_id' => Offer::factory(),
            'student_profile_id' => StudentProfile::factory(),
            'lettre_motivation' => fake()->paragraph(),
            'statut' => 'recue',
        ];
    }
}

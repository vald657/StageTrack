<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => 'student',
            'status' => 'active',
            'locale' => 'fr',
        ];
    }

    public function admin(): static
    {
        return $this->state(['role' => 'admin']);
    }

    /** Étudiant avec son profil. */
    public function student(array $profile = []): static
    {
        return $this->state(['role' => 'student'])
            ->afterCreating(fn (\App\Models\User $u) => \App\Models\StudentProfile::factory()->create(['user_id' => $u->id, ...$profile]));
    }

    /** Entreprise (validée par défaut) avec sa fiche. */
    public function company(bool $validated = true): static
    {
        return $this->state(['role' => 'company', 'status' => $validated ? 'active' : 'pending'])
            ->afterCreating(fn (\App\Models\User $u) => \App\Models\Company::factory()->create(['user_id' => $u->id, 'validated_at' => $validated ? now() : null]));
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}

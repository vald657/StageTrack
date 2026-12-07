<?php

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    protected function actingAsStudent(array $profile = []): User
    {
        $user = User::factory()->student($profile)->create();
        Sanctum::actingAs($user);

        return $user->load('studentProfile');
    }

    protected function actingAsCompany(bool $validated = true): User
    {
        $user = User::factory()->company($validated)->create();
        Sanctum::actingAs($user);

        return $user->load('company');
    }

    protected function actingAsAdmin(): User
    {
        $user = User::factory()->admin()->create();
        Sanctum::actingAs($user);

        return $user;
    }
}

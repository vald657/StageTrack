<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\StageTrackNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationChannelTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_addresses_get_no_email(): void
    {
        $demo = User::factory()->create(['email' => 'etudiant@stagetrack.test']);
        $real = User::factory()->create(['email' => 'quelquun@exemple.com']);
        $notification = new StageTrackNotification('account_validated');

        $this->assertSame(['database'], $notification->via($demo));
        $this->assertSame(['mail', 'database'], $notification->via($real));
    }
}

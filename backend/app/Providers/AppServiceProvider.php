<?php

namespace App\Providers;

use App\Models;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Noms courts stockés dans les colonnes polymorphes (signalements, audit).
        Relation::enforceMorphMap([
            'user' => Models\User::class,
            'company' => Models\Company::class,
            'student' => Models\StudentProfile::class,
            'offer' => Models\Offer::class,
            'application' => Models\Application::class,
            'interview' => Models\Interview::class,
            'internship' => Models\Internship::class,
            'weekly_report' => Models\WeeklyReport::class,
            'certificate' => Models\Certificate::class,
            'flag' => Models\Flag::class,
        ]);


        // Limitation des requêtes (livrable §6 : sécurité)
        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(120)->by($r->user()?->id ?: $r->ip()));
        RateLimiter::for('auth', fn (Request $r) => Limit::perMinute(10)->by($r->ip()));
        RateLimiter::for('verify', fn (Request $r) => Limit::perMinute(30)->by($r->ip()));
    }
}

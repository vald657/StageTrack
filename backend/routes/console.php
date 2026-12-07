<?php

use Illuminate\Support\Facades\Schedule;

// Fonctionnalité 11 : rappels quotidiens. En local : php artisan schedule:work
Schedule::command('stagetrack:reminders')->dailyAt('08:00')->timezone('Africa/Douala');

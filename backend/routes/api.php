<?php

use App\Http\Controllers\Api;
use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\Company;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API StageTrack — toutes les routes sont préfixées par /api
|--------------------------------------------------------------------------
| Authentification : jeton Sanctum dans l'en-tête  Authorization: Bearer <token>
| Langue : ?lang=en ou en-tête Accept-Language (fr par défaut)
*/

// ---------- Public ----------
Route::middleware('throttle:auth')->group(function () {
    Route::post('auth/register', [Api\AuthController::class, 'register']);
    Route::post('auth/login', [Api\AuthController::class, 'login']);
    Route::post('auth/two-factor/verify', [Api\TwoFactorController::class, 'verify']);
    Route::post('auth/two-factor/resend', [Api\TwoFactorController::class, 'resend']);
    Route::post('auth/forgot-password', [Api\PasswordResetController::class, 'forgot']);
    Route::post('auth/reset-password', [Api\PasswordResetController::class, 'reset']);
});

Route::get('offers', [Api\OfferController::class, 'index']);
Route::get('offers/filters', [Api\OfferController::class, 'filters']);
Route::get('offers/{offer}', [Api\OfferController::class, 'show'])->whereNumber('offer');
Route::get('companies/{company}', [Api\CompanyProfileController::class, 'show'])->whereNumber('company');
Route::get('certificates/verify/{reference}', [Api\CertificateController::class, 'verify'])->middleware('throttle:verify');

// ---------- Authentifié (tous rôles) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [Api\AuthController::class, 'me']);
    Route::patch('auth/me', [Api\AuthController::class, 'updateMe']);
    Route::post('auth/logout', [Api\AuthController::class, 'logout']);

    Route::get('notifications', [Api\NotificationController::class, 'index']);
    Route::post('notifications/read-all', [Api\NotificationController::class, 'readAll']);
    Route::post('notifications/{id}/read', [Api\NotificationController::class, 'read']);

    Route::post('flags', [Api\FlagController::class, 'store'])->middleware('role:student,company');

    // Partagé étudiant / entreprise / admin (contrôle fin par les policies)
    Route::middleware('role:student,company,admin')->group(function () {
        Route::get('applications/{application}', [Api\ApplicationController::class, 'show']);
        Route::get('internships', [Api\InternshipController::class, 'index']);
        Route::get('internships/{internship}', [Api\InternshipController::class, 'show']);
        Route::get('internships/{internship}/weekly-reports', [Api\WeeklyReportController::class, 'index']);
        Route::get('internships/{internship}/journal', [Api\InternshipController::class, 'journal']);
        Route::get('attachments/{attachment}', [Api\WeeklyReportController::class, 'downloadAttachment']);
        Route::get('certificates/{certificate}/download', [Api\CertificateController::class, 'download']);
        Route::get('interviews/{interview}/ics', [Api\InterviewController::class, 'ics']);
    });

    Route::get('interviews', [Api\InterviewController::class, 'index'])->middleware('role:student,company');

    // ---------- Étudiant ----------
    Route::middleware('role:student')->group(function () {
        Route::get('me/profile', [Api\StudentProfileController::class, 'show']);
        Route::put('me/profile', [Api\StudentProfileController::class, 'update']);
        Route::post('me/cv', [Api\StudentProfileController::class, 'uploadCv']);
        Route::get('me/cv', [Api\StudentProfileController::class, 'downloadCv']);

        Route::get('offers/recommended', [Api\OfferController::class, 'recommended']);
        Route::post('offers/{offer}/apply', [Api\ApplicationController::class, 'store']);
        Route::get('me/applications', [Api\ApplicationController::class, 'mine']);
        Route::post('applications/{application}/withdraw', [Api\ApplicationController::class, 'withdraw']);

        Route::get('me/favorites', [Api\FavoriteController::class, 'index']);
        Route::post('offers/{offer}/favorite', [Api\FavoriteController::class, 'store']);
        Route::delete('offers/{offer}/favorite', [Api\FavoriteController::class, 'destroy']);
        Route::apiResource('saved-searches', Api\SavedSearchController::class)->except('show');

        Route::post('interviews/{interview}/choose', [Api\InterviewController::class, 'chooseSlot']);

        Route::post('internships/{internship}/weekly-reports', [Api\WeeklyReportController::class, 'store']);
        Route::post('weekly-reports/{report}', [Api\WeeklyReportController::class, 'update']); // POST : multipart
        Route::post('internships/{internship}/review', [Api\InternshipController::class, 'review']);

        Route::get('me/certificates', [Api\CertificateController::class, 'mine']);
    });

    // ---------- Entreprise ----------
    Route::middleware('role:company')->prefix('company')->group(function () {
        Route::get('profile', [Api\CompanyProfileController::class, 'mine']);
        Route::put('profile', [Api\CompanyProfileController::class, 'update']);

        // Le reste exige un compte validé par l'administrateur.
        Route::middleware('company.validated')->group(function () {
            Route::apiResource('offers', Company\OfferController::class);
            Route::post('offers/{offer}/submit', [Company\OfferController::class, 'submit']);
            Route::post('offers/{offer}/close', [Company\OfferController::class, 'close']);

            Route::get('applications', [Api\ApplicationController::class, 'kanban']);
            Route::patch('applications/{application}/status', [Api\ApplicationController::class, 'updateStatus']);
            Route::get('applications/{application}/cv', [Api\StudentProfileController::class, 'applicantCv']);
            Route::post('applications/{application}/interviews', [Api\InterviewController::class, 'store']);
            Route::patch('interviews/{interview}', [Api\InterviewController::class, 'update']);

            Route::patch('weekly-reports/{report}/review', [Api\WeeklyReportController::class, 'review']);
            Route::put('internships/{internship}/evaluation', [Api\InternshipController::class, 'evaluate']);
            Route::post('internships/{internship}/complete', [Api\InternshipController::class, 'complete']);
        });
    });

    // ---------- Administrateur ----------
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('stats', [Admin\DashboardController::class, 'stats']);
        Route::get('audit-logs', [Admin\DashboardController::class, 'audit']);

        Route::get('users', [Admin\UserController::class, 'index']);
        Route::patch('users/{user}/status', [Admin\UserController::class, 'updateStatus']);

        Route::get('offers', [Admin\OfferModerationController::class, 'index']);
        Route::patch('offers/{offer}/moderate', [Admin\OfferModerationController::class, 'moderate']);

        Route::get('flags', [Admin\FlagController::class, 'index']);
        Route::patch('flags/{flag}', [Admin\FlagController::class, 'update']);

        Route::post('certificates/{certificate}/revoke', [Api\CertificateController::class, 'revoke']);
    });
});

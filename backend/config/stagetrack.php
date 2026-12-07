<?php

return [
    // URL du frontend React : utilisée dans les e-mails et le lien de vérification QR.
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    // Pondération du score de correspondance étudiant ↔ offre (total = 100).
    'matching_weights' => [
        'competences' => 40,
        'filiere' => 25,
        'ville' => 20,
        'niveau' => 15,
    ],

    // Rappels automatiques
    'reminders' => [
        'application_pending_days' => 7,
    ],

    // Pièces jointes des rapports hebdomadaires
    'attachments' => [
        'max_kb' => 5120,
        'mimes' => 'pdf,doc,docx,png,jpg,jpeg,zip',
    ],

    'locales' => ['fr', 'en'],

    // Double authentification : code à 6 chiffres envoyé par e-mail à chaque connexion
    // (sauf comptes de démonstration en .test). STAGETRACK_2FA=false pour la couper.
    'two_factor' => [
        'enabled' => env('STAGETRACK_2FA', true),
        'ttl_minutes' => 10,
        'max_attempts' => 5,
        'max_resends' => 3,
        'resend_after_seconds' => 60,
    ],
];

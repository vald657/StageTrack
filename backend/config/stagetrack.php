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
];

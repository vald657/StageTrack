<?php

use Illuminate\Support\Facades\Route;

/*
| En production, l'interface React compilée (npm run build) est placée dans
| public/spa : toute URL qui n'est ni l'API ni un fichier réel renvoie
| l'application, qui gère elle-même ses routes (/offres, /verifier/…).
*/
Route::get('/{chemin?}', function () {
    $spa = public_path('spa/index.html');
    abort_unless(is_file($spa), 404, 'Interface non compilée : lancer « npm run build » dans frontend/.');

    return response()->file($spa, ['Cache-Control' => 'no-cache']);
})->where('chemin', '^(?!api(/|$)|up$).*');

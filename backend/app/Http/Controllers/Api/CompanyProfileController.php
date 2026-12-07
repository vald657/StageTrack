<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Services\ReliabilityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompanyProfileController extends Controller
{
    /** Fiche publique d'une entreprise avec son score de fiabilité (fonctionnalité 8). */
    public function show(Company $company, ReliabilityService $reliability): JsonResponse
    {
        abort_unless($company->isValidated(), 404);

        return response()->json([
            ...$company->only(['id', 'raison_sociale', 'secteur', 'ville', 'adresse', 'site_web', 'description']),
            'fiabilite' => $reliability->forCompany($company),
            'offres' => $company->offers()->visible()->latest('published_at')->get(['id', 'titre', 'ville', 'mode', 'duree_mois', 'indemnite', 'date_limite']),
            'avis' => $company->reviews()->latest()->limit(20)->get(['note', 'commentaire', 'created_at']),
        ]);
    }

    public function mine(Request $request, ReliabilityService $reliability): JsonResponse
    {
        $company = $request->user()->company;

        return response()->json([...$company->toArray(), 'fiabilite' => $reliability->forCompany($company)]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'raison_sociale' => ['sometimes', 'string', 'max:160'],
            'secteur' => ['nullable', 'string', 'max:120'],
            'adresse' => ['nullable', 'string', 'max:255'],
            'ville' => ['nullable', 'string', 'max:80'],
            'site_web' => ['nullable', 'url', 'max:255'],
            'description' => ['nullable', 'string', 'max:3000'],
        ]);
        $company = $request->user()->company;
        $company->update($data);

        return response()->json($company);
    }
}

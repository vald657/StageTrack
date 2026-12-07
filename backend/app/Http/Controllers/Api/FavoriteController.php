<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Fonctionnalité 2 : offres favorites. */
class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->studentProfile->favoriteOffers()->with('company:id,raison_sociale')->latest('favorites.created_at')->get()
        );
    }

    public function store(Request $request, Offer $offer): JsonResponse
    {
        $this->authorize('view', $offer);
        $request->user()->studentProfile->favoriteOffers()->syncWithoutDetaching([$offer->id]);

        return response()->json(['favori' => true]);
    }

    public function destroy(Request $request, Offer $offer): JsonResponse
    {
        $request->user()->studentProfile->favoriteOffers()->detach($offer->id);

        return response()->json(['favori' => false]);
    }
}

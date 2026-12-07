<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Models\SavedSearch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Fonctionnalité 2 : recherches enregistrées avec alerte e-mail. */
class SavedSearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->studentProfile->savedSearches()->latest()->get()
            ->each(fn ($s) => $s->setAttribute('resultats', Offer::visible()->search($s->criteres)->count())));
    }

    public function store(Request $request): JsonResponse
    {
        $search = $request->user()->studentProfile->savedSearches()->create($this->validated($request));

        return response()->json($search, 201);
    }

    public function update(Request $request, SavedSearch $savedSearch): JsonResponse
    {
        $this->own($request, $savedSearch);
        $savedSearch->update($this->validated($request, partial: true));

        return response()->json($savedSearch);
    }

    public function destroy(Request $request, SavedSearch $savedSearch): JsonResponse
    {
        $this->own($request, $savedSearch);
        $savedSearch->delete();

        return response()->json(['message' => __('messages.deleted')]);
    }

    private function own(Request $request, SavedSearch $search): void
    {
        abort_unless($search->student_profile_id === $request->user()->studentProfile->id, 403);
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $data = $request->validate([
            'nom' => [$partial ? 'sometimes' : 'required', 'string', 'max:80'],
            'alerte_active' => ['sometimes', 'boolean'],
            'criteres' => [$partial ? 'sometimes' : 'required', 'array'],
            'criteres.q' => ['nullable', 'string', 'max:100'],
            'criteres.ville' => ['nullable', 'string', 'max:80'],
            'criteres.domaine' => ['nullable', 'string', 'max:120'],
            'criteres.mode' => ['nullable', Rule::in(Offer::MODES)],
        ]);
        if (isset($data['criteres'])) {
            $data['criteres'] = array_filter(array_intersect_key($data['criteres'], array_flip(['q', 'ville', 'domaine', 'mode'])));
        }

        return $data;
    }
}

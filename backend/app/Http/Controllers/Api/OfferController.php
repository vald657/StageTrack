<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use App\Models\StudentProfile;
use App\Services\MatchingService;
use App\Services\ReliabilityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/** Catalogue public des offres (écran Offres / Accueil). */
class OfferController extends Controller
{
    public function __construct(private MatchingService $matching) {}

    public function index(Request $request): JsonResponse
    {
        $criteria = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'ville' => ['nullable', 'string', 'max:80'],
            'domaine' => ['nullable', 'string', 'max:120'],
            'mode' => ['nullable', Rule::in(Offer::MODES)],
            'sort' => ['nullable', Rule::in(['recent', 'match', 'indemnite'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);
        $perPage = (int) ($criteria['per_page'] ?? 12);
        $student = $this->student($request);

        $query = Offer::visible()->search($criteria)->with('company:id,raison_sociale,ville,secteur');

        // Tri par correspondance : calculé en PHP sur les offres filtrées, puis paginé.
        if (($criteria['sort'] ?? null) === 'match' && $student) {
            $all = $this->decorate($query->limit(300)->get(), $student)->sortByDesc('match.score')->values();
            $page = LengthAwarePaginator::resolveCurrentPage();

            return response()->json(new LengthAwarePaginator(
                $all->forPage($page, $perPage)->values(), $all->count(), $perPage, $page, ['path' => $request->url()]
            ));
        }

        ($criteria['sort'] ?? null) === 'indemnite'
            ? $query->orderByDesc('indemnite')
            : $query->latest('published_at');

        $page = $query->paginate($perPage)->withQueryString();
        $page->setCollection($this->decorate($page->getCollection(), $student));

        return response()->json($page);
    }

    public function show(Request $request, Offer $offer, ReliabilityService $reliability): JsonResponse
    {
        $this->authorize('view', $offer);
        $offer->load('company');
        $student = $this->student($request);
        $data = $this->decorate(collect([$offer]), $student)->first()->toArray();

        $data['company']['fiabilite'] = $reliability->forCompany($offer->company);
        $data['deja_postule'] = $student
            ? $student->applications()->where('offer_id', $offer->id)->exists()
            : false;

        return response()->json($data);
    }

    /** Fonctionnalité 1 : offres recommandées pour l'étudiant connecté. */
    public function recommended(Request $request): JsonResponse
    {
        $student = $request->user()->studentProfile;
        $already = $student->applications()->pluck('offer_id');

        $offers = $this->decorate(
            Offer::visible()->whereNotIn('id', $already)->with('company:id,raison_sociale,ville')->latest('published_at')->limit(200)->get(),
            $student
        )->filter(fn ($o) => $o->match['score'] >= 40)->sortByDesc('match.score')->take(10)->values();

        return response()->json($offers);
    }

    /** Valeurs disponibles pour les listes déroulantes de recherche. */
    public function filters(): JsonResponse
    {
        $visible = Offer::visible();

        return response()->json([
            'villes' => (clone $visible)->distinct()->orderBy('ville')->pluck('ville'),
            'domaines' => (clone $visible)->distinct()->orderBy('domaine')->pluck('domaine'),
            'modes' => Offer::MODES,
        ]);
    }

    private function student(Request $request): ?StudentProfile
    {
        $user = $request->user('sanctum');

        return $user?->isStudent() ? $user->studentProfile : null;
    }

    private function decorate(Collection $offers, ?StudentProfile $student): Collection
    {
        $favorites = $student ? $student->favoriteOffers()->pluck('offers.id')->all() : [];

        return $offers->each(function (Offer $offer) use ($student, $favorites) {
            if ($student) {
                $offer->setAttribute('match', $this->matching->score($student, $offer));
                $offer->setAttribute('favori', in_array($offer->id, $favorites, true));
            }
        });
    }
}

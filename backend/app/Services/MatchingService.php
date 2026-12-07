<?php

namespace App\Services;

use App\Models\Offer;
use App\Models\StudentProfile;
use Illuminate\Support\Str;

/**
 * Fonctionnalité 1 : score de correspondance (0-100) entre un étudiant et une offre.
 */
class MatchingService
{
    public function score(StudentProfile $student, Offer $offer): array
    {
        $w = config('stagetrack.matching_weights');
        $details = [];

        // Compétences : part des compétences demandées que l'étudiant possède.
        $required = $this->normalize($offer->competences ?? []);
        $owned = $this->normalize($student->competences ?? []);
        $details['competences'] = $required === []
            ? $w['competences'] / 2
            : round(count(array_intersect($required, $owned)) / count($required) * $w['competences'], 1);

        // Filière : correspondance exacte ou partielle (ex. "Informatique" dans "Génie Informatique").
        $filieres = $this->normalize($offer->filieres ?? []);
        $filiere = $this->norm($student->filiere);
        $details['filiere'] = match (true) {
            $filieres === [] => $w['filiere'] / 2,
            $filiere === '' => 0,
            in_array($filiere, $filieres, true) => $w['filiere'],
            collect($filieres)->contains(fn ($f) => Str::contains($filiere, $f) || Str::contains($f, $filiere)) => $w['filiere'] * 0.6,
            default => 0,
        };

        // Ville : même ville, ou télétravail (indifférent à la ville).
        $details['ville'] = match (true) {
            $offer->mode === 'teletravail' => $w['ville'],
            $this->norm($student->ville) !== '' && $this->norm($student->ville) === $this->norm($offer->ville) => $w['ville'],
            $offer->mode === 'hybride' => $w['ville'] * 0.4,
            default => 0,
        };

        // Niveau : identique, ou supérieur à celui demandé.
        $details['niveau'] = $this->levelScore($student->niveau, $offer->niveau_requis, $w['niveau']);

        return [
            'score' => (int) round(array_sum($details)),
            'details' => $details,
            'competences_manquantes' => array_values(array_diff($required, $owned)),
        ];
    }

    private function levelScore(?string $student, ?string $required, float $weight): float
    {
        if (! $required) {
            return $weight / 2;
        }
        $s = $this->rank($student);
        $r = $this->rank($required);
        if ($s === null || $r === null) {
            return $this->norm($student) === $this->norm($required) ? $weight : 0;
        }

        return $s >= $r ? $weight : max(0, $weight - ($r - $s) * $weight / 2);
    }

    /** BTS/Licence 1..3 → 1..3, Master 1..2 → 4..5, Ingénieur → 5. */
    private function rank(?string $niveau): ?int
    {
        $n = $this->norm($niveau);
        if (preg_match('/(licence|l)\s*([1-3])/', $n, $m)) {
            return (int) $m[2];
        }
        if (preg_match('/(master|m)\s*([1-2])/', $n, $m)) {
            return 3 + (int) $m[2];
        }

        return match (true) {
            Str::contains($n, ['bts', 'dut', 'hnd']) => 2,
            Str::contains($n, 'ingenieur') => 5,
            Str::contains($n, 'master') => 4,
            Str::contains($n, 'licence') => 3,
            default => null,
        };
    }

    private function normalize(array $values): array
    {
        return array_values(array_unique(array_filter(array_map(fn ($v) => $this->norm($v), $values))));
    }

    private function norm(?string $v): string
    {
        return Str::of((string) $v)->ascii()->lower()->trim()->toString();
    }
}

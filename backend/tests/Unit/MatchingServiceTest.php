<?php

namespace Tests\Unit;

use App\Models\Offer;
use App\Models\StudentProfile;
use App\Services\MatchingService;
use Tests\TestCase;

class MatchingServiceTest extends TestCase
{
    public function test_perfect_and_partial_matches(): void
    {
        $s = new StudentProfile(['filiere' => 'Génie Informatique', 'niveau' => 'Master 1', 'ville' => 'Douala', 'competences' => ['php', 'LARAVEL']]);
        $perfect = new Offer(['filieres' => ['genie informatique'], 'niveau_requis' => 'Licence 3', 'ville' => 'Douala', 'mode' => 'presentiel', 'competences' => ['PHP', 'Laravel']]);
        $half = new Offer(['filieres' => ['Informatique'], 'niveau_requis' => 'Master 2', 'ville' => 'Yaoundé', 'mode' => 'teletravail', 'competences' => ['PHP', 'React']]);

        $m = new MatchingService;
        $this->assertSame(100, $m->score($s, $perfect)['score']);

        $r = $m->score($s, $half);
        $this->assertSame(['react'], $r['competences_manquantes']);
        // compétences 20 + filière partielle 15 + télétravail 20 + niveau 7.5 = 62.5
        $this->assertSame(63, $r['score']);
    }
}

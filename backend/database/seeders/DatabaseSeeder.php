<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\Company;
use App\Models\Flag;
use App\Models\Internship;
use App\Models\Offer;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\CertificateService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Données de démonstration — entreprises et personnes FICTIVES.
 *
 * Comptes de test (mot de passe commun : stagetrack2026) :
 *   admin@stagetrack.test        administrateur
 *   etudiant@stagetrack.test     étudiante avec un stage en cours
 *   entreprise@stagetrack.test   entreprise validée (Kamtech Solutions)
 *   attente@stagetrack.test      entreprise en attente de validation
 */
class DatabaseSeeder extends Seeder
{
    private const PASSWORD = 'stagetrack2026';

    public function run(): void
    {
        $admin = User::create(['name' => 'Admin StageTrack', 'email' => 'admin@stagetrack.test', 'password' => self::PASSWORD, 'role' => 'admin']);

        // ---------- Entreprises ----------
        $companies = collect([
            ['entreprise@stagetrack.test', 'Kamtech Solutions', 'Informatique', 'Douala', 'Akwa, Douala', 'Éditeur de logiciels de gestion pour PME.'],
            ['rh@sawalogistics.test', 'Sawa Logistics', 'Logistique', 'Douala', 'Bonabéri, Douala', 'Transit et logistique portuaire.'],
            ['contact@mvogconsulting.test', 'Mvog Audit & Conseil', 'Finance', 'Yaoundé', 'Bastos, Yaoundé', "Cabinet d'audit et d'expertise comptable."],
            ['jobs@savanemedia.test', 'Savane Media Lab', 'Communication', 'Yaoundé', 'Mvan, Yaoundé', 'Agence de communication digitale.'],
            ['stages@batiplus.test', 'BatiPlus Ingénierie', 'BTP', 'Douala', 'Bonapriso, Douala', "Bureau d'études et conduite de travaux."],
            ['qualite@grassfieldagro.test', 'Grassfield Agro', 'Agro-industrie', 'Bafoussam', 'Zone industrielle, Bafoussam', 'Transformation de produits agricoles.'],
        ])->map(function ($c) use ($admin) {
            $user = User::create(['name' => 'Responsable RH '.$c[1], 'email' => $c[0], 'password' => self::PASSWORD, 'role' => 'company', 'phone' => '+237 6 00 00 00 00']);

            return $user->company()->create([
                'raison_sociale' => $c[1], 'secteur' => $c[2], 'ville' => $c[3], 'adresse' => $c[4], 'description' => $c[5],
                'validated_at' => now()->subMonths(2), 'validated_by' => $admin->id,
            ]);
        });

        $pending = User::create(['name' => 'Gérant Nyanga Digital', 'email' => 'attente@stagetrack.test', 'password' => self::PASSWORD, 'role' => 'company', 'status' => 'pending']);
        $pending->company()->create(['raison_sociale' => 'Nyanga Digital', 'secteur' => 'Informatique', 'ville' => 'Buea']);

        // ---------- Étudiants ----------
        $students = collect([
            ['etudiant@stagetrack.test', 'Merveille Moussinga', 'Génie Informatique', 'Master 1', 'Douala', ['PHP', 'Laravel', 'React', 'SQL', 'Git']],
            ['arnaud.d@etu.test', 'Arnaud Djine', 'Génie Logiciel', 'Licence 3', 'Yaoundé', ['JavaScript', 'React', 'Node.js', 'SQL']],
            ['georges.n@etu.test', 'Georges Nanda', 'Réseaux et Télécoms', 'Master 1', 'Douala', ['Linux', 'Cisco', 'Python', 'Réseaux']],
            ['tchinda.m@etu.test', 'Tchinda Mbou', 'Gestion', 'Licence 3', 'Yaoundé', ['Excel', 'Comptabilité', 'Sage']],
            ['aicha.b@etu.test', 'Aïcha Bello', 'Marketing', 'Master 2', 'Yaoundé', ['Réseaux sociaux', 'Canva', 'Rédaction', 'SEO']],
            ['paul.e@etu.test', 'Paul Essomba', 'Génie Civil', 'Master 1', 'Douala', ['AutoCAD', 'Topographie', 'Excel']],
            ['brenda.f@etu.test', 'Brenda Fon', 'Génie Informatique', 'Licence 3', 'Bafoussam', ['Python', 'SQL', 'Power BI']],
            ['yves.k@etu.test', 'Yves Kamga', 'Logistique', 'Licence 3', 'Douala', ['Excel', 'Supply chain', 'Anglais']],
        ])->map(function ($s) {
            $user = User::create(['name' => $s[1], 'email' => $s[0], 'password' => self::PASSWORD, 'role' => 'student']);

            return $user->studentProfile()->create([
                'filiere' => $s[2], 'niveau' => $s[3], 'ville' => $s[4], 'competences' => $s[5],
                'etablissement' => 'Institut Universitaire de démonstration',
                'bio' => 'Étudiant(e) motivé(e) à la recherche d\'un stage.',
            ]);
        });

        // ---------- Offres ----------
        $offerData = [
            [0, 'Développeur Full-Stack Laravel / React', 'Informatique & Tech', 'Douala', 'presentiel', 6, 65000, 'Licence 3', ['Génie Informatique', 'Génie Logiciel'], ['PHP', 'Laravel', 'React', 'SQL']],
            [0, 'Analyste de données junior', 'Informatique & Tech', 'Yaoundé', 'hybride', 4, 60000, 'Licence 3', ['Génie Informatique'], ['Python', 'SQL', 'Power BI']],
            [0, 'Administrateur systèmes et réseaux', 'Informatique & Tech', 'Douala', 'presentiel', 6, 70000, 'Master 1', ['Réseaux et Télécoms'], ['Linux', 'Réseaux', 'Cisco']],
            [1, 'Assistant Supply Chain', 'Logistique & Transport', 'Douala', 'hybride', 3, 50000, 'Licence 3', ['Logistique', 'Gestion'], ['Excel', 'Supply chain']],
            [2, 'Assistant Comptable', 'Finance & Audit', 'Yaoundé', 'presentiel', 4, 60000, 'Licence 3', ['Gestion', 'Comptabilité'], ['Excel', 'Comptabilité', 'Sage']],
            [3, 'Community Manager Junior', 'Marketing & Communication', 'Yaoundé', 'teletravail', 3, 40000, 'Licence 3', ['Marketing', 'Communication'], ['Réseaux sociaux', 'Canva', 'Rédaction']],
            [4, 'Stagiaire Conducteur de Travaux', 'Génie Civil', 'Douala', 'presentiel', 6, 75000, 'Master 1', ['Génie Civil'], ['AutoCAD', 'Topographie']],
            [5, 'Stagiaire Qualité Agroalimentaire', 'Agro-industrie', 'Bafoussam', 'presentiel', 6, 55000, 'Licence 3', ['Agronomie', 'Biochimie'], ['HACCP', 'Excel']],
            [0, 'Développeur Mobile Flutter', 'Informatique & Tech', 'Douala', 'hybride', 4, 60000, 'Licence 3', ['Génie Informatique', 'Génie Logiciel'], ['Flutter', 'Dart', 'Git']],
        ];
        $offers = collect($offerData)->map(fn ($o, $i) => Offer::create([
            'company_id' => $companies[$o[0]]->id, 'titre' => $o[1], 'domaine' => $o[2], 'ville' => $o[3], 'mode' => $o[4],
            'duree_mois' => $o[5], 'indemnite' => $o[6], 'niveau_requis' => $o[7], 'filieres' => $o[8], 'competences' => $o[9],
            'description' => "Au sein de notre équipe, vous participerez aux missions suivantes : {$o[1]}. Encadrement par un tuteur dédié, intégration dans les projets réels de l'entreprise.",
            'date_limite' => now()->addWeeks(3 + $i)->toDateString(),
            'statut' => 'publiee',
            'published_at' => now()->subDays(1 + $i * 2),
        ]));

        // Offres hors catalogue : en modération, brouillon, refusée
        Offer::create([...$offers[0]->only(['company_id', 'domaine', 'ville', 'mode', 'duree_mois', 'indemnite', 'niveau_requis', 'filieres']),
            'titre' => 'Stagiaire DevOps', 'description' => 'Mise en place de pipelines CI/CD et supervision.', 'competences' => ['Docker', 'Linux', 'Git'],
            'date_limite' => now()->addMonth()->toDateString(), 'statut' => 'en_attente']);
        Offer::create([...$offers[3]->only(['company_id', 'domaine', 'ville', 'mode', 'duree_mois', 'indemnite', 'filieres', 'competences']),
            'titre' => 'Agent de transit (brouillon)', 'description' => 'Brouillon en cours de rédaction.',
            'date_limite' => now()->addMonth()->toDateString(), 'statut' => 'brouillon']);

        // ---------- Candidatures (toutes les colonnes du kanban) ----------
        // forceFill : created_at n'est pas « fillable » mais on veut des candidatures datées.
        $apply = fn (int $s, int $o, string $statut, int $daysAgo, ?int $respondedAfter = 2) => tap((new Application)->forceFill([
            'student_profile_id' => $students[$s]->id, 'offer_id' => $offers[$o]->id, 'statut' => $statut,
            'lettre_motivation' => 'Votre offre correspond à mon projet professionnel et à mes compétences.',
            'created_at' => now()->subDays($daysAgo),
            'responded_at' => $statut === 'recue' ? null : now()->subDays($daysAgo)->addDays($respondedAfter),
        ]))->save();

        $accepted = $apply(0, 0, 'acceptee', 40, 3);      // Merveille → stage en cours
        $apply(0, 1, 'entretien', 6);
        $apply(0, 8, 'recue', 2);
        $apply(1, 0, 'preselectionnee', 9, 4);
        $apply(1, 8, 'recue', 10);                         // > 7 jours sans réponse → rappel
        $apply(6, 1, 'refusee', 15, 5);
        $apply(2, 2, 'recue', 3);
        $apply(3, 4, 'entretien', 8, 2);
        $finished = $apply(7, 3, 'acceptee', 120, 2);      // Yves → stage terminé
        $apply(4, 5, 'recue', 1);
        $apply(5, 6, 'preselectionnee', 4, 1);

        // Entretien proposé à Merveille (2 créneaux à choisir)
        $interviewApp = Application::where('student_profile_id', $students[0]->id)->where('offer_id', $offers[1]->id)->first();
        $interview = $interviewApp->interviews()->create(['mode' => 'visio', 'lieu_ou_lien' => 'https://meet.example.test/kamtech-entretien', 'duree_minutes' => 45]);
        $interview->slots()->createMany([
            ['starts_at' => now()->addDays(2)->setTime(10, 0)],
            ['starts_at' => now()->addDays(3)->setTime(14, 0)],
        ]);

        // ---------- Stage en cours (Merveille) avec rapports ----------
        $current = Internship::create(['application_id' => $accepted->id, 'date_debut' => now()->subWeeks(5)->startOfWeek(), 'date_fin' => now()->subWeeks(5)->startOfWeek()->addMonths(6)]);
        $reports = [
            [1, 'valide', 'Intégration dans l\'équipe, installation de l\'environnement Laravel et découverte du code existant.', null],
            [2, 'valide', 'Développement du module d\'authentification et rédaction des tests fonctionnels associés.', 'Bon travail, tests complets.'],
            [3, 'a_corriger', 'Travail sur le tableau de bord React.', 'Merci de détailler les composants réalisés et les difficultés.'],
            [4, 'soumis', 'Intégration de l\'API de paiement en environnement de test, revue de code avec le tuteur.', null],
        ];
        foreach ($reports as [$week, $statut, $act, $comment]) {
            $current->weeklyReports()->create([
                'semaine' => $week, 'activites' => $act, 'difficultes' => $week === 2 ? 'Configuration CORS entre React et Laravel.' : null,
                'statut' => $statut, 'commentaire_entreprise' => $comment,
                'reviewed_at' => $statut === 'soumis' ? null : now()->subWeeks(5 - $week),
            ]);
        }

        // ---------- Stage terminé (Yves) : évaluation, attestation, avis ----------
        $done = Internship::create([
            'application_id' => $finished->id, 'date_debut' => Carbon::now()->subMonths(4)->startOfWeek(),
            'date_fin' => Carbon::now()->subWeeks(2), 'statut' => 'termine', 'completed_at' => now()->subWeeks(2),
        ]);
        foreach (range(1, 10) as $w) {
            $done->weeklyReports()->create(['semaine' => $w, 'activites' => "Semaine $w : suivi des expéditions, mise à jour des tableaux de bord logistiques.", 'statut' => 'valide', 'reviewed_at' => now()]);
        }
        $done->evaluation()->create([
            'criteres' => ['competences_techniques' => 4, 'autonomie' => 5, 'travail_en_equipe' => 4, 'communication' => 4, 'ponctualite' => 5, 'esprit_initiative' => 3],
            'note_globale' => 4.2,
            'appreciation' => 'Stagiaire rigoureux et fiable, a rapidement pris en main les outils de suivi.',
        ]);
        app(CertificateService::class)->issue($done);
        $done->review()->create(['company_id' => $companies[1]->id, 'note' => 4, 'commentaire' => 'Bon encadrement, missions concrètes.']);

        // ---------- Favoris, recherches enregistrées, signalement ----------
        $students[0]->favoriteOffers()->attach([$offers[1]->id, $offers[8]->id]);
        $students[0]->savedSearches()->create(['nom' => 'Stages info à Douala', 'criteres' => ['domaine' => 'Informatique & Tech', 'ville' => 'Douala']]);
        $students[1]->savedSearches()->create(['nom' => 'React', 'criteres' => ['q' => 'React']]);

        Flag::create([
            'reporter_id' => $students[4]->user_id, 'flaggable_type' => 'offer', 'flaggable_id' => $offers[5]->id,
            'motif' => 'Indemnité non conforme', 'description' => "L'annonce mentionne une indemnité différente lors de l'entretien.",
        ]);
    }
}

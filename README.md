# StageTrack

Plateforme web de gestion des stages : des offres jusqu'à l'attestation vérifiable.
Mini-projet web 3IL4 (2026-2027).

- **Étudiants** : catalogue d'offres classées par compatibilité, candidatures, entretiens, rapports hebdomadaires, attestation.
- **Entreprises** (validées par l'admin) : publication d'offres, kanban des candidatures, entretiens, suivi et évaluation des stagiaires, fin de stage.
- **Administrateur** : validation des entreprises, modération des offres, signalements, statistiques, journal d'audit.

## Architecture

```
Mini Web/
├── backend/    API REST Laravel 12 (PHP 8.2+, MySQL/MariaDB, Sanctum)
└── frontend/   Interface React 19 + Vite + Tailwind CSS 4
```

Le frontend ne parle qu'à l'API (`http://localhost:8010/api`), jamais directement à la base de données.
L'authentification passe par un jeton Sanctum envoyé dans l'en-tête `Authorization: Bearer`.

## Prérequis

- PHP 8.2+ et Composer 2 (extensions `pdo_mysql`, `mbstring`, `gd`, `fileinfo`, `openssl`, `zip`)
- MySQL ou MariaDB (XAMPP convient)
- Node.js 20+ et npm

## Démarrage rapide

**1. Bases de données** (dans phpMyAdmin ou le client MySQL) :

```sql
CREATE DATABASE stagetrack      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE stagetrack_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**2. Backend** (terminal 1) :

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8010
```

**3. Frontend** (terminal 2) :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Ouvrir **http://localhost:5173**.

> L'API utilise le port 8010 car le port 8000 est souvent occupé (WSL, autres projets).
> Les e-mails sont écrits dans `backend/storage/logs/laravel.log` (`MAIL_MAILER=log`).

## Comptes de démonstration

Créés par `php artisan migrate --seed`. Mot de passe commun : `stagetrack2026`. Toutes les personnes et entreprises sont fictives.

| Rôle | E-mail | Situation |
|---|---|---|
| Administrateur | `admin@stagetrack.test` | 1 entreprise et 1 offre à valider, 1 signalement ouvert |
| Étudiante | `etudiant@stagetrack.test` | stage en cours avec rapports, entretien à planifier, favoris |
| Entreprise | `entreprise@stagetrack.test` | Kamtech Solutions : kanban rempli, rapports à valider |
| Entreprise en attente | `attente@stagetrack.test` | compte non validé (ne peut pas publier) |

Autres comptes : entreprises `rh@sawalogistics.test`, `contact@mvogconsulting.test`, `jobs@savanemedia.test`, `stages@batiplus.test`, `qualite@grassfieldagro.test` ; étudiants `arnaud.d@etu.test`, `georges.n@etu.test`, `tchinda.m@etu.test`, `aicha.b@etu.test`, `paul.e@etu.test`, `brenda.f@etu.test`, `yves.k@etu.test`.

Pour remettre les données de démonstration à zéro : `php artisan migrate:fresh --seed` (efface tous les comptes créés depuis).

## Fonctionnalités avancées

1. Score de compatibilité étudiant ↔ offre et recommandations
2. Favoris et recherches enregistrées avec alerte e-mail
3. Journal de stage exportable en PDF
4. Kanban des candidatures (glisser-déposer)
5. Entretiens : créneaux proposés, choix par l'étudiant, fichier `.ics`
6. Évaluation de fin de stage reprise sur l'attestation
7. Statistiques administrateur (placement par filière, offres par ville et domaine…)
8. Score de fiabilité des entreprises
9. Journal d'audit des actions sensibles
10. Attestation PDF avec QR code et vérification publique signée (HMAC-SHA256)
11. Rappels automatiques (rapports en retard, candidatures sans réponse)
12. Interface et API bilingues français / anglais

Sécurité des comptes : double authentification par code à 6 chiffres envoyé par e-mail à chaque connexion, et « mot de passe oublié » par lien e-mail. Les comptes de démonstration (adresses en `.test`) n'ont pas de boîte mail : ils se connectent sans code.

## Commandes utiles

| Où | Commande | Rôle |
|---|---|---|
| `backend` | `php artisan test` | tests automatisés (base `stagetrack_test`) |
| `backend` | `php artisan schedule:work` | rappels automatiques en local |
| `backend` | `php artisan route:list --path=api` | liste des routes de l'API |
| `frontend` | `npm run build` | version de production dans `backend/public/spa` (servie par Laravel) |
| `frontend` | `npm run lint` | analyse du code |

## Documentation détaillée

- [DEPLOIEMENT.md](DEPLOIEMENT.md) : mise en ligne sur O2Switch (un seul domaine pour l'API et l'interface)
- [backend/README.md](backend/README.md) : règles métier, routes de l'API, structure du code Laravel
- [frontend/README.md](frontend/README.md) : structure des pages et composants React

# StageTrack — Backend (API Laravel 12)

API REST JSON de la plateforme de gestion des stages StageTrack (mini-projet web 3IL4).
Le frontend React (dossier `../frontend`, voir son README) consomme cette API ; React n'accède jamais directement à MySQL.

## Prérequis

- PHP 8.2+ (extensions `pdo_mysql`, `mbstring`, `gd`, `fileinfo`, `openssl`, `zip`)
- Composer 2
- MySQL / MariaDB (XAMPP convient)

## Installation

```bash
cd backend
composer install
cp .env.example .env          # puis renseigner DB_* et FRONTEND_URL
php artisan key:generate
```

Créer les bases (une pour l'appli, une pour les tests) :

```sql
CREATE DATABASE stagetrack      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE stagetrack_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Puis :

```bash
php artisan migrate --seed     # schéma + données de démonstration
php artisan serve --port=8010  # API sur http://localhost:8010/api
php artisan test               # 29 tests (base stagetrack_test)
php artisan schedule:work      # rappels automatiques en local (sinon : php artisan stagetrack:reminders)
```

> Le port 8010 est utilisé car le port 8000 est souvent pris (WSL, autres projets).

Les e-mails partent dans `storage/logs/laravel.log` (`MAIL_MAILER=log`).

## Comptes de démonstration

Mot de passe commun : `stagetrack2026` — toutes les entreprises et personnes sont **fictives**.

| Rôle | Email | Situation |
|---|---|---|
| Administrateur | `admin@stagetrack.test` | 1 offre et 1 entreprise en attente, 1 signalement ouvert |
| Étudiante | `etudiant@stagetrack.test` | stage en cours (4 rapports), 1 entretien à confirmer, favoris |
| Entreprise | `entreprise@stagetrack.test` | Kamtech Solutions : kanban rempli, rapports à valider |
| Entreprise en attente | `attente@stagetrack.test` | compte non validé (ne peut pas publier) |

## Authentification et langue

- `POST /api/auth/login` renvoie un `token` → l'envoyer dans `Authorization: Bearer <token>` (Laravel Sanctum).
- Langue des messages : `?lang=en`, sinon préférence du compte (`locale`), sinon en-tête `Accept-Language`, sinon `fr`.

## Règles métier

- **Étudiants** actifs dès l'inscription. **Entreprises** en attente jusqu'à validation par l'admin.
- **Offre** : `brouillon` → `en_attente` (modération admin) → `publiee` | `refusee` ; `publiee` → `cloturee`.
- **Candidature** (kanban) : `recue` → `preselectionnee` → `entretien` → `acceptee` | `refusee` ; l'étudiant peut la `retiree`.
  Accepter crée automatiquement le **stage** (date de fin = début + durée de l'offre si non précisée).
- **Rapport hebdomadaire** : un par semaine et par stage, `soumis` → `valide` | `a_corriger` (commentaire obligatoire).
- **Fin de stage** : l'entreprise remplit l'évaluation (6 critères notés de 1 à 5), puis confirme la fin → l'attestation PDF + QR est émise immédiatement.
- **Attestation** : référence unique signée en HMAC-SHA256 ; la page publique de vérification n'affiche que le nécessaire. L'admin peut la révoquer.

## Fonctionnalités avancées

| # | Fonctionnalité | Où |
|---|---|---|
| 1 | Score de correspondance étudiant ↔ offre, tri « match », recommandations | `MatchingService`, `GET /offers?sort=match`, `GET /offers/recommended` |
| 2 | Favoris et recherches enregistrées avec alerte e-mail | `/offers/{id}/favorite`, `/saved-searches`, `SavedSearchAlerter` |
| 3 | Journal de stage exportable en PDF | `GET /internships/{id}/journal` |
| 4 | Kanban des candidatures | `GET /company/applications`, `PATCH /company/applications/{id}/status` |
| 5 | Entretiens : créneaux proposés, choix par l'étudiant, fichier `.ics` | `/company/applications/{id}/interviews`, `/interviews/{id}/choose`, `/interviews/{id}/ics` |
| 6 | Évaluation de fin de stage reprise sur l'attestation | `PUT /company/internships/{id}/evaluation` |
| 7 | Statistiques admin (placement par filière, offres par ville/domaine…) | `GET /admin/stats` |
| 8 | Score de fiabilité des entreprises (délai de réponse, avis, signalements) | `ReliabilityService`, `GET /companies/{id}` |
| 9 | Journal d'audit des actions sensibles | `GET /admin/audit-logs` |
| 10 | Vérification publique de l'attestation par QR + signature HMAC | `GET /certificates/verify/{reference}?s=…` |
| 11 | Rappels automatiques (rapports en retard, candidatures sans réponse 7 j) | `php artisan stagetrack:reminders` (planifié à 8 h) |
| 12 | API bilingue FR / EN | `SetLocale`, `lang/fr`, `lang/en` |

Toutes les notifications passent par `App\Notifications\StageTrackNotification` (e-mail + cloche en base, `GET /notifications`).

## Routes principales (`/api`)

**Public** : `POST auth/register`, `POST auth/login`, `GET offers`, `GET offers/filters`, `GET offers/{id}`, `GET companies/{id}`, `GET certificates/verify/{reference}`

**Tous rôles connectés** : `GET|PATCH auth/me`, `POST auth/logout`, `GET notifications`, `POST notifications/{id}/read`, `POST notifications/read-all`, `POST flags`

**Étudiant** : `GET|PUT me/profile`, `GET|POST me/cv`, `GET offers/recommended`, `POST offers/{id}/apply`, `GET me/applications`, `POST applications/{id}/withdraw`, `GET me/favorites`, `POST|DELETE offers/{id}/favorite`, `saved-searches` (CRUD), `GET interviews`, `POST interviews/{id}/choose`, `POST internships/{id}/weekly-reports`, `POST weekly-reports/{id}` (correction), `POST internships/{id}/review`, `GET me/certificates`

**Entreprise** (`/company`, compte validé) : `GET|PUT profile`, `offers` (CRUD) + `POST offers/{id}/submit|close`, `GET applications` (kanban), `PATCH applications/{id}/status`, `GET applications/{id}/cv`, `POST applications/{id}/interviews`, `PATCH interviews/{id}`, `PATCH weekly-reports/{id}/review`, `PUT internships/{id}/evaluation`, `POST internships/{id}/complete`

**Partagé (contrôle par policies)** : `GET applications/{id}`, `GET internships`, `GET internships/{id}`, `GET internships/{id}/weekly-reports`, `GET internships/{id}/journal`, `GET attachments/{id}`, `GET certificates/{id}/download`, `GET interviews/{id}/ics`

**Admin** (`/admin`) : `GET stats`, `GET audit-logs`, `GET users`, `PATCH users/{id}/status`, `GET offers`, `PATCH offers/{id}/moderate`, `GET flags`, `PATCH flags/{id}`, `POST certificates/{id}/revoke`

Liste complète : `php artisan route:list --path=api`

## Structure

```
app/Http/Controllers/Api/         contrôleurs (Admin/, Company/)
app/Http/Middleware/              SetLocale, EnsureRole, EnsureCompanyValidated
app/Policies/                     autorisations par ressource (offre, candidature, stage)
app/Services/                     matching, fiabilité, attestation, statistiques, audit, .ics, alertes
app/Notifications/                notification unique e-mail + base
app/Console/Commands/             stagetrack:reminders
resources/views/pdf/              attestation et journal de stage
lang/fr, lang/en                  traductions (messages, notifications, validation)
database/migrations, seeders      schéma (18 tables) et données de démo
tests/                            tests Feature + Unit
```

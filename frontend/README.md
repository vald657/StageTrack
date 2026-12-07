# StageTrack — Frontend (React + Vite)

Interface web de StageTrack. Elle consomme uniquement l'API Laravel (`../backend`).

## Lancer

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8010/api
npm run dev               # http://localhost:5173
```

L'API doit tourner en parallèle : `php artisan serve --port=8010` dans `../backend`.

Autres commandes : `npm run build` (production dans `../backend/public/spa`, voir `DEPLOIEMENT.md`), `npm run lint`.

## Comptes de démonstration

Mot de passe commun `stagetrack2026` : `etudiant@stagetrack.test`, `entreprise@stagetrack.test`, `admin@stagetrack.test`, `attente@stagetrack.test` (entreprise non validée).

## Pile

React 19, React Router 7, Tailwind CSS 4 (thème dans `src/index.css`), axios, lucide-react. Interface bilingue FR/EN.

## Structure

```
src/lib/          api.js (axios + jeton Sanctum), useFetch, formats, libellés des statuts
src/context/      AuthContext (session), I18nContext (FR/EN), ToastContext
src/components/   kit UI (ui.jsx), layouts public et tableau de bord, cartes d'offre
src/pages/public/   accueil, catalogue, offre, connexion/inscription, vérification d'attestation
src/pages/student/  tableau de bord, candidatures, favoris & alertes, profil & CV, attestations
src/pages/company/  tableau de bord, offres, kanban, fiche candidature, stagiaires, profil
src/pages/admin/    statistiques, comptes, modération, stages, signalements, audit
src/pages/shared/   suivi de stage (rapports, évaluation, fin de stage), entretiens, paramètres
```

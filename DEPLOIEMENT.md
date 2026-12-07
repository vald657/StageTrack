# Déploiement sur O2Switch

StageTrack est déployé sur **un seul (sous-)domaine** : Laravel sert l'API (`/api/...`) et l'interface React compilée (dossier `backend/public/spa`). Pas de CORS à configurer, pas de serveur Node sur l'hébergement.

Dans ce guide, remplacez :
- `IDENTIFIANT` par votre identifiant cPanel O2Switch ;
- `stagetrack.mondomaine.fr` par le sous-domaine choisi.

---

## 0. Avant chaque déploiement (sur votre PC)

Compiler l'interface, qui est écrite dans `backend/public/spa` :

```powershell
npm --prefix frontend run build
```

Puis committer et pousser sur GitHub. Le dossier `backend/public/spa` **doit être commité** : le serveur n'a pas besoin de Node.

## 1. Préparer le cPanel (une seule fois)

1. **Version de PHP** : *Sélectionner une version de PHP* → **8.2 ou plus** (8.4 conseillé). Vérifier que les extensions `pdo_mysql`, `mbstring`, `gd`, `fileinfo`, `zip`, `intl` sont cochées.
2. **Accès SSH** : outil *Autorisation SSH* → ajouter votre adresse IP (O2Switch bloque le SSH sinon).
3. **Base de données** : *Bases de données MySQL* →
   - créer la base `IDENTIFIANT_stagetrack` ;
   - créer l'utilisateur `IDENTIFIANT_stagetrack` avec un mot de passe fort ;
   - l'ajouter à la base avec **tous les privilèges**.
4. **Sous-domaine** : *Domaines* → *Créer un domaine* → `stagetrack.mondomaine.fr`, décocher « partager la racine » et mettre comme racine du document :
   ```
   stagetrack/backend/public
   ```
5. **HTTPS** : le certificat Let's Encrypt est généré automatiquement (outil *Let's Encrypt SSL* si besoin). Attendre qu'il soit actif.
6. *(Facultatif)* **E-mail** : *Comptes de messagerie* → créer `no-reply@mondomaine.fr`.

## 2. Installer l'application (SSH, une seule fois)

```bash
ssh IDENTIFIANT@mondomaine.fr
php -v                      # doit afficher 8.2 ou plus

git clone https://github.com/<compte>/<depot>.git ~/stagetrack
cd ~/stagetrack/backend

composer install --no-dev --optimize-autoloader
cp .env.o2switch.example .env
nano .env                   # remplir les <...> : URL, base, mail
php artisan key:generate
php artisan migrate --seed --force   # --seed crée les comptes de démonstration
php artisan config:cache
php artisan route:cache
```

> Dépôt GitHub privé : créer une clé (`ssh-keygen -t ed25519`), ajouter `~/.ssh/id_ed25519.pub` dans *GitHub → Settings → Deploy keys*, puis cloner avec l'adresse `git@github.com:...`.

Ouvrir **https://stagetrack.mondomaine.fr** : la page d'accueil doit s'afficher et `https://stagetrack.mondomaine.fr/api/offers` doit renvoyer du JSON.

## 3. Rappels automatiques (une seule fois)

*Tâches Cron* → ajouter, réglage « Une fois par minute » :

```
cd ~/stagetrack/backend && php artisan schedule:run >> /dev/null 2>&1
```

Le planificateur envoie ensuite les rappels chaque jour à 08:00 (heure de Douala).

## 4. Mettre à jour après un nouveau commit

Sur le PC : `npm --prefix frontend run build`, commit, push. Puis en SSH :

```bash
cd ~/stagetrack && git pull
cd backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache && php artisan route:cache
```

## Tester les e-mails

Envoie un exemple de chacun des 18 e-mails de StageTrack, par le vrai serveur SMTP, sans créer de compte :

```bash
cd ~/stagetrack/backend && php artisan stagetrack:test-mails votre.adresse@exemple.com
```

Options : `--only=application_status` pour un seul e-mail, `--lang=en` pour la version anglaise.

## Double authentification

À chaque connexion, un code à 6 chiffres est envoyé par e-mail (valable 10 minutes, 5 essais). Les comptes de démonstration en `.test` en sont dispensés. Pour la couper (panne de messagerie par exemple) : `STAGETRACK_2FA=false` dans `.env`, puis `php artisan config:cache`.

## Dépannage

| Symptôme | Cause probable |
|---|---|
| Erreur 500 | `.env` incomplet ou `APP_KEY` vide. Lire `backend/storage/logs/laravel.log`. |
| « Interface non compilée » | `backend/public/spa` absent : lancer le build et le committer. |
| Liste des fichiers ou page O2Switch par défaut | La racine du sous-domaine ne pointe pas sur `stagetrack/backend/public`. |
| Connexion refusée (401) partout | L'en-tête `Authorization` est filtré : vérifier que `backend/public/.htaccess` a bien été déployé. |
| Modification du `.env` sans effet | Relancer `php artisan config:cache`. |
| Lien de vérification d'attestation erroné | `FRONTEND_URL` doit valoir l'URL publique (https). |

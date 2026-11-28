# PhoneWise v1.2 : design

> Basé sur `docs/cahier-des-charges.md` (périmètre décidé le 28/11/2026).

## 1. Intention

L'objectif est une version de PhoneWise **plus aboutie et plus solide** pour le module Web avancé. Cette base doit pouvoir accueillir la v1.3 (historique, catalogue enrichi, profil, administration étendue) sans réécriture. Le ML est exclu.
Le développeur doit pouvoir **expliquer chaque ligne à la soutenance**. On privilégie donc du code simple, commenté, dans le style du TP7, et on n'ajoute aucune dépendance.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs (v1.2)**
1. ELECTRE I comme seconde méthode de recommandation, avec un écran qui compare SAW et ELECTRE.
2. Un comparateur de 2 à 3 téléphones.
3. Des favoris par utilisateur.
4. Une validation des entrées uniforme côté serveur (middleware maison) et une gestion propre de l'expiration de session.

**Non-objectifs** : ML, historique, pagination et tri, profil, CRUD des marques, tableau de bord (tout cela est en v1.3), tests automatisés du front.

**Anti-objectifs** (ce qui ferait échouer la version même si « ça marche ») :
- casser la v1.1 : les 20 tests actuels doivent rester verts, et SAW doit donner exactement les mêmes résultats ;
- un ELECTRE « boîte noire » que le développeur ne peut pas dérouler à la main sur un exemple ;
- ajouter une librairie de validation ou un ORM ;
- une modification de schéma qui oblige à recréer la base à la main sans que ce soit documenté.

## 3. Contraintes

- Stack existante : Express 4 MVC + `mysql2` (requêtes `?`) + JWT/bcrypt ; React + Vite + React Router 6 (`createBrowserRouter`) + Bootstrap ; Jest + supertest avec la base simulée (`jest.mock('../config/db')`).
- La base est initialisée par `docker-entrypoint-initdb.d`, qui ne s'exécute qu'au premier démarrage d'un volume vide.
- Les messages destinés à l'utilisateur sont en français.
- Livraison Git : une branche `feature/*` par fonctionnalité, fusionnée par Pull Request dans `dev`. **Prérequis** : le dépôt GitHub contient déjà la v1.1 (partie 1 de `GUIDE_MISE_EN_PLACE.md`, faite par le développeur).

## 4. Approches envisagées

| Approche | Principe | Avantages / inconvénients | Décision |
|---|---|---|---|
| **A. Validation maison** | Un middleware `validate(schema)` écrit dans le projet | Aucune dépendance, style TP7, explicable ligne par ligne ; un peu plus de code | **Retenue par le développeur** |
| B. `express-validator` | Règles déclarées avec la librairie | Moins de code ; dépendance et syntaxe à justifier | Écartée |

Calculer ELECTRE dans le navigateur a été écarté : cela casse le MVC et empêche les tests Jest.

## 5. Design

### 5.1 Base partagée des méthodes de décision

Le contenu commun de `services/recommendationService.js` est déplacé dans **`services/criteria.js`** :
- `CRITERIA` ;
- la normalisation (`scoreCriteria`) ;
- `applyConstraints(catalogue, prefs)` (filtre budget / système / 5G) ;
- les libellés `REASONS`.

On a ensuite :
- `services/sawService.js` (renommage de `recommendationService.js`), qui contient `recommend` pour SAW avec un comportement identique ;
- `services/electreService.js`, qui contient `rank` pour ELECTRE I ;
- `controllers/recommendationController.js`, qui choisit la méthode.

Une future méthode, comme TOPSIS en v1.3+, sera un nouveau fichier dans `services/`.

### 5.2 ELECTRE I

**Entrées** : les candidats après les contraintes et la matrice des performances normalisées dans [0, 1]. C'est exactement celle de SAW, calculée sur tout le catalogue ; pour le prix, 1 correspond au moins cher. Les poids viennent de l'utilisateur, et les critères de poids 0 sont ignorés.

**Pour chaque paire ordonnée (a, b), a ≠ b :**
- concordance : `C(a,b) = Σ w_j pour les critères où g_j(a) ≥ g_j(b), divisé par Σ w_j` ;
- discordance : `D(a,b) = max sur les critères où b fait mieux de (g_j(b) − g_j(a))`, et 0 si a est au moins aussi bon partout. L'amplitude vaut 1 grâce à la normalisation.
- **a surclasse b** (a S b) si `C(a,b) ≥ c` **et** `D(a,b) ≤ d`.

**Seuils** : `c = 0,70` et `d = 0,30` par défaut. L'utilisateur peut les modifier dans des « options avancées » : `c` entre 0,50 et 1, `d` entre 0 et 1.

**Classement** :
- pour chaque téléphone : `surclasse` (nombre de modèles qu'il surclasse), `surclassePar`, et le **solde net** `surclasse − surclassePar` ;
- tri par solde net décroissant, puis par prix croissant en cas d'égalité ;
- on renvoie le top 5.

**Noyau** : les téléphones que **personne ne surclasse** sont marqués `nonSurclasse: true` et affichés comme « meilleurs choix ». Ce n'est pas le noyau strict d'ELECTRE I, qui n'existe pas toujours quand le graphe a des cycles. On le documente dans le code et dans le rapport : c'est une simplification assumée, facile à défendre.

**Explication de chaque résultat :**
- « Surclasse N modèles parmi M candidats » ;
- les 3 premiers modèles surclassés, par nom ;
- les critères où il fait au moins aussi bien que la majorité des modèles qu'il surclasse, avec les libellés `REASONS` ;
- « Aucun modèle ne le surclasse » si c'est le cas.

Avec moins de 2 candidats, on renvoie le ou les candidats sans calcul, avec un message.

**Réponse API** (forme commune aux deux méthodes) :
`{ method, preferences, candidates, results: [...], parameters? }`. Chaque résultat ELECTRE contient `netFlow`, `outranks`, `outrankedBy`, `notOutranked`, `reasons`, et `criteria` (valeurs normalisées sur 100, comme SAW).

### 5.3 Endpoint de recommandation

`POST /api/recommendations` accepte un champ facultatif **`method` : `SAW` (par défaut) | `ELECTRE` | `BOTH`**. Les clients existants restent compatibles.
- `SAW` / `ELECTRE` : la réponse décrite ci-dessus.
- `BOTH` : `{ saw: <réponse SAW>, electre: <réponse ELECTRE>, common: [ids présents dans les deux top 5] }`.
- `thresholds: { c, d }` est facultatif et ignoré pour SAW.

### 5.4 Comparateur

**API** : `GET /api/phones?ids=3,7,12` étend le filtre existant (`WHERE p.id IN (?)`). La liste contient de 1 à 3 entiers positifs ; sinon on renvoie 400. La route reste publique comme le reste de `/api/phones`.

**Front :**
- un `CompareContext` garde la sélection (au plus 3 ids) dans `localStorage` ;
- `PhoneCard` affiche un bouton « Comparer » (ajouter / retirer). Au-delà de 3, un message s'affiche et rien n'est ajouté ;
- une barre fixe en bas de l'écran s'affiche dès qu'un téléphone est sélectionné : « Comparer (2) → » et « Vider » ;
- la page **`/compare?ids=…`** (protégée) lit les ids **dans l'URL**, ce qui rend l'adresse partageable, et non dans le contexte. Elle affiche un tableau avec une ligne par caractéristique et une colonne par téléphone.
- La meilleure valeur de chaque ligne est surlignée (`table-success`) :
  - le maximum pour la RAM, le stockage, la batterie, l'appareil photo, l'écran, le rafraîchissement et l'année ;
  - le minimum pour le prix ;
  - « oui » pour la 5G ;
  - en cas d'égalité, toutes les valeurs égales sont surlignées.
- La NavBar reçoit un lien « Comparer ».

### 5.5 Favoris

**Base** : la table `favorites` :
- colonnes `user_id`, `phone_id`, `created_at` ;
- clé primaire `(user_id, phone_id)` ;
- clés étrangères `fk_fav_user` et `fk_fav_phone` avec `ON DELETE CASCADE`.

**API (authentifiée, `req.user.id`) :**
- `GET /api/favorites` renvoie la liste des téléphones favoris (même forme que `/api/phones`), du plus récent au plus ancien ;
- `POST /api/favorites/:phoneId` ajoute le téléphone avec `INSERT IGNORE`, donc l'appel est idempotent. Il répond 201 ; si le téléphone n'existe pas, il répond 404 « Téléphone introuvable » ;
- `DELETE /api/favorites/:phoneId` répond 204, même si le favori n'existait pas.

Fichiers : `models/favoriteModel.js`, `controllers/favoriteController.js`, `routes/favoriteRoutes.js`.

**Front :**
- un `FavoritesContext` charge les ids une fois après la connexion et les vide à la déconnexion ;
- un bouton cœur (♡/♥) sur `PhoneCard` et sur `PhoneDetail` ;
- la page protégée **`/favorites`** affiche une grille de `PhoneCard`, avec un message si la liste est vide ;
- la NavBar reçoit un lien « Mes favoris ».

### 5.6 Migrations de la base

- `db/init.sql` devient le dossier `db/init/` :
  - `001_schema_seed.sql` contient le contenu actuel sans changement ;
  - `002_favorites.sql` crée `favorites`.
- `docker-compose.yml` monte `./db/init:/docker-entrypoint-initdb.d:ro`. MySQL exécute les fichiers par ordre alphabétique.
- Une base existante n'est pas migrée automatiquement. Le README documente donc deux options : `docker compose down -v` (repart des données d'exemple), ou exécuter `002_favorites.sql` à la main.
- `jenkins/Jenkinsfile.release` copie `db\init\*` au lieu de `db\init.sql`.

### 5.7 Validation maison

**`middleware/validate.js`** exporte `validate({ body, query, params })`. Chaque schéma associe un champ à une règle :

| Option | Effet |
|---|---|
| `type` | `string`, `int`, `number`, `boolean`, `enum`, `intList` (« 3,7,12 »), `object` (schéma imbriqué) |
| `required` | champ obligatoire (absent, `''` ou `null` = manquant) |
| `min`, `max` | bornes numériques, ou nombre d'éléments pour `intList` |
| `minLength`, `maxLength` | pour `string` ; le texte est `trim` d'abord |
| `values` | valeurs permises pour `enum` |
| `label` | nom affiché dans le message |

Deux options de plus :
- `pattern` + `patternMessage` : une expression régulière et son message. Elles servent au format du nom d'utilisateur `/^[a-zA-Z0-9_.-]{3,30}$/`, qui garde son message actuel.
- `trim` (vrai par défaut) : on le met à `false` pour les **mots de passe**, qui ne sont jamais modifiés. Ainsi la connexion des comptes existants ne change pas.

**Comportement :**
- les valeurs sont converties (`"12"` devient 12, `"true"` devient `true`) et placées dans **`req.valid.body / query / params`** ;
- `req.body` et `req.query` ne sont jamais modifiés ;
- au premier champ invalide, la réponse est `400 { message: "Le champ « Budget » doit être un nombre ≥ 1", field: "budget" }` ;
- les champs absents du schéma sont ignorés. C'est une liste blanche, qui complète `FIELDS` côté modèle.

**Appliqué à toutes les routes qui reçoivent des données** :
- auth `register` / `login` ;
- phones (`list` avec query, `getOne`, `create`, `update`, `remove`) ;
- `recommendations` ;
- `favorites`.

**Ce que ça remplace :**
- `validatePhone` et `parseId` sont remplacés par des schémas ;
- `validatePreferences` est remplacé par un schéma, plus une petite fonction `normalizePreferences` dans `criteria.js` qui garde les règles métier : poids absent = 3, et tous les poids à 0 deviennent tous 1.
- Les tests existants sont adaptés si besoin, sans perdre de cas couvert.

**`errorHandler`** distingue désormais les clés étrangères par le nom de la contrainte :
- `fk_phone_brand` renvoie 400 « Marque inconnue » ;
- `fk_fav_phone` renvoie 404 « Téléphone introuvable » ;
- les autres renvoient 400 « Référence inconnue ».

### 5.8 Expiration de session

- `api.js` : si une requête **envoyée avec un jeton** reçoit 401, on efface le stockage et on émet `window.dispatchEvent(new Event('phonewise:session-expired'))`. Un 401 sur `/auth/login` (mauvais mot de passe), envoyé sans jeton, ne déclenche rien.
- `AuthContext` écoute cet événement et programme aussi un `setTimeout` à la date `exp` du jeton. Dans les deux cas, il appelle `logout` et redirige vers `/` avec `state: { message: 'Votre session a expiré, veuillez vous reconnecter.' }`.
- `Login` affiche ce message dans une alerte.

### 5.9 Page Recommandation

- Un sélecteur de méthode est ajouté : **SAW**, **ELECTRE** ou **Comparer les deux**.
- Les « options avancées » (seuils c et d) ne sont visibles qu'avec ELECTRE ou la comparaison.
- **SAW** : l'affichage actuel.
- **ELECTRE** : rang, solde net, badge « Meilleur choix » si aucun modèle ne le surclasse, raisons.
- **Comparer les deux** : deux colonnes (SAW | ELECTRE). Les téléphones communs aux deux sont marqués d'un badge « Dans les deux classements », avec une phrase de synthèse : « X téléphones sur 5 sont communs ».
- Chaque résultat peut être ajouté aux favoris et au comparateur, grâce à `PhoneCard` ou aux mêmes boutons.

### 5.10 Tests (Jest, base simulée)

- `electre.test.js` :
  - un exemple de 3 ou 4 téléphones **calculé à la main**, dont le calcul est reporté en commentaire et servira au rapport ;
  - un cas de dominance stricte ;
  - un cas où tout est égal ;
  - un cas avec 0 ou 1 candidat ;
  - l'effet des seuils ;
  - les poids à 0 ignorés.
- `validate.test.js` : chaque type et chaque option, plus le format du message 400.
- `api.test.js` :
  - `method` SAW / ELECTRE / BOTH / invalide ;
  - `ids` valides / invalides / plus de 3 ;
  - les favoris : 401 sans jeton, ajout, ajout en double, 404 si le téléphone est inconnu, suppression, liste.
- Les 20 tests existants restent verts. Pour SAW, les mêmes entrées doivent donner les mêmes sorties.
- **Règle de modification des tests existants** :
  - on peut changer les `require` (`recommendationService` devient `sawService` + `criteria`) et le helper `prefs()`, qui appellera `normalizePreferences` ;
  - les **assertions sur les résultats SAW** (classement, scores, raisons) restent **inchangées**, car elles servent de référence de non-régression ;
  - les 3 tests de `validatePreferences` deviennent des tests HTTP sur `POST /api/recommendations` qui couvrent les mêmes cas (poids hors bornes, budget négatif, système invalide). Ils vérifient le statut 400 et le champ `field`. Le texte exact du message peut changer.

### 5.11 Livraison

Chaque fonctionnalité est développée dans sa branche, puis fusionnée dans `dev` par Pull Request une fois les tests verts.

1. Branches, dans cet ordre :
   - `feature/validation` (5.7, plus le déplacement vers `criteria.js`) ;
   - `feature/electre` (5.1 à 5.3, 5.9) ;
   - `feature/compare` (5.4) ;
   - `feature/favorites` (5.5, 5.6) ;
   - `feature/session` (5.8).
   Chacune est fusionnée par PR dans `dev`.
2. Ensuite :
   - version `1.2.0` dans les deux `package.json` ;
   - section `[1.2.0]` du CHANGELOG ;
   - tableau API du README ;
   - PR `dev` → `main`, puis tag `v1.2.0`.

## 6. Laissé à l'implémentation

- La mise en page exacte (classes Bootstrap, icônes) et les textes secondaires.
- Le découpage interne des composants React, par exemple un composant `CompareBar` ou `FavoriteButton`.
- L'ordre des lignes dans le tableau du comparateur.
- Les noms des fonctions internes, tant que la structure MVC et les fichiers listés sont respectés.

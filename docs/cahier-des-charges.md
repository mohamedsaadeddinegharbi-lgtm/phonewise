# Cahier des charges : PhoneWise v1.2

> Projet de Développement Web avancé, ISG Sousse, 3e année LIG (Business Intelligence), 2026-2027.
> Version du document : brouillon 1 (28/11/2026), **à valider**.
> Les fonctionnalités marquées *(proposition)* sont des propositions : elles restent à confirmer ou à retirer.

---

## 1. Contexte

Le marché tunisien propose des centaines de smartphones, de 400 à plus de 6 000 DT. Les fiches techniques (Go, mAh, MP, Hz) sont difficiles à comparer pour un acheteur non spécialiste.
**PhoneWise** est une application web qui aide l'utilisateur à choisir un téléphone adapté à son budget et à ses priorités. Elle lui explique aussi pourquoi chaque modèle lui est proposé.

Le projet sert aussi de support au module DevOps (pipelines Jenkins, Docker) : le dépôt et l'architecture sont communs aux deux modules.

## 2. Existant (v1.1, fonctionnel et testé)

| Domaine | Ce qui existe |
|---|---|
| Authentification | Inscription et connexion, mots de passe hachés (bcrypt), jeton JWT valable 2 h, rôles `user` et `admin`, routes protégées côté client et côté serveur |
| Catalogue | 33 téléphones de 10 marques, recherche texte, filtres (marque, système, budget), page de détail |
| Recommandation | Méthode SAW : contraintes (budget, système, 5G), normalisation min-max, somme pondérée (poids de 0 à 5 sur 6 critères), top 5 avec score sur 100 et raisons |
| Administration | Ajout, modification et suppression de téléphones (rôle admin) |
| Technique | Express MVC (config / models / controllers / routes / services / middleware), MySQL 8 avec requêtes paramétrées, React + Vite + React Router 6 (`createBrowserRouter`) + Bootstrap, AuthContext, 20 tests Jest, Docker Compose |

Le schéma de la base comporte 3 tables : `users`, `brands` et `phones`.

## 3. Objectifs de la v1.2

1. **Approfondir l'aide à la décision** : ajouter une seconde méthode multicritère, ELECTRE, issue du cours de théorie de la décision. L'utilisateur peut la comparer à SAW.
2. **Accompagner l'utilisateur après la recommandation** : il peut comparer des modèles, garder ses favoris et retrouver ses recherches passées.
3. **Consolider la base** : validation, gestion des erreurs, structure de code et tests. Le but est que les versions suivantes s'ajoutent sans tout réécrire.

**Hors périmètre :** apprentissage automatique (prédiction de prix, clustering), paiement ou vente en ligne, application mobile, récupération automatique des prix sur des sites marchands.

## 4. Acteurs

| Acteur | Description |
|---|---|
| Visiteur | Non connecté : accède seulement aux pages de connexion et d'inscription |
| Utilisateur | Connecté : catalogue, recommandation, comparaison, favoris, historique, profil |
| Administrateur | Utilisateur avec le rôle `admin` : gère en plus le catalogue, les marques et consulte les statistiques |

## 5. Besoins fonctionnels

Priorités (méthode MoSCoW) : **M** = indispensable, **S** = important, **C** = souhaitable.

### 5.1 Recommandation multicritère avec ELECTRE (M)
- L'utilisateur choisit la méthode : **SAW** (existante) ou **ELECTRE**.
- ELECTRE classe les téléphones par **surclassement**. Pour chaque paire de modèles (a, b), on calcule :
  - un indice de **concordance** : la part du poids des critères où a est au moins aussi bon que b ;
  - un indice de **discordance** : l'écart le plus fort sur un critère où b est meilleur que a.
  - a surclasse b si la concordance est au-dessus d'un seuil c et que la discordance reste sous un seuil d.
- Les contraintes (budget, système, 5G) et les poids sont les mêmes que pour SAW.
- Résultat : un classement des téléphones retenus, avec le nombre de modèles que chacun surclasse. Une explication dit, pour chaque téléphone, quels modèles il surclasse et sur quels critères.
- **Comparaison des méthodes** : on affiche le top 5 SAW et le top 5 ELECTRE côte à côte, en signalant les téléphones communs aux deux.
- La variante exacte (ELECTRE I ou ELECTRE III / avec seuils) et les valeurs par défaut des seuils restent à fixer (voir §9).

### 5.2 Comparateur (M) *(proposition)*
- L'utilisateur sélectionne 2 ou 3 téléphones, depuis le catalogue ou les résultats.
- On les affiche côte à côte, caractéristique par caractéristique.
- Pour chaque ligne, la meilleure valeur est mise en évidence (pour le prix, la meilleure valeur est la plus basse).
- La comparaison est accessible par une URL partageable, par exemple `/compare?ids=3,7,12`.

### 5.3 Favoris (S) *(proposition)*
- On peut ajouter ou retirer un téléphone de ses favoris depuis le catalogue, la page de détail ou les résultats.
- La page « Mes favoris » affiche la liste.
- Les favoris sont liés au compte et conservés en base.

### 5.4 Historique des recommandations (S) *(proposition)*
- Chaque recommandation demandée est enregistrée avec les préférences, la méthode et les téléphones obtenus.
- La page « Historique » liste les recherches. On peut en rouvrir une, ce qui relance le calcul avec les mêmes préférences, ou la supprimer.

### 5.5 Catalogue amélioré (S) *(proposition)*
- Tri par prix, année, batterie et appareil photo.
- Pagination, par exemple 12 téléphones par page.
- Catalogue enrichi à environ 50 modèles, avec une image par téléphone.

### 5.6 Profil utilisateur (C) *(proposition)*
- Consulter son compte (nom, rôle, date d'inscription).
- Changer son mot de passe, ce qui exige l'ancien.

### 5.7 Administration étendue (C) *(proposition)*
- CRUD des marques. On refuse de supprimer une marque qui a encore des téléphones.
- **Tableau de bord** avec le nombre de téléphones, d'utilisateurs et de recommandations, les téléphones les plus recommandés et les plus mis en favoris, et la répartition par marque et par système.

## 6. Besoins non fonctionnels

| Exigence | Critère vérifiable |
|---|---|
| Sécurité | Mots de passe bcrypt, JWT sur toutes les routes privées, contrôle du rôle côté serveur, requêtes SQL paramétrées, secrets dans les variables d'environnement (`.env`, jamais commités) |
| Validation | Toute entrée est validée côté serveur. Une entrée invalide reçoit une réponse 400 avec un message clair. Le formulaire côté client affiche ce message. |
| Session | Quand le jeton expire, l'utilisateur est déconnecté proprement et renvoyé vers la connexion, au lieu de voir des erreurs 401 en boucle. |
| Ergonomie | Interface Bootstrap responsive (mobile et ordinateur), en français, avec des messages de chargement et d'erreur sur chaque page |
| Maintenabilité | Architecture MVC respectée : une nouvelle méthode de décision s'ajoute comme un nouveau fichier dans `services/` sans toucher aux contrôleurs existants. Le code est commenté pour la soutenance. |
| Qualité | Tests Jest pour chaque moteur (SAW, ELECTRE) et pour chaque nouvelle route. Tous les tests passent avant chaque fusion. |
| Déploiement | L'application démarre entièrement avec `docker compose up`, et la configuration passe par des variables d'environnement. |

## 7. Données

Nouvelles tables prévues (selon les fonctionnalités retenues) :

| Table | Rôle | Colonnes principales |
|---|---|---|
| `favorites` | Favoris d'un utilisateur | `user_id`, `phone_id`, `created_at` (clé primaire composée) |
| `recommendations` | Historique | `id`, `user_id`, `method` (SAW/ELECTRE), `preferences` (JSON), `results` (JSON : ids et scores), `created_at` |

Les tables existantes `users`, `brands` et `phones` sont conservées. Les ajouts de colonnes passent par des scripts SQL numérotés, ce qui évite de recréer la base à chaque version.

## 8. Contraintes

- **Stack imposée par le cours (TP7)** : React + Vite + React Router 6, Express MVC, MySQL avec `mysql2`, bcrypt. Le syllabus exige en plus JWT et le déploiement (AA4).
- Projet réalisé par l'étudiant, qui doit pouvoir expliquer chaque partie à la soutenance.
- **Échéances :**
  - rapport Web à déposer sur Classroom le **29/11/2026 à 12h00** ;
  - rapport DevOps le **30/11/2026** ;
  - soutenance Web à une date annoncée plus tard.
- Le rapport demande : le nom du projet et de l'auteur, la répartition du travail, une présentation détaillée de chaque fonctionnalité et des captures d'écran.

## 9. Points à décider

1. ~~Périmètre~~ **Décidé (28/11)** : la v1.2 comprend ELECTRE I et la comparaison SAW / ELECTRE (5.1), le comparateur (5.2), les favoris (5.3) et les exigences de validation et de session (§6). L'historique (5.4), le catalogue amélioré (5.5), le profil (5.6) et l'administration étendue (5.7) passent en **v1.3**.
2. **Ce qui doit apparaître dans le rapport de demain** : la v1.2 complète, une partie seulement, ou la v1.1 avec la v1.2 présentée comme « en cours » ?
3. **Variante d'ELECTRE** : ELECTRE I, qui donne un noyau de meilleurs choix et est simple à expliquer, ou ELECTRE III, avec seuils et un classement plus fin mais plus long à présenter ?
4. Travail seul ou en groupe : cela change la section « répartition du travail » du rapport.

## 10. Livrables et critères d'acceptation

- Code sur GitHub, avec chaque fonctionnalité dans une branche `feature/*` fusionnée par Pull Request dans `dev`.
- Tous les tests passent, `docker compose up` démarre l'application, et le pipeline Jenkins `dev` est vert.
- Chaque fonctionnalité retenue est démontrable de bout en bout dans l'interface, avec des captures pour le rapport.
- README et CHANGELOG mis à jour (section `[1.2.0]`), tag `v1.2.0`.

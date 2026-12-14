# SinistreFlow

Application web de déclaration et de gestion de sinistres pour une mutuelle d'assurance.

- **Espace sociétaire** : l'assuré déclare un sinistre en ligne, en trois étapes, puis suit son dossier jusqu'à l'indemnisation.
- **Espace gestionnaire** : le gestionnaire instruit les dossiers, les fait avancer dans un workflow contrôlé et suit l'activité sur un tableau de bord.

Projet personnel réalisé en une journée pour démontrer une API Spring Boot propre, une prise en main de React et une compréhension du métier de l'assurance (contrat, garanties, franchise, plafond, workflow, traçabilité).

![Tableau de bord gestionnaire](docs/screenshots/04-tableau-de-bord.jpg)

## Captures d'écran

| Espace sociétaire | Espace gestionnaire |
|---|---|
| ![Mes sinistres](docs/screenshots/01-mes-sinistres.jpg) | ![Liste des dossiers](docs/screenshots/05-liste-dossiers.jpg) |
| ![Suivi d'un sinistre](docs/screenshots/02-suivi-sinistre.jpg) | ![Instruction d'un dossier](docs/screenshots/06-detail-dossier.jpg) |
| ![Déclaration en trois étapes](docs/screenshots/03-declaration.jpg) | ![Notification après une action](docs/screenshots/07-transition-toast.jpg) |

## Lancement

Prérequis : **Java 21** et **Node.js 20.19 ou plus récent**. Aucune base de données ni Docker à installer : l'API utilise H2 en mémoire et charge ses données de démonstration au démarrage.

```bash
cd backend && ./mvnw spring-boot:run       # API : http://localhost:8080
```

```bash
cd frontend && npm install && npm run dev  # Interface : http://localhost:5173
```

| Adresse | Contenu |
|---|---|
| http://localhost:5173 | L'application |
| http://localhost:8080/swagger-ui.html | Documentation et test de l'API (Swagger UI) |
| http://localhost:8080/h2-console | Console de la base (URL JDBC `jdbc:h2:mem:sinistreflow`, utilisateur `sa`, sans mot de passe) |

Il n'y a pas de connexion : le sélecteur « Espace » de l'en-tête bascule entre **Sociétaire (Marie Durand)** et **Gestionnaire**.

### Parcours de démonstration (5 minutes)

1. **Sociétaire** : « Déclarer un sinistre », choisir le contrat automobile, saisir une date antérieure à 2024. L'API refuse avec un message clair (règle « hors période », erreur 422).
2. Corriger la date avec une date d'il y a 8 jours, puis confirmer. La référence du dossier s'affiche, avec la mention « déclaration tardive ».
3. **Gestionnaire** : le tableau de bord, puis « Dossiers ». Rechercher « durand » et ouvrir le nouveau dossier.
4. Le faire avancer : « Prendre en charge », « Accepter », « Indemniser » (le montant est calculé : estimation moins franchise, dans la limite du plafond), puis « Clore ». Seules les actions autorisées par le workflow sont proposées.
5. **Sociétaire** : ouvrir le dossier. La frise de progression, le montant indemnisé et l'historique complet sont visibles.

## Ce que fait l'application

### Règles métier (simplifiées)

Ces règles sont **volontairement simplifiées** pour la démonstration. Elles ne prétendent pas reproduire des obligations légales ou contractuelles exactes.

| Règle | Comportement |
|---|---|
| Contrat actif | Déclaration refusée sur un contrat résilié (422 `CONTRAT_INACTIF`) |
| Période du contrat | Date de survenance entre le début et la fin du contrat, jamais dans le futur (422 `HORS_PERIODE`) |
| Garantie couverte | Le type de sinistre doit figurer dans les garanties du contrat (422 `GARANTIE_NON_COUVERTE`) |
| Déclaration tardive | Au-delà de 5 jours calendaires (2 pour un vol), la déclaration est acceptée mais signalée au gestionnaire. Délais paramétrables |
| Indemnisation | `min(max(montant estimé - franchise, 0), plafond)`, calculée par le backend en `BigDecimal` |
| Refus | Un motif est obligatoire (422 `MOTIF_REFUS_OBLIGATOIRE`) |

### Workflow des statuts

```mermaid
stateDiagram-v2
    [*] --> DECLARE
    DECLARE --> EN_INSTRUCTION
    EN_INSTRUCTION --> EXPERTISE
    EN_INSTRUCTION --> ACCEPTE
    EN_INSTRUCTION --> REFUSE
    EXPERTISE --> ACCEPTE
    EXPERTISE --> REFUSE
    ACCEPTE --> INDEMNISE
    INDEMNISE --> CLOS
    REFUSE --> CLOS
    CLOS --> [*]
```

Toute autre transition est refusée (409 `TRANSITION_INTERDITE`). Chaque changement de statut crée une ligne d'historique : qui, quand, ancien et nouveau statut, commentaire.

### API REST

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/contrats?titulaire=` | Contrats d'un sociétaire |
| GET | `/api/contrats/{id}` | Détail d'un contrat et de ses garanties |
| POST | `/api/sinistres` | Déclarer un sinistre |
| GET | `/api/sinistres?statut=&type=&tardive=&titulaire=&recherche=&page=&size=&sort=` | Liste filtrable et paginée |
| GET | `/api/sinistres/{id}` | Détail avec contrat et historique |
| POST | `/api/sinistres/{id}/transitions` | Changer de statut `{ "statut": "...", "commentaire": "..." }` |
| GET | `/api/sinistres/{id}/transitions-possibles` | Statuts accessibles depuis le statut actuel |
| GET | `/api/dashboard` | Indicateurs du tableau de bord |

Toutes les erreurs ont le même format : `{ status, code, message, timestamp, path }`.

## Choix techniques

| | |
|---|---|
| **Backend** | Java 21, Spring Boot 3.5, Spring Data JPA, Bean Validation, H2, springdoc-openapi |
| **Frontend** | React 18, TypeScript strict, Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS, Recharts |
| **Tests** | JUnit 5, Mockito, MockMvc ; Vitest, React Testing Library |

Les principaux choix, en bref :

- **Les controllers ne renvoient que des DTO** (records Java), jamais d'entités JPA. `open-in-view` est désactivé : tout accès aux données se fait dans un service transactionnel.
- **Le workflow est défini à un seul endroit** (`SinistreWorkflow`, une table des transitions). Le frontend affiche ses boutons d'action à partir de `/transitions-possibles` : il ne peut pas proposer une action que le backend refuserait.
- **Les montants sont en `BigDecimal`**, jamais en `double`.
- **Les erreurs métier sont typées** (404, 409, 422 avec un code stable), et converties en un seul endroit (`@RestControllerAdvice`).
- **La traçabilité est garantie par l'entité** : il est impossible de changer le statut d'un sinistre sans créer de ligne d'historique.
- **Côté React** : l'état serveur est géré par TanStack Query (cache, invalidation, préchargement au survol). Les filtres vivent dans l'URL. Le tableau de bord est chargé à la demande (`React.lazy`). Une error boundary protège les écrans, et les notifications reposent sur un Context et un portail.

Chaque décision est détaillée dans [`docs/DECISIONS.md`](docs/DECISIONS.md) : contexte, décision, alternatives écartées, justification.

## Tests

```bash
cd backend && ./mvnw test   # 65 tests
```

```bash
cd frontend && npm test     # 23 tests
```

- **Backend** :
  - tests unitaires des règles (workflow, déclaration, indemnisation, délai tardif, indicateurs) ;
  - tests `@WebMvcTest` des controllers (201, 400, 404, 409, 422, CORS) ;
  - tests d'intégration sur la vraie base : parcours complet d'un dossier, indicateurs sur les données de démonstration.
- **Frontend** :
  - couleurs des badges de statut ;
  - formulaire de déclaration : champs obligatoires, garanties proposées, affichage d'une erreur 422 ;
  - frise de progression, lecture des filtres d'URL, debounce de la recherche.

## Structure

```
backend/src/main/java/com/kayouba/sinistreflow/
  contrat/     entité, repository, service, controller, dto
  sinistre/    entités, workflow, déclaration, indemnisation, service, controller, dto
  dashboard/   indicateurs
  common/      exceptions, gestion d'erreurs, CORS, horloge, données de démonstration
frontend/src/
  api/         client HTTP typé, une fonction par endpoint
  hooks/       hooks TanStack Query
  components/  composants partagés (badge, frise, sections, squelettes...)
  pages/       écrans sociétaire et gestionnaire
  notifications/  notifications (Context + portail)
docs/          DECISIONS.md (décisions techniques), captures d'écran
```

## Limites et évolutions

| Limite actuelle | Évolution prévue |
|---|---|
| Pas d'authentification : sélecteur de rôle, et un sociétaire pourrait ouvrir n'importe quel dossier par son URL | Spring Security avec OpenID Connect (SSO d'entreprise), contrôle d'accès au dossier côté backend |
| H2 en mémoire, schéma généré par Hibernate | PostgreSQL et Flyway, `ddl-auto=validate` |
| Pas de pièces jointes | Photos, constat amiable, devis (stockage objet) |
| Pas de notification au sociétaire | E-mail ou SMS à chaque changement de statut |
| Deux transitions simultanées ne sont pas détectées | Verrouillage optimiste (`@Version` JPA) |
| Indemnisation calculée sur l'estimation du sociétaire | Montant retenu par l'expert, garanties avec leur propre franchise et plafond |
| Délais de déclaration en jours calendaires | Jours ouvrés, cas particuliers (catastrophe naturelle) |
| Pas de déploiement | Docker, intégration continue (tests et build à chaque push) |
| Types TypeScript écrits à la main | Génération depuis le contrat OpenAPI |

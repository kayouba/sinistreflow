# Décisions techniques

Chaque décision structurante du projet : contexte, décision, alternatives écartées, justification.

---

## D1. Spring Boot 3.5 plutôt que 4.x

- **Contexte** : Spring Initializr ne propose plus que Spring Boot 4.x. Le cadrage du projet impose Spring Boot 3.x.
- **Décision** : Spring Boot 3.5.16 (dernière 3.x publiée), avec Java 21. Le `pom.xml` est écrit à la main, le wrapper Maven (`mvnw`) est repris d'un projet généré par Initializr.
- **Alternatives écartées** : Spring Boot 4.x (plus récent, mais pas la version demandée et moins répandue dans les SI existants).
- **Justification** : les SI d'assureurs migrent avec prudence ; la 3.x est la version la plus probable en mission. À noter en entretien : le support open source de la 3.5 se termine, une montée en 4.x serait la prochaine étape (passage à Jakarta EE 11, Jackson 3).

## D2. Pas d'authentification, sélecteur de rôle

- **Contexte** : le MVP doit tenir en une journée.
- **Décision** : pas de login. Un sélecteur dans l'en-tête bascule entre « Sociétaire (Marie Durand) » et « Gestionnaire ».
- **Alternatives écartées** : Spring Security avec formulaire, JWT.
- **Justification** : l'authentification n'apporte rien à la démonstration du métier. Évolution prévue : Spring Security avec JWT, ou SSO d'entreprise (OpenID Connect) qui est le cas le plus courant chez un assureur.

## D3. Organisation du backend par fonctionnalité, classes à plat

- **Contexte** : Le cadrage du projet demande des packages `contrat/`, `sinistre/`, `dashboard/`, `common/`.
- **Décision** : un package par fonctionnalité, et dans chacun les classes à plat (entité, repository, service, controller). Les DTO sont regroupés dans un sous-package `dto` (`contrat/dto`, `sinistre/dto`) : ce sont les seules classes visibles de l'extérieur, les isoler rend le contrat de l'API facile à repérer.
- **Alternatives écartées** : découpage par couche (`controller/`, `service/`, `repository/` à la racine) ; architecture hexagonale.
- **Justification** : tout ce qui concerne un sinistre est au même endroit, ce qui se lit et se présente facilement. Avec moins de 15 classes par package, des sous-packages par couche ajouteraient de la navigation sans clarté.

## D4. Entités JPA sans Lombok, avec constructeurs métier

- **Contexte** : les entités ont beaucoup de champs ; Lombok réduirait le code.
- **Décision** : getters écrits à la main, pas de setters sauf besoin réel (`setMontantIndemnise`). Un constructeur `protected` sans argument pour JPA, un constructeur public qui crée un objet valide.
- **Alternatives écartées** : Lombok (`@Getter`, `@Setter`, `@Builder`) ; records Java (incompatibles avec les entités JPA, qui doivent être mutables et avoir un constructeur sans argument).
- **Justification** : aucune dépendance ajoutée sans nécessité, et tout le code est visible et explicable. Sans setters, on ne peut pas modifier un statut sans passer par `changerStatut`, qui trace l'historique.

## D5. Énumérations stockées en texte

- **Décision** : `@Enumerated(EnumType.STRING)` sur tous les enums.
- **Alternatives écartées** : `EnumType.ORDINAL` (valeur par défaut de JPA).
- **Justification** : avec ORDINAL, la base stocke la position (0, 1, 2...). Ajouter ou réordonner une valeur de l'enum corromprait silencieusement les données existantes. En texte, la base est aussi lisible directement.

## D6. Garanties du contrat en `@ElementCollection`

- **Contexte** : un contrat couvre une liste de types de sinistres.
- **Décision** : `Set<TypeSinistre>` stocké dans une table `contrat_garantie (contrat_id, type_sinistre)`, chargé avec le contrat (EAGER).
- **Alternatives écartées** : une entité `Garantie` à part entière ; une colonne texte avec des valeurs séparées par des virgules.
- **Justification** : une garantie n'a pas d'identité propre dans ce MVP, c'est juste une valeur. Une vraie entité deviendrait utile si chaque garantie avait sa propre franchise et son propre plafond, ce qui est le cas en réalité (évolution possible).

## D7. Historique porté par le sinistre, créé à chaque changement de statut

- **Décision** : `Sinistre` possède une liste `historique` (`@OneToMany`, cascade ALL). Le constructeur crée la première ligne (aucun statut vers DECLARE, auteur = titulaire du contrat) et `changerStatut` ajoute une ligne à chaque transition. `HistoriqueStatut` n'a aucun setter.
- **Alternatives écartées** : enregistrer l'historique séparément dans le service via son propre repository ; audit automatique avec Hibernate Envers.
- **Justification** : impossible de changer le statut sans laisser de trace, c'est garanti par l'entité elle-même. Envers serait pertinent pour un audit complet de toutes les colonnes, mais c'est plus que nécessaire ici. La vérification de la transition (est-elle autorisée ?) reste dans le service, via `SinistreWorkflow`.

## D8. Référence du sinistre construite à partir de l'identifiant

- **Décision** : `SIN-{année de déclaration}-{id sur 6 chiffres}`, attribuée juste après le premier enregistrement (`attribuerReference()`), et mise à jour automatiquement à la fin de la transaction.
- **Alternatives écartées** : compteur `count() + 1` (doublons possibles si deux déclarations arrivent en même temps) ; séquence SQL dédiée (syntaxe différente entre H2 et PostgreSQL).
- **Justification** : l'identifiant est déjà unique et généré par la base, donc la référence l'est aussi, sans code de synchronisation. Limite : la numérotation ne repart pas à 1 chaque année.

## D9. Montants en `BigDecimal`, colonnes `DECIMAL(12,2)`

- **Décision** : tous les montants (franchise, plafond, estimé, indemnisé) sont des `BigDecimal`.
- **Alternatives écartées** : `double`.
- **Justification** : un `double` ne représente pas exactement les décimales (`0.1 + 0.2` vaut `0.30000000000000004`). Pour de l'argent, une erreur d'arrondi est inacceptable. Dans les tests, on compare avec `isEqualByComparingTo` car `1550.00` et `1550` sont deux `BigDecimal` différents pour `equals`.

## D10. Données de démonstration chargées par un `CommandLineRunner` Java

- **Contexte** : il faut 4 contrats et 18 sinistres avec des historiques cohérents, des déclarations tardives et des montants indemnisés justes.
- **Décision** : classe `DonneesDemonstration` (un `CommandLineRunner`) qui crée les contrats puis chaque sinistre via un parcours de statuts. Les dates sont relatives à aujourd'hui. Le caractère tardif et le montant indemnisé sont calculés par les vraies règles de l'application (`RegleDeclarationTardive`, `IndemnisationService`).
- **Alternatives écartées** : `data.sql`, qui demanderait d'écrire environ 80 lignes d'historique à la main, avec des dates et des montants calculés manuellement (risque d'incohérence), et des dates figées qui vieilliraient mal.
- **Justification** : les données ne peuvent pas contredire les règles métier. Un garde-fou empêche de générer un historique daté dans le futur. Un test (`DonneesDemonstrationTest`) vérifie la cohérence : chaque historique s'enchaîne, se termine sur le statut actuel, tous les statuts sont représentés.

## D11. Délais de déclaration paramétrables, en jours calendaires

- **Décision** : `sinistreflow.declaration.delai-jours=5` et `delai-jours-vol=2` dans `application.properties`, lus par `RegleDeclarationTardive`. Une déclaration est tardive si elle intervient strictement plus de N jours après la survenance.
- **Justification** : la spécification demande un délai paramétrable. Règle volontairement simplifiée : en pratique, les délais contractuels s'expriment souvent en jours ouvrés et d'autres cas existent (catastrophe naturelle, par exemple). Le README le précise.

## D12. `spring.jpa.open-in-view=false`

- **Décision** : désactivation de l'« open session in view », activé par défaut dans Spring Boot.
- **Justification** : par défaut, la session JPA reste ouverte jusqu'à la fin de la requête HTTP, ce qui permet des requêtes SQL cachées au moment de la sérialisation JSON. En le désactivant, tout accès aux données se fait dans un service transactionnel, et les controllers ne manipulent que des DTO déjà remplis.

## D13. H2 en mémoire, schéma généré par Hibernate

- **Décision** : `jdbc:h2:mem:sinistreflow`, `ddl-auto=create-drop`, console H2 sur `/h2-console`.
- **Alternatives écartées** : PostgreSQL (nécessite une installation ou Docker, exclus du MVP) ; Flyway pour versionner le schéma.
- **Justification** : le projet démarre sans aucune configuration. Évolution prévue : PostgreSQL avec Flyway, et `ddl-auto=validate` pour que Hibernate vérifie le schéma sans le modifier.

## D14. Exceptions métier typées et handler global unique

- **Décision** : une classe abstraite `MetierException` porte un `code` stable et un message lisible. Trois sous-classes, une par statut HTTP : `RessourceIntrouvableException` (404), `TransitionInterditeException` (409), `RegleMetierException` (422). Un `@RestControllerAdvice` (`GlobalExceptionHandler`) les convertit toutes au format `ErreurResponse { status, code, message, timestamp, path }`. Il gère aussi les erreurs de Spring : 400 pour la validation, un JSON illisible, un paramètre mal typé ou un tri inconnu, 404 pour une URL inconnue, et 500 générique sans détail technique, avec trace dans les logs.
- **Alternatives écartées** : `ResponseStatusException` levée dans les services (le service dépendrait de HTTP) ; `ProblemDetail` (RFC 9457, intégré à Spring 6).
- **Justification** : les services ne connaissent pas HTTP, ils expriment une situation métier. Le code (`CONTRAT_INACTIF`...) permet au frontend de réagir sans analyser le texte du message. `ProblemDetail` serait le standard à adopter ensuite : le format demandé par la spécification en est très proche.

## D15. 422 pour une règle métier, 400 pour des données mal formées

- **Décision** : Bean Validation sur les DTO contrôle la forme (champ manquant, montant négatif, plus de 2 décimales) et renvoie 400. Les services contrôlent le fond (contrat actif, période, garantie, motif de refus) et renvoient 422. La date de survenance dans le futur est traitée en 422 `HORS_PERIODE`, comme le prévoit la règle 2 de la spécification.
- **Justification** : 400 signifie « requête incorrecte en soi », 422 signifie « requête correcte mais refusée par une règle de gestion ». Les messages de validation sont écrits en français dans les annotations, pour être affichés directement.

## D16. Workflow dans une table de transitions

- **Décision** : `SinistreWorkflow` contient une `Map<StatutSinistre, EnumSet<StatutSinistre>>` : pour chaque statut, les statuts accessibles. Deux méthodes : `transitionsPossibles` (utilisée par l'endpoint du même nom, donc par les boutons d'action de l'interface) et `verifierTransition` (lève une 409).
- **Alternatives écartées** : des `if` ou un `switch` répartis dans le service ; une méthode abstraite par valeur d'enum (pattern State) ; Spring State Machine.
- **Justification** : le cycle de vie se lit d'un coup d'œil, au même endroit, et l'interface ne peut pas proposer une action que le backend refuserait. Un test vérifie les 49 paires (statut actuel, statut visé). Spring State Machine serait disproportionné pour 7 statuts.
- **Ordre des contrôles d'une transition** : d'abord le workflow (409), puis les règles propres au statut visé (motif de refus obligatoire : 422). Les données de démonstration passent elles aussi par `verifierTransition`.

## D17. Horloge injectée (`Clock`)

- **Décision** : un bean `Clock` (`HorlogeConfig`) est injecté partout où l'on a besoin de la date du jour : déclaration, transitions, seed, réponses d'erreur.
- **Alternatives écartées** : appeler `LocalDate.now()` directement.
- **Justification** : les règles dépendent de « aujourd'hui » (date future, déclaration tardive). Avec une horloge fixe en test, les tests ne dépendent pas du jour où ils sont exécutés.

## D18. DTO en records, conversion par une méthode statique `depuis(...)`

- **Décision** : chaque DTO est un `record` avec une méthode `depuis(entité)`. Les conversions sont faites dans les services, à l'intérieur de la transaction.
- **Alternatives écartées** : MapStruct (dépendance et génération de code pour une dizaine de champs) ; renvoyer les entités (fuite du modèle de base, risque de boucle JSON entre `Sinistre` et `HistoriqueStatut`, chargement paresseux hors transaction).
- **Justification** : le code de conversion est visible et trivial. Comme `open-in-view` est désactivé (D12), la conversion doit se faire dans le service, là où la session JPA est ouverte.

## D19. Pagination : `Pageable` en entrée, `PageResponse` en sortie

- **Décision** : le controller reçoit un `Pageable` (`page`, `size`, `sort`), avec par défaut 10 éléments triés par date de déclaration décroissante et 100 éléments maximum par page. Il renvoie un record `PageResponse { elements, page, taille, totalElements, totalPages }`. Les pages commencent à 0.
- **Alternatives écartées** : renvoyer directement le `Page` de Spring Data.
- **Justification** : la sérialisation JSON de `Page` n'est pas un format stable (Spring Data affiche d'ailleurs un avertissement à ce sujet) et expose des détails internes. Notre format est explicite et documenté dans Swagger.

## D20. Filtres facultatifs par une requête JPQL unique

- **Décision** : une seule requête `@Query` dans laquelle chaque filtre est désactivé quand le paramètre est `null` (`:statut is null or s.statut = :statut`). Un `@EntityGraph` charge le contrat dans la même requête.
- **Alternatives écartées** : une méthode de repository par combinaison de filtres ; l'API `Specification` (Criteria), plus souple mais plus verbeuse ; Querydsl (dépendance supplémentaire).
- **Justification** : 4 filtres, une requête lisible. Avec de nombreux filtres combinables, les `Specification` deviendraient préférables.
- **Écart avec la spécification** : ajout d'un filtre `titulaire`, nécessaire à l'écran « Mes sinistres » du sociétaire.
- **Tri en liste blanche** : avec une requête `@Query` écrite à la main, Spring Data ajoute le champ de tri au `ORDER BY` sans le vérifier, et un champ inconnu provoque une erreur 500 (trouvé par le test d'intégration). Le service n'accepte donc que les champs listés dans `CHAMPS_TRIABLES` et renvoie 400 sinon. Cela évite aussi de trier sur des champs internes.

## D21. Auteur des transitions fixe

- **Décision** : sans authentification, toutes les transitions sont attribuées à « Claire Moreau (gestionnaire) » (constante `SinistreService.AUTEUR_GESTIONNAIRE`). La déclaration est attribuée au titulaire du contrat.
- **Alternatives écartées** : un champ `auteur` dans la requête (n'importe qui pourrait signer à la place d'un autre) ; un en-tête HTTP personnalisé.
- **Justification** : la traçabilité est en place et sera branchée sur l'utilisateur connecté (`SecurityContext`) quand Spring Security sera ajouté.

## D22. springdoc-openapi 2.10.2

- **Décision** : `springdoc-openapi-starter-webmvc-ui` 2.10.2, dont le build s'appuie précisément sur Spring Boot 3.5.16. Swagger UI est sur `/swagger-ui.html`, les endpoints sont décrits en français avec `@Operation`.
- **Justification** : documentation et banc de test de l'API sans écrire de client. C'est le critère de fin du premier P0 (« tout est testable dans Swagger »). La branche 3.x de springdoc cible Spring Boot 4.

## D23. Stratégie de tests backend : trois niveaux

- **Décision** :
  1. **Tests unitaires purs** (`SinistreWorkflowTest`, `IndemnisationServiceTest`, `RegleDeclarationTardiveTest`, `DeclarationServiceTest` avec Mockito) : les règles métier, sans Spring, en quelques millisecondes.
  2. **Tests de la couche web** (`@WebMvcTest` : `SinistreControllerTest`, `ContratControllerTest`, `CorsConfigTest`) : seuls les controllers, le handler d'erreurs et la config MVC sont chargés, les services sont remplacés par des `@MockitoBean`. On vérifie les routes, la validation, les codes 201, 400, 404, 409, 422 et le format JSON des erreurs.
  3. **Test d'intégration** (`@SpringBootTest` + `@AutoConfigureMockMvc` : `ParcoursSinistreIntegrationTest`) : toute l'application sur la vraie base H2 avec les données de démo. Il déroule un parcours complet DECLARE à CLOS et les vraies erreurs métier. `@Transactional` annule les écritures après chaque test.
- **Alternatives écartées** : uniquement des tests d'intégration (lents, et un échec n'indique pas quelle couche est en cause) ; `@MockBean` (déprécié depuis Spring Boot 3.4 au profit de `@MockitoBean`) ; TestRestTemplate avec un vrai serveur (inutile ici, MockMvc suffit).
- **Justification** : c'est la pyramide des tests. Beaucoup de tests rapides sur les règles, quelques tests ciblés sur le HTTP, un test qui prouve que tout s'assemble. Ce dernier a d'ailleurs trouvé le bug du tri (D20), que les tests avec mocks ne pouvaient pas voir.

## D24. CORS configuré côté Spring

- **Contexte** : le frontend Vite (port 5173) et l'API (port 8080) ont des origines différentes, le navigateur bloque donc les appels par défaut.
- **Décision** : `CorsConfig` autorise l'origine `http://localhost:5173` (propriété `sinistreflow.cors.origines-autorisees`) sur `/api/**`, pour les méthodes GET et POST uniquement.
- **Alternatives écartées** : `@CrossOrigin` sur chaque controller (répété et facile à oublier) ; `allowedOrigins("*")` (trop permissif) ; un proxy Vite qui ferait passer l'API pour la même origine. Le proxy est une solution valable en développement, mais en production le frontend et l'API sont souvent sur des domaines différents, et la configuration CORS sera de toute façon nécessaire.
- **Justification** : une configuration unique, paramétrable par environnement, testée par `CorsConfigTest`.

## D25. Frontend écrit à la main, versions choisies pour React 18

- **Contexte** : Le cadrage du projet impose React 18. Les dernières versions de plusieurs outils exigent React 19.
- **Décision** : le projet Vite est créé fichier par fichier (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`), sans générateur, avec des versions exactes (pas de `^`) :
  - React 18.3.1 ;
  - React Router 7.18 (la 8 exige React 19) ;
  - TanStack Query 5 ;
  - Vite 8 ;
  - Tailwind CSS 4 ;
  - TypeScript 5.9.
- **Alternatives écartées** : `npm create vite`, qui génère un projet React 19 avec des fichiers de démonstration à supprimer ; TypeScript 7 (réécriture native du compilateur, très récente) ; ESLint (une dépendance et une configuration de plus, alors que `tsc` en mode strict couvre l'essentiel pour ce projet).
- **Justification** : chaque fichier de configuration est connu et expliqué. Les versions exactes garantissent qu'une installation demain donnera le même résultat qu'aujourd'hui. TypeScript est en mode strict avec `noUncheckedIndexedAccess` : accéder à `tableau[0]` donne un type `T | undefined`, ce qui oblige à traiter le cas vide.

## D26. Le rôle actif est déduit de l'URL

- **Décision** : les routes sont préfixées par `/societaire/...` ou `/gestionnaire/...`. Le sélecteur de rôle lit le préfixe pour savoir quel espace afficher, et changer de rôle revient à naviguer vers l'accueil de l'autre espace. La définition des espaces (libellé, accueil, liens) est centralisée dans `src/roles.ts`.
- **Alternatives écartées** : un état global (Context React) ou une valeur dans le `localStorage`, à garder synchronisés avec l'URL.
- **Justification** : une seule source de vérité. Un lien copié ou une page rechargée ouvre toujours le bon espace, et le bouton « Précédent » du navigateur fonctionne. Avec une authentification, le rôle viendrait du jeton de l'utilisateur, et un garde de route (l'équivalent d'un `CanActivate` Angular) protégerait l'espace gestionnaire.

## D27. Routes déclarées dans une table (`createBrowserRouter`)

- **Décision** : toutes les routes sont dans `src/router.tsx`, sous forme de tableau d'objets `{ path, element, children }`. Elles sont enfants d'un composant `Layout` qui les affiche dans son `<Outlet />`.
- **Alternatives écartées** : des composants `<Routes>` et `<Route>` répartis dans le JSX.
- **Justification** : c'est la forme la plus proche du tableau `Routes` d'Angular. L'ensemble des écrans se lit en un seul fichier.

## D28. Tailwind CSS 4 et jetons de design en CSS

- **Décision** : Tailwind 4 via son plugin Vite. Les couleurs de la marque (`primaire`, `primaire-fonce`, `primaire-clair`, `fond`) et les polices sont déclarées dans le bloc `@theme` de `src/index.css`, ce qui génère les classes correspondantes (`bg-primaire`...). Les petites briques visuelles réutilisées sont des composants (`Carte`, `EnTetePage`).
- **Alternatives écartées** : une bibliothèque de composants (MUI, shadcn/ui), qui serait du code à expliquer ou un style générique ; des fichiers CSS par composant.
- **Justification** : les styles sont visibles là où ils s'appliquent, et le thème est défini à un seul endroit. Tailwind 4 se configure directement en CSS, sans `tailwind.config.js`.

## D29. Police Inter servie par l'application

- **Décision** : paquet `@fontsource-variable/inter`, importé dans `index.css`. Les fichiers de police font partie du build.
- **Alternatives écartées** : Google Fonts via un `<link>`.
- **Justification** : aucun appel à un service tiers au chargement de la page. Chez un assureur, c'est un sujet RGPD (l'adresse IP du visiteur est transmise au tiers) et de politique de sécurité (CSP). La démonstration fonctionne aussi sans connexion internet.

## D30. Accessibilité de base dès le squelette

- **Décision** : `lang="fr"`, un lien d'évitement « Aller au contenu », un `<label>` associé au sélecteur de rôle, une navigation nommée (`aria-label`), un focus visible. `NavLink` ajoute de lui-même `aria-current="page"` sur le lien actif.
- **Justification** : l'accessibilité est demandée par le cadrage ; elle coûte peu au départ et beaucoup à rattraper ensuite.

## D31. Couche d'accès à l'API en trois niveaux : `client`, fonctions d'endpoint, hooks

- **Décision** :
  - `api/client.ts` est le seul endroit qui appelle `fetch`. Il préfixe l'URL (`VITE_API_URL`, par défaut `http://localhost:8080`) et transforme toute réponse en erreur en `ApiError { status, code, message }` à partir du corps `ErreurResponse` du backend. Un serveur injoignable devient `SERVEUR_INJOIGNABLE`.
  - `api/sinistres.ts` et `api/contrats.ts` contiennent une fonction typée par endpoint.
  - `hooks/` enveloppe ces fonctions dans `useQuery` (lecture) ou `useMutation` (écriture).
  - `ApiError` est déclaré comme type d'erreur par défaut de TanStack Query (`Register.defaultError`), donc `error.status` et `error.code` sont typés dans tous les composants.
- **Alternatives écartées** : axios (`fetch` suffit, une dépendance en moins) ; appels directs dans les composants (interdit par le cadrage) ; génération du client depuis l'OpenAPI (openapi-typescript, Orval), qui serait pertinente sur un vrai projet mais ajoute un outillage à expliquer.
- **Justification** : les composants ne connaissent ni les URL ni HTTP. Les types de `types/api.ts` sont alignés à la main sur les records Java ; une génération depuis `/v3/api-docs` serait l'évolution naturelle.

## D32. TanStack Query pour l'état serveur

- **Décision** : les données venant de l'API ne sont jamais copiées dans un `useState`. Elles sont lues avec `useQuery` : cache par clé (`['sinistres', 'liste', filtres]`), états `isPending`, `isError`, `data`. Après une déclaration réussie, `invalidateQueries(['sinistres'])` marque toutes les listes comme périmées, et elles se rechargent.
- **Réglages** : `staleTime` de 30 secondes. Une seule nouvelle tentative, et seulement pour les erreurs réseau ou 5xx : retenter un 404 ou un 422 ne changerait pas la réponse.
- **Alternatives écartées** : `useEffect` + `fetch` + `useState` (il faudrait réécrire à la main le chargement, les erreurs, l'annulation et le cache) ; Redux (fait pour l'état client, pas pour l'état serveur).
- **Comparaison Angular** : `useQuery` remplace le couple « service injecté + `subscribe` dans `ngOnInit` + `unsubscribe` dans `ngOnDestroy` ». Le composant se réaffiche tout seul quand l'état de la requête change.

## D33. Formulaire de déclaration : un seul `useForm` pour les trois étapes

- **Décision** : React Hook Form gère un formulaire unique. L'étape courante est un simple `useState`. Avant d'avancer, `trigger(champsDeLEtape, { shouldFocus: true })` ne valide que les champs de l'étape et place le curseur sur le premier champ en erreur. Les composants d'étape accèdent au formulaire par `useFormContext` (via `FormProvider`). La touche Entrée fait avancer d'une étape, et ne soumet qu'à la dernière.
- **Alternatives écartées** : un formulaire par étape avec un état parent qui fusionne les valeurs (plus de code, valeurs à resynchroniser) ; un formulaire contrôlé avec `useState` par champ (un nouvel affichage à chaque frappe, validation à écrire à la main).
- **Justification** : les valeurs sont conservées quand on revient en arrière, par exemple après une erreur 422 grâce au bouton « Modifier les circonstances ».
- **Règle métier côté interface** : à l'étape 2, seules les garanties du contrat choisi sont proposées. Si l'on change de contrat, un type de sinistre devenu non couvert est effacé.

## D34. Validation Zod alignée sur le DTO, le backend reste la référence

- **Décision** : le schéma Zod (`declaration/schema.ts`) reprend les contraintes de `DeclarationRequest` (champs obligatoires, longueurs, montant positif avec au plus 2 décimales et 10 chiffres) et ajoute « pas de date future » (l'attribut `max` du champ date aide aussi). Les règles qui dépendent du contrat (période, garantie, contrat actif) ne sont vérifiées que par le backend, et son message 422 est affiché tel quel dans un encadré « Déclaration refusée ».
- **Champs en chaînes** : un champ HTML produit toujours une chaîne. Le contrat et le montant restent donc des chaînes dans le formulaire (le montant accepte la virgule française) et sont convertis en nombres dans `versDeclarationRequest` au moment de l'envoi.
- **Montants côté navigateur** : ils arrivent en `number` JSON et ne servent qu'à l'affichage (`Intl.NumberFormat`). Aucun calcul monétaire n'est fait côté client : l'indemnisation est calculée par le backend en `BigDecimal`.
- **Justification** : l'utilisateur est prévenu immédiatement des erreurs de saisie, sans que le frontend duplique les règles de gestion.

## D35. Composants d'état et accessibilité des formulaires

- **Décision** : trois composants (`EtatChargement`, `MessageErreur`, `EtatVide`) sont utilisés par chaque écran alimenté par l'API. `MessageErreur` porte `role="alert"` et peut proposer « Réessayer ». Chaque champ a un `<label>` relié, `aria-invalid` quand il est en erreur et `aria-describedby` vers son message. La barre d'étapes est un `role="progressbar"` avec `aria-current="step"`, et le focus va sur le titre de l'étape à chaque changement.
- **Justification** : la règle « chaque écran gère chargement, erreur et vide » est appliquée de la même façon partout, avec le même rendu. Les couleurs des statuts sont définies une seule fois (`COULEURS_STATUT` dans `StatusBadge`).

## D36. Boutons d'action générés par le backend

- **Décision** : le panneau « Instruction » du gestionnaire appelle `GET /api/sinistres/{id}/transitions-possibles` et affiche un bouton par statut renvoyé, avec un libellé d'action (`LIBELLES_ACTION` : « Prendre en charge », « Missionner un expert »...). Le frontend ne contient aucune règle de workflow.
- **Alternatives écartées** : recopier la table des transitions en TypeScript (deux sources de vérité qui finiraient par diverger).
- **Justification** : le workflow est défini à un seul endroit (`SinistreWorkflow`, D16). Ajouter une transition côté Java fait apparaître le bouton sans toucher au frontend.
- **Détails** : un clic ouvre une étape de confirmation avec un commentaire. Il est obligatoire pour un refus : la vérification se fait dans le navigateur pour un retour immédiat, et le backend la refait (422 `MOTIF_REFUS_OBLIGATOIRE`). Avant « Indemniser », la formule et les montants du contrat sont rappelés, mais le calcul reste fait par le backend. Le panneau gère son état avec quelques `useState` : un seul champ ne justifie pas React Hook Form.

## D37. Mise à jour du cache après un changement de statut, et gestion du 409

- **Décision** : après un changement de statut réussi, la réponse (le dossier à jour) est écrite directement dans le cache (`setQueryData`) pour un affichage immédiat. Ensuite, tout ce qui commence par `['sinistres']` est invalidé : listes et transitions possibles. En cas de **409**, c'est-à-dire si le dossier a changé de statut entre l'affichage et le clic (autre gestionnaire, autre onglet), le dossier est rechargé. Le panneau revient alors à la liste des actions, à jour, avec le message « Le dossier a été modifié entre-temps ».
- **Alternatives écartées** : mise à jour « optimiste » avant la réponse (inutile pour une action rare et rapide, et il faudrait annuler en cas d'erreur) ; recharger toute la page.
- **Justification** : le 409 n'est pas une erreur de l'utilisateur. L'interface lui montre l'état réel au lieu de le laisser devant des boutons périmés. Vérifié dans le navigateur en simulant un second gestionnaire avec `curl`.
- **Limite** : deux transitions *autorisées* envoyées en même temps ne sont pas détectées, car le backend n'a pas de verrou optimiste. L'évolution serait un champ `@Version` JPA sur `Sinistre`, renvoyé par le frontend.

## D38. Suivi sociétaire : statut expliqué et calcul transparent

- **Décision** : l'écran de suivi traduit chaque statut en une phrase compréhensible (« Un expert a été missionné pour évaluer les dommages... »). Une fois l'indemnisation calculée, il affiche le montant avec son détail : estimation, franchise déduite, plafond. La frise (`Timeline`) est le même composant que côté gestionnaire. La « déclaration tardive », information interne à l'instruction, n'est pas affichée au sociétaire.
- **Justification** : le sociétaire comprend où en est son dossier et comment le montant a été obtenu, ce qui limite les appels au service client.
- **Limite assumée** : sans authentification, un sociétaire peut ouvrir n'importe quel dossier en changeant l'identifiant dans l'URL. Masquer ce cas côté navigateur ne protégerait rien. La vraie protection serait côté backend : vérifier que le dossier appartient à l'utilisateur connecté, une fois Spring Security en place.

## D39. Identifiant d'URL invalide traité sans appel réseau

- **Décision** : `useSinistre(id)` n'interroge l'API que si l'identifiant de l'URL est un entier positif (`enabled: estIdentifiantValide(id)`). Un identifiant invalide (`/dossiers/abc`) et un 404 de l'API affichent le même écran « Dossier introuvable », avec un lien de retour.
- **Justification** : une requête désactivée resterait indéfiniment « en chargement ». Ce cas est donc traité avant les autres états.

## D40. Définition des indicateurs du tableau de bord

- **Contexte** : la spécification cite les indicateurs sans les définir.
- **Décision** :
  - **Dossiers en cours** : statuts DECLARE, EN_INSTRUCTION, EXPERTISE et ACCEPTE, c'est-à-dire ceux où une décision ou un paiement est encore attendu. REFUSE et INDEMNISE n'attendent plus que leur clôture.
  - **Déclarations tardives en cours** : parmi les dossiers en cours, ceux déclarés hors délai. Ce sont ceux sur lesquels le gestionnaire doit encore agir.
  - **Délai moyen de traitement** : nombre de jours entre la date de déclaration et la décision (première ligne d'historique vers ACCEPTE ou REFUSE ; le workflow n'en permet qu'une), en moyenne sur les dossiers décidés, arrondi au dixième.
  - **Taux d'acceptation** : acceptations / décisions, en pourcentage.
  - **Répartition par type** : les 6 types, y compris ceux à 0, dans l'ordre de l'enum, pour que le graphique garde toujours la même forme.
- **Justification** : ce sont des définitions simples et explicables. Le délai et le taux valent `null` (affichés « - ») tant qu'aucune décision n'existe, plutôt qu'un 0 trompeur. Ce sont des statistiques, pas des montants : un `double` arrondi convient ici, contrairement à l'argent (D9).
- **Calcul** : des requêtes agrégées (`count`, `group by` avec projection Spring Data) et une seule requête sur l'historique (`join fetch` du sinistre). Les dossiers ne sont pas chargés un par un.
- **Vérification** : `DashboardServiceTest` teste le calcul avec Mockito. `DashboardIntegrationTest` vérifie les vraies requêtes sur les données de démo, dont les valeurs attendues ont été calculées à la main : 8 en cours, 2 tardifs, 7,8 jours, 66,7 %.

## D41. Graphique Recharts : barres horizontales, une seule couleur

- **Décision** : répartition par type en barres horizontales (les libellés longs comme « Catastrophe naturelle » restent lisibles), dans la couleur principale, sans légende puisqu'il n'y a qu'une série. Barres fines au bout arrondi, grille verticale discrète, info-bulle au survol. Un tableau masqué visuellement (`sr-only`) donne les mêmes chiffres aux lecteurs d'écran, et le graphique est `aria-hidden`.
- **Alternatives écartées** : un camembert (comparer des angles est moins précis que comparer des longueurs) ; une couleur par type (la couleur n'apporterait aucune information, puisque le libellé est déjà sur l'axe).
- **Point technique** : npm installait `react-is` 19 sous Recharts. `react-is` sert à reconnaître les éléments React, et sa version 19 suit le format d'éléments de React 19. `react-is` 18.3.1 est donc déclaré explicitement, dans la plage acceptée par Recharts, pour rester cohérent avec React 18.
- **Poids** : Recharts portait le JavaScript à environ 850 Ko non compressé. Résolu par le chargement à la demande du tableau de bord (D43).

## D42. Liste des dossiers : filtres, tri et page dans l'URL

- **Décision** : statut, type, délai de déclaration, page (numérotée à partir de 1 dans l'URL, à partir de 0 pour l'API) et sens du tri sont lus et écrits dans l'URL avec `useSearchParams` (`filtresUrl.ts`). Une valeur inconnue est ignorée. Changer un filtre ou le tri ramène à la page 1. Une page hors limites affiche un message avec un retour à la première page. Pendant le chargement d'une autre page, l'ancien résultat reste affiché, atténué (`placeholderData: keepPreviousData`), au lieu de faire clignoter un écran de chargement.
- **Alternatives écartées** : filtres dans un `useState` (perdus au rechargement, impossibles à partager, bouton « Précédent » inopérant).
- **Justification** : même principe que pour le rôle (D26) : l'URL est la source de vérité. Le tableau de bord en profite : la carte des déclarations tardives renvoie vers `/gestionnaire/dossiers?tardive=true`. Ce lien montre *toutes* les tardives, closes comprises, car la liste ne filtre que sur un statut à la fois. Le libellé du lien le dit.
- **Accessibilité** : `<caption>` qui décrit le tri, `aria-sort` sur la colonne triée, un bouton dans l'en-tête de colonne, le nombre de résultats annoncé (`aria-live`), une pagination dans un `<nav>` nommé.

## D43. Chargement à la demande du tableau de bord (`React.lazy` + `Suspense`)

- **Décision** : seul l'écran du tableau de bord, qui embarque Recharts, est chargé avec `lazy()`. Vite en fait un fichier séparé (420 Ko), téléchargé à la première visite de l'écran. Le fichier principal passe de 850 à 441 Ko (139 Ko compressé), et l'avertissement de Vite disparaît. Le `<Suspense>` placé autour de l'`<Outlet />` du Layout affiche un squelette pendant le téléchargement.
- **Alternatives écartées** : tout charger à la demande, écran par écran (aucun gain mesurable pour des écrans légers, et un chargement de plus à chaque navigation) ; la propriété `lazy` des routes de React Router (valable, mais `React.lazy` + `Suspense` est le mécanisme de React lui-même, utilisable partout).
- **Justification** : on découpe là où se trouve le poids. Un sociétaire ne télécharge jamais la bibliothèque de graphiques.

## D44. Error boundary de route

- **Décision** : une route intermédiaire sans chemin porte `errorElement: <PageErreur />`. Une erreur levée pendant l'affichage d'une page, ou l'échec du téléchargement d'un écran chargé à la demande (par exemple après une mise en production), affiche un message dans le Layout. L'en-tête et la navigation restent utilisables, avec un bouton de rechargement.
- **Justification** : sans error boundary, une erreur d'affichage démonte toute l'application et laisse une page blanche. Vérifié en ajoutant temporairement une erreur dans le composant du tableau de bord.
- **Comparaison Angular** : l'équivalent le plus proche est un `ErrorHandler` global. En React, la gestion est locale à une partie de l'arbre de composants.

## D45. Notifications toast : Context, hook personnalisé et portail

- **Décision** : `NotificationsProvider` (à la racine, dans `main.tsx`) garde la liste des messages et expose `notifier(message, type)` par un Context. Les composants l'utilisent via le hook `useNotifications()`, qui lève une erreur explicite s'il est appelé hors du Provider. Les toasts sont rendus dans `<body>` par `createPortal` (au-dessus de tout, jamais coupés par un conteneur), dans une zone `aria-live="polite"`. Chacun se retire seul après 5 secondes : son minuteur est créé dans un `useEffect` et annulé au nettoyage. `useCallback` et `useMemo` gardent des références stables, pour ne pas relancer les minuteurs ni réafficher les composants abonnés inutilement.
- **Utilisations** : confirmation d'un changement de statut (remplace le message local du panneau d'instruction), et copie de la référence d'un dossier dans le presse-papiers, avec un toast d'avertissement si le navigateur refuse l'accès.
- **Alternatives écartées** : une bibliothèque (react-hot-toast, sonner) : environ 80 lignes suffisent, sans dépendance, et le code illustre quatre notions React.
- **Comparaison Angular** : le Context joue le rôle d'un service `providedIn: 'root'`. Le portail est l'équivalent de l'Overlay du CDK Angular.

## D46. Recherche « au fil de la frappe » avec debounce

- **Décision** : un champ libre (référence ou sociétaire) dans la liste gestionnaire. Côté backend, un paramètre `recherche` (`like` insensible à la casse sur la référence et le titulaire). Les critères de la liste sont regroupés dans un record `CriteresRecherche`, pour garder une signature de service lisible. Côté frontend, la saisie est un état local. Un `useEffect` lance un minuteur de 300 ms à chaque frappe, et son nettoyage annule le précédent : seule la dernière saisie part vers l'API (4 frappes donnent 1 requête, vérifié). La recherche appliquée est stockée dans l'URL (`?q=`), comme les autres filtres.
- **Synchronisation avec l'URL** : si la recherche change sans passer par le champ (« Réinitialiser », bouton « Précédent »), la saisie est réalignée pendant l'affichage. C'est le schéma recommandé par la documentation React pour « ajuster un état quand une prop change ».
- **Alternative écartée** : un hook `useDebounce(valeur)` qui renvoie une valeur retardée. Après « Réinitialiser », l'ancienne valeur retardée arriverait 300 ms plus tard et réappliquerait la recherche effacée. Le minuteur annulé par le nettoyage n'a pas ce défaut.

## D47. Préchargement au survol (`prefetchQuery`)

- **Décision** : au survol ou au focus clavier d'un lien vers un dossier (liste gestionnaire, « Mes sinistres »), le détail est chargé dans le cache de TanStack Query. Au clic, l'écran s'affiche immédiatement, sans squelette (vérifié). La définition de la requête (clé et fonction) est écrite une seule fois avec `queryOptions` et partagée entre `useSinistre` et le préchargement.
- **Justification** : le temps de survol (quelques centaines de millisecondes) suffit à masquer le temps de réponse. Si le cache est encore frais, le préchargement ne fait rien.

## D48. Finitions d'expérience utilisateur

- **Frise de progression** (suivi sociétaire) : les 7 statuts techniques sont regroupés en 5 étapes lisibles (déclaration, instruction, décision, indemnisation, clôture). Le calcul est une fonction pure (`etapesProgression`), séparée de l'affichage, donc testable sans rendu. Un dossier refusé affiche « Refusé » à l'étape de décision, et « Sans objet » pour l'indemnisation.
- **Squelettes de chargement** à la place des spinners sur les listes, les fiches de dossier et le tableau de bord : la forme de la page apparaît tout de suite.
- **Titre d'onglet par page** (hook `useTitrePage`), par exemple « Dossier SIN-2026-000017 · SinistreFlow ».
- **Direction visuelle** : voir D49, qui remplace la première version (cartes à liseré bleu).
- **Icônes SVG** dessinées en ligne (`Icone`) à la place des caractères Unicode utilisés comme icônes (coche, flèches) : rendu identique partout, et toujours accompagnées d'un texte.

## D49. Direction visuelle : la typographie et les filets plutôt que les cartes

- **Contexte** : la première version reposait sur des cartes blanches identiques, avec un liseré bleu sur les indicateurs, des chiffres géants en monospace et des barres de graphique épaisses. L'ensemble faisait template de dashboard générique (retour de relecture).
- **Décision** :
  - **Page blanche**, sections séparées par un filet foncé de 1 px sous un titre court (`Section`). Seules les zones d'action restent encadrées : panneau d'instruction, formulaire de déclaration, choix du contrat.
  - **Indicateurs sur un seul bandeau** (`BandeauIndicateurs`), séparés par des filets. Chiffres en Inter à chasse fixe (`tabular-nums`), unité plus petite et grise (« 7,8 jours »). Chaque sous-texte apporte une information réelle (« 8 acceptés sur 12 décisions », grâce à deux compteurs ajoutés à `/api/dashboard`) au lieu de redéfinir l'indicateur.
  - **Graphique** trié du type le plus fréquent au moins fréquent, barres fines, valeur écrite au bout de chaque barre, sans axe gradué ni grille.
  - **Monospace réservé** aux identifiants (références, numéros de contrat) et aux dates des tableaux et de l'historique. Les montants passent en Inter à chasse fixe.
  - **Un seul bouton plein par zone** : l'action principale. Les autres sont à contour, et le refus est un contour rouge plutôt qu'un bloc rouge.
  - **Listes et tableaux** délimités par des filets haut et bas, sans boîte arrondie.
  - **En-tête** réduit au nom de l'application, sans pastille de logo.
  - **Montant d'indemnisation** (suivi sociétaire) affiché en grand chiffre, sans encadré coloré.
- **Alternatives écartées** : une phrase de synthèse suivie d'un tableau à barres intégrées en CSS (très lisible, mais Recharts n'aurait plus servi, et le chargement à la demande non plus) ; garder les cartes en changeant seulement les couleurs.
- **Justification** : un outil de gestion d'assureur est dense et se lit comme un document. La hiérarchie portée par la taille, la graisse et l'alignement vieillit mieux qu'une accumulation de boîtes, et laisse ressortir les vrais signaux (statuts, déclarations tardives).
- **Détail technique** : les filets du bandeau sont l'espace de 1 px entre les cases d'une grille posée sur un fond gris (`gap-px`). Ils restent justes en 4 colonnes comme en 2, sans bordure à calculer case par case.

## D50. Tests frontend : Vitest et React Testing Library

- **Décision** : Vitest réutilise la configuration de Vite (même compilation que l'application), avec un DOM simulé (`jsdom`). React Testing Library rend les composants et les manipule comme un utilisateur : on cherche un champ par son libellé, un bouton par son nom, jamais par une classe CSS ou une structure interne. Les fonctions d'API sont remplacées par des fonctions simulées (`vi.mock`), et un utilitaire `rendre()` fournit à chaque test un cache de requêtes neuf, un routeur et les notifications.
- **Ce qui est testé** (23 tests) :
  - la couleur de chaque statut (`StatusBadge`) ;
  - le formulaire de déclaration : messages des champs obligatoires, garanties proposées selon le contrat, affichage d'une erreur 422, montant saisi avec une virgule et envoyé en nombre ;
  - la frise de progression (fonction pure) ;
  - la lecture et l'écriture des filtres d'URL ;
  - le debounce de la recherche, avec une horloge simulée (`vi.useFakeTimers`).
- **Alternatives écartées** : Jest (configuration séparée à maintenir à côté de Vite) ; Enzyme (abandonné, et centré sur les détails d'implémentation) ; des tests de bout en bout Playwright (plus lents, et le parcours complet est déjà couvert côté backend par un test d'intégration).
- **Justification** : peu de tests, mais sur ce qui peut casser silencieusement (règles d'affichage, validation, synchronisation avec l'URL). Le fait que les tests passent par les libellés vérifie au passage l'accessibilité : un champ sans `<label>` relié ne serait pas trouvé.

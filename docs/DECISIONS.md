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
- **Décision** : un package par fonctionnalité, et dans chacun les classes à plat (entité, repository, service, controller). Seuls les DTO auront éventuellement un sous-package `dto` si leur nombre le justifie.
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

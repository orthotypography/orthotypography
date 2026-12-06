# Feuille de route du cœur

État vérifié le 20 octobre 2026 sur `main` (`05da77a`, après la
[PR nº 78](https://github.com/orthotypography/orthotypography/pull/78)). La dernière version publiée est `0.2.0-alpha.1`,
publiée le même jour sur JSR et npm. Ce document sert de passation ; les
prochaines tâches sont proposées et ne constituent pas une promesse de
release.

## État acquis

| Chantier                | État vérifié                                                                                                                               | Preuve                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Distribution JavaScript | Préversion `0.2.0-alpha.1` publiée le 20 octobre 2026 sur JSR et npm, sous le tag npm `latest`, avec attestation de provenance ; `0.2.0-alpha.0` publiée le 19 octobre ; `0.1.0-alpha.3` reste la dernière version de la ligne `0.1` | [Release](https://github.com/orthotypography/orthotypography/releases/tag/v0.2.0-alpha.1), [manifeste](../package.json), [CHANGELOG](../CHANGELOG.md) |
| Catalogue documentaire  | Modèle de règles, autorités et deux presets français candidats ; prescriptions d’espacement après ponctuation représentées par des identifiants autonomes ; locales canoniques vérifiées | [Catalogue](catalogue-documentaire-v0.1.md), [matrice](matrice-couverture-in-2002-v0.1.md) |
| Exécution sur la suite logique | Chaque règle s’exécute une fois par passe sur la suite logique traversant les nœuds (`RuntimeRule.apply(run)`), métadonnées tirées du catalogue, constructions numériques partagées par annotations ; croissance linéaire vérifiée par `npm test` (`tests/performance/scaling_test.ts`) et mesurée par `npm run bench -- --scaling` | [Conception](conception-suite-logique-v0.1.md), PR [nº 41](https://github.com/orthotypography/orthotypography/pull/41) à [nº 50](https://github.com/orthotypography/orthotypography/pull/50) |
| Résultats               | Modifications portées par les diagnostics, emplacements toujours sources, identifiants de changements, groupes de propositions, mode `review` et propositions écartées ; journal des changements linéaire | [Conception](conception-resultats-v0.1.md), PR [nº 38](https://github.com/orthotypography/orthotypography/pull/38), [nº 52](https://github.com/orthotypography/orthotypography/pull/52), [nº 53](https://github.com/orthotypography/orthotypography/pull/53), [nº 55](https://github.com/orthotypography/orthotypography/pull/55) à [nº 57](https://github.com/orthotypography/orthotypography/pull/57) |
| Presets et locales      | `compilePreset` compile les presets du catalogue avec leurs modes ; `IMPRIMERIE_NATIONALE_RULES` en est dérivé ; locales canonisées, sans repli, passe sans règle applicable refusée, `skippedRuleIds` et `ruleLocaleSupport` | [Conception](conception-presets-locales-v0.1.md), [PR nº 62](https://github.com/orthotypography/orthotypography/pull/62) |
| Erreurs et messages     | `OrthotypographyError` avec `code`, `category` et `details` ; diagnostics porteurs de `messageId` et `messageArgs`, gabarits anglais exportés dans `DIAGNOSTIC_MESSAGES` | [Conception](conception-erreurs-messages-v0.1.md), [PR nº 65](https://github.com/orthotypography/orthotypography/pull/65) |
| Changements localisés   | `TextChange` et `applyTextChanges` avec contrôles du texte attendu, des segments, des bornes UTF-16, des chevauchements et des protections | [Contrat](integration-contract-v0.1.md), [implémentation](../src/changes.ts)                                           |
| Registres               | Unités et monnaies documentées ; leur présence ne signifie pas que toutes les corrections sont activées par défaut                         | [Unités](registre-unites-v0.7.md), [monnaies](registre-monnaies-v0.7.md)                                               |
| Matrice de couverture   | Prescriptions du dépouillement reliées au catalogue, à l’exécution, aux tests, aux exclusions et au preset IN 2002 ; tableau généré depuis le catalogue et les déclarations `covers` des tests, vérifié par `npm run check` ; exceptions structurées au catalogue | [Matrice](matrice-couverture-in-2002-v0.1.md), [conception](conception-matrice-generee-v0.1.md), [PR nº 76](https://github.com/orthotypography/orthotypography/pull/76) |
| Groupement des chiffres | Prescription historique et transposition Unicode spécifiées ; premier lint candidat limité aux quantités déjà classifiées, hors preset et sans correction | [Spécification](groupement-chiffres-v0.1.md), [matrice](matrice-couverture-in-2002-v0.1.md) |
| Ponctuation haute       | Règles d’espace avant et après exécutées et diagnostiquées sous huit identifiants atomiques ; aucune espace imposée devant un signe fermant, une virgule ou un point ; blanc correct d’un nœud voisin laissé en place | [Catalogue](../src/catalogue/rules.ts), [tests](../tests/closing_signs_test.ts), [matrice](matrice-couverture-in-2002-v0.1.md) |
| Points de suspension    | Quatre règles atomiques cataloguées ; correction du glyphe des formes finales ou initiales certaines et espace après `…` initiale structurelle, hors preset, publiées dans `0.1.0-alpha.3` ; classification partagée par annotations (`classify.ellipsis-candidates`, dans le preset) depuis `0.2.0-alpha.1` | [Conception](points-de-suspension-v0.1.md), [tests](../tests/ellipsis_initial_spacing_test.ts), [matrice](matrice-couverture-in-2002-v0.1.md) |
| Validation              | 268 tests hors ligne sur `05da77a` (`0.2.0-alpha.1`) : invariants sur entrées générées, instantanés d’un corpus, découpage de textes corrigés à chaque position, couverture de chaque règle exécutable et de ses exceptions ; contrôles JSR et npm exécutés par la CI de chaque PR touchant le paquet. Validation réelle dans Google Docs, menée par les intégrations, sur le commit de développement `ae78ecd` le 19 octobre, puis rejouée le même jour avec `0.2.0-alpha.0` publiée (rapport non versé) ; aucune sur `0.2.0-alpha.1` | [Tests](../tests/), [mesures](performances-v0.1.md), [feuille de route des intégrations](https://github.com/orthotypography/orthotypography-integrations/blob/main/docs/roadmap.md) |

Le cœur reste indépendant des parseurs Markdown/HTML et des API d'éditeurs. Les
adaptateurs et leur avancement sont suivis dans la
[feuille de route des intégrations](https://github.com/orthotypography/orthotypography-integrations/blob/main/docs/roadmap.md).

La [PR nº 9](https://github.com/orthotypography/orthotypography/pull/9), fusionnée, conserve les vérifications Deno sur chaque PR et
chaque push vers `main`, mais limite les contrôles de paquets JSR et npm aux
changements du cœur, du manifeste, des scripts et des workflows de publication
ou de CI. Elle permet aussi une exécution manuelle complète, parallélise les
contrôles de paquets avec les tests et annule les exécutions de PR dépassées.
Le workflow de publication garde tous ses contrôles sur le tag de release.

### Version `0.2.0-alpha.1` publiée

Cette préversion achève la revue d’architecture : annotations déclarées et
classification des points de suspension partagée
([nº 22](https://github.com/orthotypography/orthotypography/issues/22), PR
[nº 75](https://github.com/orthotypography/orthotypography/pull/75)),
exceptions structurées et matrice générée
([nº 28](https://github.com/orthotypography/orthotypography/issues/28), PR
[nº 76](https://github.com/orthotypography/orthotypography/pull/76)), et
descriptions du catalogue en anglais (PR
[nº 77](https://github.com/orthotypography/orthotypography/pull/77)). Elle
rompt la compatibilité avec `0.2.0-alpha.0` pour les règles tierces qui lisent
ou produisent des annotations, pour les compositions qui utilisent une règle
des points de suspension sans le preset de l’Imprimerie nationale, et pour le
code qui lit `RuleDefinition.exceptions` ; seule la règle d’espace initiale des
points de suspension change de sortie, comme le détaille le
[`CHANGELOG`](../CHANGELOG.md).

Elle a été publiée le 20 octobre 2026, sur autorisation explicite, par la
[release `v0.2.0-alpha.1`](https://github.com/orthotypography/orthotypography/releases/tag/v0.2.0-alpha.1), préversion
ciblant `05da77a`. La publication JSR est restée bloquée lors des deux premières
exécutions du workflow, annulées ; la troisième a trouvé la version déjà
présente sur JSR, a publié sur npm et a vérifié les deux registres
([workflow](https://github.com/orthotypography/orthotypography/actions/runs/39381650708)). npm la sert sous `latest`, avec une
attestation de provenance. [`RELEASING.md`](../RELEASING.md) consigne cet
incident. Aucun essai dans un éditeur n’accompagne cette publication.

### Version `0.2.0-alpha.0` publiée

Cette préversion ouvre la ligne `0.2`, qui rompt la compatibilité avec
`0.1.0-alpha.3` : interface des règles sur la suite logique, contrat des
résultats, presets compilés et locales, erreurs typées et messages codés. Elle
réunit les étapes 1 à 5 de la [revue d’architecture](revue-architecture-v0.1.md)
(issues [nº 19](https://github.com/orthotypography/orthotypography/issues/19) à
[nº 21](https://github.com/orthotypography/orthotypography/issues/21) et
[nº 23](https://github.com/orthotypography/orthotypography/issues/23) à
[nº 27](https://github.com/orthotypography/orthotypography/issues/27), closes),
ainsi que les corrections des anomalies
[nº 30](https://github.com/orthotypography/orthotypography/issues/30),
[nº 31](https://github.com/orthotypography/orthotypography/issues/31),
[nº 32](https://github.com/orthotypography/orthotypography/issues/32),
[nº 36](https://github.com/orthotypography/orthotypography/issues/36),
[nº 54](https://github.com/orthotypography/orthotypography/issues/54),
[nº 59](https://github.com/orthotypography/orthotypography/issues/59),
[nº 63](https://github.com/orthotypography/orthotypography/issues/63) et
[nº 66](https://github.com/orthotypography/orthotypography/issues/66). Les
sorties des règles intégrées sont inchangées hors de ces corrections ; le
[`CHANGELOG`](../CHANGELOG.md) détaille les ruptures. Le numéro de préversion
laisse aux intégrations le temps d’adopter ce contrat et de le valider dans les
éditeurs avant une version `0.2.0`.

Elle a été publiée le 19 octobre 2026, sur autorisation explicite, par la
[release `v0.2.0-alpha.0`](https://github.com/orthotypography/orthotypography/releases/tag/v0.2.0-alpha.0),
préversion ciblant `ea17be8`. Le workflow de publication a dû être relancé deux
fois : la publication JSR est d’abord restée bloquée, puis a abouti après
annulation et relance ; la publication npm a ensuite échoué, la configuration de
publication de confiance du dépôt transféré ayant expiré faute d’avoir servi.
Recréée, elle a permis la publication npm à la relance suivante. Le
[workflow](https://github.com/orthotypography/orthotypography/actions/runs/39264104260)
a vérifié la présence de la version sur JSR et sur npm ; npm la sert sous
`latest`, avec une attestation de provenance émise depuis
`orthotypography/orthotypography`. Aucun essai dans un éditeur n’accompagne
cette publication. [`RELEASING.md`](../RELEASING.md) consigne ces deux
incidents.

La version `0.1.0-alpha.3` réunissait les PR fusionnées depuis
`0.1.0-alpha.2`, dont la publication npm de confiance sans jeton
([nº 14](https://github.com/orthotypography/orthotypography/pull/14)) et la
publication de toute version `0.x` sous le tag npm `latest`
([nº 17](https://github.com/orthotypography/orthotypography/pull/17)). La
version npm porte une attestation de provenance émise par la publication de
confiance.

Les intégrations sont passées au cœur `0.2.0-alpha.0` publié et publient
leurs propres préversions `0.2.0-alpha.0` (PR nº 15 à 18 des intégrations) ;
leur avancement et la validation réelle dans Google Docs sont suivis dans la
[feuille de route des intégrations](https://github.com/orthotypography/orthotypography-integrations/blob/main/docs/roadmap.md).

## Passage à Node.js

L’équipe de Deno a annoncé le 9 octobre 2026, en rejoignant Cloudflare, qu’elle
maintiendrait le runtime un an par des versions correctives mensuelles, puis
cesserait de le développer. Le dépôt quitte donc Deno pour Node.js, sur le
modèle de `greek-conversion` (`1.0.0-rc.7`). Le paquet publié n’en dépend pas :
`src/` n’utilise aucune API de runtime.

- **Fusionné** le 6 décembre 2026 : [PR nº 92](https://github.com/orthotypography/orthotypography/pull/92) (`90fa924`).
  `package.json` et `jsr.json` remplacent `deno.json` ; tests sur `node:test`,
  types vérifiés par TypeScript (`erasableSyntaxOnly`, `src/` sans types
  Node.js), formatage par dprint au style de Deno, lint par oxlint avec les
  règles recommandées de `deno lint`, documentation de l’API vérifiée par
  TypeDoc, paquet npm compilé par TypeScript au lieu de dnt, workflows CI et de
  publication sans Deno. Node.js 24 sert au développement ; 22.18 est le
  minimum, premier à exécuter TypeScript sans option.
- **Validé hors ligne** : les 276 tests de `main` passent sous Node.js 22 comme
  sous Deno 2.9.6 ; le paquet npm compilé depuis le tag `v0.2.0-alpha.1` a les
  mêmes déclarations et le même JavaScript que la version publiée, au module de
  polyfill de dnt près.
  L’essai à blanc JSR (`npm run jsr:check`) réussit. L’outil `jsr` 0.14.3
  télécharge par défaut Deno 2.6.7, dont le contrôle des types lents rejette
  `ERROR_CODES` ; `scripts/jsr.ts` lui fait donc exécuter le binaire de la
  dépendance de développement `deno`, épinglée en 2.9.6. Deno ne subsiste plus
  que comme moteur de la publication JSR.
- **Points ouverts** : la publication JSR reste tributaire de Deno et de JSR,
  dont l’avenir est lié à celui de Deno ; les valeurs absolues de
  [`performances-v0.1.md`](performances-v0.1.md) restent des mesures Deno.
  Le seuil manuel de 2,6 par doublement, dépassé sous Node.js 22 et 24 par du
  bruit (2,7 à 3,0 en exécution unique), est remplacé par un test automatique
  (« Mesures de performance » ci-dessous). Aucune publication n’accompagne ce
  changement.

## Mesures de performance

Plan retenu le 6 décembre 2026, sur le modèle de `greek-conversion` (dossier
`bench/` et `tests/scaling_test.ts`), une PR par étape :

1. **Croissance vérifiée par la CI** — implémenté, à valider en revue
   ([PR nº 93](https://github.com/orthotypography/orthotypography/pull/93)). `tests/performance/scaling_test.ts`, exécuté par `npm test`
   après les autres tests et seul, mesure chaque cas de `npm run bench --
   --scaling` sur deux entrées dans un rapport 16, en temps processeur, et
   échoue au-delà d’un rapport 64 (linéaire : 16 ; quadratique : 256), après
   trois mesures. Les cas sont partagés avec le benchmark
   (`tests/support/scaling.ts`). Un témoin vérifie qu’une règle quadratique est
   détectée. Rejoué sur `05da77a` (`0.2.0-alpha.1`, avant la PR nº 85), le
   test signale `applyTextChanges` (rapport 156) et rien d’autre.
2. **Comparaison de versions dans un même processus** : `main` et une branche,
   ordre alterné, copie témoin (A/A), au lieu d’une comparaison à
   `performances-v0.1.md`.
3. **Coût par appel court** : un paragraphe court seul coûte environ 180 µs
   sous Node.js 22, dont environ 57 µs fixes par appel, contre environ 80 µs
   par paragraphe dans un long texte ; les intégrations appellent le cœur par
   paragraphe ou par nœud.
4. **Taille des bundles** : n’importer que `applyTextChanges` embarque 54 Ko
   minifiés (15 Ko compressés), catalogue et règles compris ; le paquet npm ne
   déclare pas `sideEffects: false`. Toute correction touche le paquet publié.
5. **Corpus réel** pour les mesures, après la PR nº 90 ; comparaison de
   runtimes (Node.js, Deno, Bun) et nouvelle référence sous Node.js.

## Prochaines tâches proposées

1. **Validation réelle de `0.2.0-alpha.1` et retours des intégrations.** Les
   intégrations rejouent sur la version publiée le scénario Google Docs du
   19 octobre ; jusque-là, la ligne `0.2` n’a de validation réelle que sur le
   commit de développement `ae78ecd` et, sans rapport versé, sur
   `0.2.0-alpha.0`. Depuis le 20 octobre, l’adaptateur Google Docs est
   développé hors du dépôt des intégrations : son point d’entrée a quitté le
   `main` du SDK, retrait préparé en `0.3.0-alpha.0` et non publié. Les retours
   décident des ajustements avant `0.2.0` ; toute rupture supplémentaire doit
   être regroupée avant `0.2.0`.
2. **Préalables à l’extension du catalogue.** L’audit du cœur du 20 octobre
   2026 juge l’architecture saine et les performances linéaires, mais relève
   quatre préalables à un ajout de règles en volume :
   - messages d’espacement qui distinguent espace manquante, de mauvaise nature
     ou en trop ([nº 79](https://github.com/orthotypography/orthotypography/issues/79), [PR nº 86](https://github.com/orthotypography/orthotypography/pull/86), en revue ;
     rupture mineure pour les hôtes qui traduisent par `messageId`, à regrouper
     dans la prochaine préversion) ;
   - application des changements en une passe par segment
     ([nº 80](https://github.com/orthotypography/orthotypography/issues/80), [PR nº 85](https://github.com/orthotypography/orthotypography/pull/85), en revue) ;
   - conception d’une couche d’écriture de règles, validée par la migration de
     règles existantes sans changement de sortie ([nº 82](https://github.com/orthotypography/orthotypography/issues/82)) ;
   - corpus de référence brut et attendu, relu à la main, pour mesurer les faux
     positifs ([nº 83](https://github.com/orthotypography/orthotypography/issues/83)).
3. **Extension du catalogue par lots.** Stratégie retenue le 20 octobre 2026 à
   la suite de l’audit : une génération assistée par agent, mais par lots
   bornés issus d’un dépouillement relu, et non une implémentation exhaustive
   corrigée après coup.
   - Le dépouillement est étendu domaine par domaine dans une version v0.4,
     relue avant tout code ([nº 84](https://github.com/orthotypography/orthotypography/issues/84)).
   - Chaque lot de 5 à 10 règles est une PR ciblée issue d’un domaine du
     dépouillement. Toute nouvelle règle naît en `lint`, hors preset, avec sa
     fiche, ses exceptions, ses tests positifs, négatifs, protégés et
     inter-nœuds, et sa ligne de matrice. Critères mécaniques :
     `npm run check`, `npm test` (dont le test de croissance linéaire,
     `tests/performance/scaling_test.ts`, où chaque lot ajoute au besoin un
     cas qui sollicite ses règles), aucune proposition
     sur le texte attendu du corpus, idempotence.
   - L’admission au preset est une décision explicite, consignée ici, après
     passage sur le corpus et, pour les règles qui modifient le texte, un
     scénario d’intégration. Les règles sémantiques restent documentaires ou en
     `manual-review`.
   - Les lots s’accumulent dans des préversions sans toucher au preset ; une
     préversion admet ensuite d’un coup les règles validées, pour que les
     intégrations testent un seul changement de comportement.
   - Ordre proposé par l’audit : abréviations à forme fixe et appels de note,
     puis tirets d’incise une fois leur classificateur conçu, puis dates et
     heures.
4. **Cohérence documentaire et linguistique.** Achevée le 20 octobre 2026.
   `CONTRIBUTING.md` et `RELEASING.md` ont été traités dans les PR
   [nº 15](https://github.com/orthotypography/orthotypography/pull/15) et
   [nº 14](https://github.com/orthotypography/orthotypography/pull/14) ; les
   descriptions et les exceptions du catalogue, prose et non données, sont
   désormais en anglais. Restent en français, comme données : les exemples
   linguistiques des règles et des tests, les titres des sources, les citations
   de la source dans les commentaires et les textes destinés aux documents de
   `docs/` (en-têtes de la matrice, rapport de mise à jour ISO 4217). Les
   commandes documentées correspondent au manifeste courant.
5. **Matrice de couverture.** Première version achevée dans
   [`matrice-couverture-in-2002-v0.1.md`](matrice-couverture-in-2002-v0.1.md).
   Son tableau est généré par `npm run matrix` et vérifié par
   `npm run check` ; la prose et l’en-tête restent rédigés à la main
   ([nº 28](https://github.com/orthotypography/orthotypography/issues/28)).
6. **Extension atomique des règles (historique).** Le modèle révisé de l’issue
   [nº 21](https://github.com/orthotypography/orthotypography/issues/21) est
   en place, comme les annotations déclarées de l’issue
   [nº 22](https://github.com/orthotypography/orthotypography/issues/22) ; les
   nouvelles règles s’écrivent dans ce modèle, selon la stratégie par lots de
   la tâche 3. L’interdiction des points de suspension
   après `etc.` et `space.after.comma` ont été fusionnées dans les PR
   [nº 2](https://github.com/orthotypography/orthotypography/pull/2) et
   [nº 3](https://github.com/orthotypography/orthotypography/pull/3). Les
   prescriptions suivant le point et la ponctuation haute ont reçu des
   identifiants documentaires autonomes dans la
   [PR nº 4](https://github.com/orthotypography/orthotypography/pull/4). La
   [conception des points de suspension](points-de-suspension-v0.1.md), fusionnée
   dans la [PR nº 5](https://github.com/orthotypography/orthotypography/pull/5),
   fixe le choix de glyphe, les fonctions d’espacement, les protections et le
   découpage recommandé, sans ajouter de comportement exécutable. La
   [spécification du groupement des chiffres](groupement-chiffres-v0.1.md),
   fusionnée dans la
   [PR nº 6](https://github.com/orthotypography/orthotypography/pull/6),
   stabilise ensuite la transposition Unicode et borne un premier lint aux
   mesures, pourcentages et monnaies classifiés. La règle reste hors preset,
   sans correction automatique ; les quantités autonomes et les autres règles
   numériques demeurent exclues. La PR
   [nº 7](https://github.com/orthotypography/orthotypography/pull/7) atomise
   ensuite l’exécution des espaces suivant les quatre signes de ponctuation
   haute sous leurs identifiants documentaires propres. Elle conserve l’ordre,
   les protections et les sorties du preset ; seule la provenance des
   diagnostics et des changements est affinée. La
   [PR nº 8](https://github.com/orthotypography/orthotypography/pull/8)
   a catalogué le glyphe et les trois fonctions d’espacement des points de
   suspension. Cette première tranche reconnaissait les deux représentations
   et diagnostiquait seulement les trois points ASCII de fonction finale ou
   initiale certaine, sans corriger le glyphe ni les espaces.
   La [PR nº 10](https://github.com/orthotypography/orthotypography/pull/10)
   a fusionné la tranche H : correction atomique `...` → `…` pour les fonctions
   `final` et `initial` certaines, en mode explicite `fix`. Le mode par défaut
   reste `lint` et l’export de reconnaissance demeure un alias du même objet.
   La [PR nº 11](https://github.com/orthotypography/orthotypography/pull/11)
   a ensuite fusionné la tranche I : `punctuation.ellipsis.initial.space-after`
   diagnostique par défaut l’absence d’espace après `…` au début structurel
   certain, puis insère `U+0020` en mode `fix` explicite. Ces deux règles
   restent hors du preset ; elles sont publiées dans `0.1.0-alpha.3`. `...Suite` demeure
   exclu par le classificateur actuel. La règle
   `punctuation.ellipsis.final.no-space-before` reste documentaire : les
   ellipses finales certaines sont déjà collées à la lettre précédente,
   tandis que `Alors ...` n’a pas de fonction établie.
7. **Stabilité du contrat d'intégration.** Les issues [nº 26](https://github.com/orthotypography/orthotypography/issues/26) et
   [nº 27](https://github.com/orthotypography/orthotypography/issues/27), closes, en ont été le premier chantier ; les anomalies
   [nº 63](https://github.com/orthotypography/orthotypography/issues/63) et
   [nº 66](https://github.com/orthotypography/orthotypography/issues/66), remontées par les intégrations, sont corrigées. Examiner les besoins remontés par les
   adaptateurs sans transférer leurs contraintes natives dans le cœur. Toute
   évolution publique doit avoir des tests de contrat et une stratégie explicite
   de compatibilité et de versionnement.

## Pilotage et passation

Le chat Core porte les décisions typographiques et le contrat du moteur. La
coordination arbitre les dépendances et les publications avec les intégrations.
Chaque réalisation reçoit une issue délimitée : objectif, source, périmètre,
critères d'acceptation, validations et dépendances. Ajouter ici les liens vers
les issues et PR lorsqu'elles existent, sans inventer de numéro.

Après une fusion ou une publication, actualiser l'état et ses preuves. Une PR
fusionnée, une CI réussie et une version disponible dans les registres sont des
étapes distinctes. Les fichiers `AGENTS.md` portent les consignes stables ;
cette feuille porte l'état et les prochaines décisions.

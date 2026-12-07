# Plan de développement — MineCraft Web

Feuille de route du clone voxel (benchmark Qwen4 35B A3B), découpée en **5 lots** (= phases).
Chaque lot a son dossier : un ticket `.md` par unité de travail + un fichier de suivi `SUIVI.md`.

## Découpe

| Lot | Dossier | Thème | Tickets | Dépend de |
|-----|---------|-------|---------|-----------|
| 1 | `lot1-survie/` | Survie : santé, dégâts, noyade, mort | 4 | — |
| 2 | `lot2-objets-minage/` | Casse progressive, drops, inventaire, outils, craft | 5 | lot 1 |
| 3 | `lot3-monde-riche/` | Biomes, minerais, nouveaux blocs, four, ruines | 5 | lot 2 |
| 4 | `lot4-lumiere/` | Propagation de lumière + torches | 2 | lots 2 et 3 |
| 5 | `lot5-vie-polish/` | Mobs, sons, polish, confort | 5 | lot 4 |

L'ordre des lots n'est pas arbitraire :

- les torches (lot 4) exigent du charbon (lot 3) et des bâtons (lot 2) ;
- les zombies (lot 5) exigent le moteur de lumière (lot 4) pour savoir où spawner ;
- la nourriture (lot 5) exige les mobs (lot 5) et la santé (lot 1) ;
- l'inventaire (lot 2) est le prérequis de tout le restant (outils, craft, drops).

## Prérequis transversal (P0 — avant T1-01)

⚠️ La suite de tests réside dans `/tmp/mcw_test.js` et `/tmp/mcw_game_bug.js` :
**répertoire volatile**. Avant tout ticket :

1. copier la suite dans le dépôt (dossier `tests/`, avec un lanceur `node tests/run.js`) ;
2. vérifier qu'elle est verte (34 tests) ;
3. chaque ticket suivant doit l'étendre (tests de régression obligatoires).

## Contraintes (non négociables)

- **un seul fichier** `index.html` (pas de build, pas de serveur) ;
- seule dépendance externe : **Three.js r128** via CDN ;
- textures, modèles et sons **100 % procéduraux** (aucun asset externe) ;
- les tests existants doivent rester verts à chaque lot ;
- UI, JOURNAL et tickets en **français**.

## Conventions de travail

- **Statuts** : `À faire` → `En cours` → `Terminé` (ou `Bloqué`, avec note dans le `SUIVI.md`).
- **1 ticket = au moins 1 commit**, message : `lotN: Tn-mm — <titre du ticket>`.
- Un ticket n'est `Terminé` que si : critères d'acceptation cochés, tests de régression
  ajoutés et verts, statut mis à jour dans le `SUIVI.md` du lot **et** dans l'en-tête du ticket.
- Un lot se termine par : mise à jour de `JOURNAL.md` (nouvelle section), push sur `main`
  (déploiement GitHub Pages automatique), vérification de l'URL live.
- Les décisions de conception tranchées dans un ticket sont recopiées dans ses
  « Notes techniques » pour rester traçables.

## Registre des IDs de blocs

Utilisés aujourd'hui : 0 air, 1 herbe, 2 terre, 3 pierre, 4 sable, 5 bois, 6 feuilles,
7 eau, 8 planches, 9 briques. (Le « lit de roche » est la pierre indestructible en `y=0`.)

Réservés — à créer dans l'ordre des lots :

| ID | Bloc | Créé par |
|----|------|----------|
| 10 | Établi | T2-05 |
| 11 | Pierre pavée | T3-03 |
| 12 | Neige | T3-03 |
| 13 | Minerai de charbon | T3-02 |
| 14 | Minerai de fer | T3-02 |
| 15 | Minerai d'or | T3-02 |
| 16 | Minerai de diamant | T3-02 |
| 17 | Verre | T3-03 |
| 18 | Four | T3-04 |
| 19 | Torche | T4-02 |
| 20 | Lit | T5-05 |

Les **items** (bâton, charbon, lingots, outils, viande…) vivent hors du registre `BLOCKS`,
dans un namespace propre (cf. T2-04).

## Démarrer un lot

1. Lire le `SUIVI.md` du lot (état, dépendances).
2. Prendre le premier ticket `À faire` dont les dépendances sont `Terminé`.
3. Le passer `En cours`, implémenter, tester, passer `Terminé`, committer, pousser.
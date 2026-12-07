# T2-05 — Craft : établi et recettes

> Lot 2 — Objets et minage · Priorité : **haute** · Taille : **grosse** · Dépend de : T2-03, T2-04 · Statut : `À faire`

## Objectif

Permettre de fabriquer : craft 2×2 dans l'inventaire, craft 3×3 à un **établi**
(nouveau bloc, ID 10), avec une liste de recettes fixe et lisible.

## Périmètre

- **Établi** (bloc ID 10, tuiles atlas : dessus hachuré, côtés outils, face avant) :
  - recette : 4 planches → 1 établi (craft 2×2) ;
  - se pose comme un bloc solide ;
  - clic droit (main vide ou outil) → ouvre l'UI de craft 3×3.
- **UI de craft** : grille d'ingrédients + slot de résultat ;
  - dans l'inventaire : grille 2×2 ; à l'établi : grille 3×3 ;
  - glisser/déposer des stacks dans la grille (clic, comme T2-03) ;
  - le résultat se récupère d'un clic (consomme les ingrédients, ajoute le produit).
- **Moteur de recettes** : liste déclarative `{ pattern, result, count }`,
  reconnaissance par forme (pas par position exacte — un pattern en L doit matcher
  toutes ses rotations/reflets, comme Minecraft).
- **Recettes initiales** :

  | Produit | Recette |
  |---------|---------|
  | Bâton ×4 | 2 planches (vertical) |
  | Établi | 4 planches (2×2) |
  | Pioche bois | 3 planches + 2 bâtons |
  | Pioche pierre | 3 pierre + 2 bâtons |
  | Pioche fer | 3 lingot de fer + 2 bâtons *(lingots : lot 3, recette verrouillée tant que non craftables)* |
  | Hache / pelle (bois, pierre, fer) | idem en forme hache/pelle |
  | Torche ×4 | 1 charbon + 1 bâton *(recette présente, verrouillée jusqu'au lot 4)* |

- Les items non-blocs (bâton, charbon, lingots) vivent dans le namespace `ITEMS` (T2-04).

## Hors périmètre

- Recettes avec forme complexe (escaliers, murs), crafting en placement direct dans le monde.

## Critères d'acceptation (« Done when »)

- [ ] 4 planches craftées → 1 établi, plaçable au monde.
- [ ] Clic droit sur l'établi → UI 3×3 ; dans l'inventaire → UI 2×2.
- [ ] « 2 planches verticales » → 4 bâtons, indépendamment de la colonne utilisée.
- [ ] Ingrédients insuffisants → le résultat n'apparaît pas / le craft est refusé.
- [ ] Recettes verrouillées (torche, pioche fer) visibles mais non craftables tant
      que le matériau n'existe pas.

## Notes techniques

- Le moteur de recettes doit être une fonction pure `matchRecipe(grid) -> result|null`
  pour être testé facilement en Node.
- L'UI craft réutilise les composants de l'inventaire (T2-03) : même rendu de stacks.

## Tests attendus

- `matchRecipe` : formes, rotations/reflets, absence de faux positifs.
- Craft réel : consommation des ingrédients, ajout du produit, refus si insuffisant.
- Placement + interaction de l'établi (clic droit → état « crafting 3×3 ouvert »).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
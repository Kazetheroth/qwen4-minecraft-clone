# T4-01 — Moteur de lumière (propagation)

> Lot 4 — Lumière · Priorité : **haute** · Taille : **grosse** · Dépend de : — · Statut : `À faire`

## Objectif

Remplacer l'éclairage « tout est également éclairé » par une lumière crédible :
le soleil éclaire la surface, les grottes sont noires, la lumière s'atténue
progressivement autour des obstacles — et les futures torches (T4-02) s'y brancheront.

## Périmètre

- **Données** : par chunk, un `Uint8Array` de lumière (16×16×64 = 16 Ko/chunk,
  acceptable) encoding `max(skylight, blocklight)` en 0-15. Deux canaux distincts
  sont possibles (skylight + blocklight séparés) — décision : **un seul canal
  `max()`** pour la simplicité, sauf si un besoin de couleurs séparees apparaît.
- **Skylight** : colonnes verticales à 15 depuis le toit du monde jusqu'au premier
  bloc opaque ; sous un surplomb, la lumière redescend par propagation latérale
  (BFS) avec atténuation de 1 par bloc.
- **Blocklight** : BFS depuis les émetteurs (torches, futur feu) avec atténuation
  de 1 par bloc — **réutiliser le pattern des vagues de l'eau**
  (`updateWaterFlow`/`canFlowInto` : file d'attente, budget par frame, propagation
  inter-chunks via `markNeighborDirty`).
- **Recalcul** : poser/casser un bloc → mise à jour locale de la lumière
  (recalcul BFS de la zone affectée, comme `disturbWater`) ; les chunks voisins
  sont mis à jour aux frontières.
- **Rendu** : `buildChunkMesh()` multiplie la luminosité de sommet par le niveau
  de lumière (courbe type `light/15`, integrée avec la table AO existante
  `AO_TABLE` et les `shade` des faces). Les meshes eau gardent leur matériau
  séparé (lumière appliquée de la même façon).
- **Nuit** : le skylight reste à 15 la nuit (décision : simplification — la nuit
  est déjà assombrie par `updateSky` ; faire baisser le skylight la nuit est une
  option ultérieure).

## Cas particuliers

- L'eau et l'air laissent passer la lumière (opaque = solides sauf eau/air/verre ?
  décision : verre laisse passer, eau laisse passer avec atténuation 1 par bloc
  optionnelle — au premier jet : eau = transparente stricte).
- Feuilles : laissent passer partiellement ? Décision : opaques pour la lumière
  (simplicité), à affiner si le rendu le demande.
- Chunks non chargés : pas de propagation (règle déjà établie pour l'eau).

## Hors périmètre

- Lumière colorée, smoothly lighting par maillage greedy, smooth light inter-chunks
  raffiné, fire asymétrique.

## Critères d'acceptation (« Done when »)

- [ ] La surface est éclairée à 15 ; une grotte profonde est à 0 (noire).
- [ ] L'entrée d'une grotte montre un dégradé luminescent (pas de cube dur).
- [ ] Poser un bloc à la lumière change le maillage du chunk et des voisins
      (re-calcul visible immédiatement).
- [ ] Casser un bloc éclairé met à jour la lumière autour.
- [ ] FPS stable avec RENDER_DIST=4 (mesure avant/après à noter dans le SUIVI).
- [ ] Mémoire : +16 Ko/chunk assumé (16 chunks en rendu ≈ 256 Ko, négligeable).

## Notes techniques

- La propagation inter-chunks est le point délicat : prévoir une file de
  « sources de lumière frontier » persistante entre frames (même structure que
  les vagues d'eau).
- Le maillage doit re-devenir dirty sur changement de lumière (`markNeighborDirty`
  existe déjà pour les mods de blocs).

## Tests attendus

- Colonne de skylight : 15 au-dessus du terrain, décroissant sous un surplomb.
- Grotte scellée : lumière 0 ; après « cassage » d'un bloc vers l'extérieur :
  la lumière entre et se propage (BFS).
- Atténuation : source à 15 → 0 à 15 blocs, monotone.
- Budget : une pose de bloc déclenche au plus N recalculs par frame (test de
  non-régression perf, pattern du budget existant).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
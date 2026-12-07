# T4-02 — Torches

> Lot 4 — Lumière · Priorité : **moyenne** · Taille : **petite** · Dépend de : T4-01, T2-05, T3-02 · Statut : `À faire`

## Objectif

Le source de lumière portable : une torche craftable (charbon + bâton) qui éclaire
grottes et bases nocturnes — et qui rend les zombies du lot 5 capricieux.

## Périmètre

- **Bloc torche (ID 19)** : non solide (le joueur traverse), rendu en petit volume
  (bâtonnet ~0,2×0,6×0,2 + pointe émissive) — géométrie custom dans le maillage du
  chunk, ou mesh dédié posé sur la position (décision : mesh dédié, plus simple à
  caser que le maillage de chunk).
- **Craft** : 1 charbon + 1 bâton → 4 torches (la recette existe déjà dans la liste
  T2-05, verrouillée jusqu'ici — la déverrouiller).
- **Placement** : clic droit sur une face valide → la torche occupe la case air
  adjacente ; règle de support (décision simplifiée : toute case air colle à un
  bloc solide, peu importe la face) ; impossible si la case reste de l'eau ?
  décision : l'eau bloque le placement (la torche « s'éteindrait »).
- **Lumière** : blocklight 14 à la position de la torche, injectée dans le moteur
  T4-01 (BFS) ; la pointe émissive est rendue en couleur claire non éclairée
  (matériau `emissive` ou simply couleur 1.0).
- **Casse** : clic gauche → la torche drop elle-même (item), la lumière se
  recalcule (retour à l'obscurité progressive).
- **Annulation** : si le bloc support est cassé, la torche tombe/drop (décision :
  elle drop immédiatement, pas de gravité d'entité).

## Hors périmètre

- Torches murales orientées, extinction par la pluie, feux (campfire),
  lumière dynamique type point-light Three.js (coûteux — on reste en lumière
  de sommet).

## Critères d'acceptation (« Done when »)

- [ ] Torche craftable (1 charbon + 1 bâton → 4).
- [ ] Plaçable dans n'importe quelle case air collée à un bloc solide ;
      le joueur la traverse (non solide).
- [ ] Une grotte sombre éclairie par une torche montre un halo de lumière
      de ~14 blocs de rayon, avec atténuation.
- [ ] Casser la torche la fait drop et éteindre la lumière.
- [ ] Casser le bloc support fait drop la torche.

## Notes techniques

- Le maillage « non cube » (bâtonnet) peut se faire avec les helpers de géométrie
  existants ou un petit `BoxGeometry` séparé positionné au chargement du chunk.
- L'injecteur de lumière doit s'intégrer à la file BFS de T4-01
  (`addLightSource(x,y,z,14)`).

## Tests attendus

- Placement : case air valide → torche posée ; case d'eau → refus ; case sans
  voisin solide → refus.
- `solidAt`/`collidesAt` : la torche n'est pas solide.
- Lumière : valeur 14 autour de la torche, 0 à 15 blocs (BFS T4-01).
- Casse → drop + retrait de la source lumineuse (la lumière retombe à 0).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
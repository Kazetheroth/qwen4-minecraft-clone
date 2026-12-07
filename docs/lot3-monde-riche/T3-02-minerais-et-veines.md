# T3-02 — Minerais et veines

> Lot 3 — Monde riche · Priorité : **haute** · Taille : **moyenne** · Dépend de : T2-04 · Statut : `À faire`

## Objectif

Enterrer du value sous terre : charbon, fer, or et diamant en veines, selon la profondeur.

## Périmètre

- 4 blocs de minerai (IDs 13-16) : texture = tuile pierre + blobs colorés
  (charbon noir, fer beige, or jaune, diamant cyan), solides, dures (2-3 s à la main).
- **Génération en veines** par chunk, aléatoire mais déterministe
  (`hashStr(graine + cx + cz + y + z)` ou PRNG mulberry32 amorcé par position) :
  - bandes de profondeur (monde HEIGHT=64, mer à 26) :

    | Minerai | Bande y | Fréquence | Taille de veine |
    |---------|---------|-----------|-----------------|
    | Charbon | 5-55 | fréquente | 4-10 blocs |
    | Fer | 3-45 | moyenne | 3-7 blocs |
    | Or | 1-24 | rare | 2-5 blocs |
    | Diamant | 1-14 | très rare | 1-4 blocs |

  - une « graine de veine » par chunk/bande, puis propagation en random walk
    (voisins 6-dir) pour former des amas, pas des blocs éparpillés ;
  - remplacement **pierre uniquement** ; jamais `y=0` (lit de roche), jamais dans l'eau.
- **Drops** (règles T2-04) : charbon → item « charbon » ; fer/or/diamant → le bloc
  lui-même (fusion au four en T3-04) ; niveau de pioche requis :
  charbon ≥ bois, fer ≥ pierre, or/diamant ≥ fer. Sans le bon outil : casse possible, 0 drop.
- Interplay grottes : les veines peuvent longer les grottes (existant `caveAt`) —
  pas de traitement spécial, la règle « remplacer pierre seulement » suffit.

## Hors périmètre

- Minerai en surface, géodes, spawners de mobs sur minerais.

## Critères d'acceptation (« Done when »)

- [ ] Des veines denses en charbon apparaissent entre y=5 et y=55.
- [ ] Le diamant n'existe qu'en dessous de y=14 et reste très rare.
- [ ] Les minerais forment des amas contigus (pas du scatter isolé).
- [ ] Déterminisme : même graine → même distribution (test comparatif deux passes).
- [ ] Lit de roche (y=0) intact ; aucun minerai dans l'eau.
- [ ] Sans pioche adaptée : bloc cassé mais aucun drop.

## Notes techniques

- La génération doit rester dans le budget ms par chunk de `updateWorld()` :
  le random walk se fait à la génération du chunk, pas en différé.
- Tester avec des chunks dédiés (pattern du harnais Node existant).

## Tests attendus

- Comptage par bande : 0 diamant au-dessus de y=14 sur N chunks ; charbon présent.
- Contiguïté : au moins X % des blocs de minerai ont un voisin minerai.
- Déterminisme : deux générations identiques bit à bit.
- Règles de drop par niveau de pioche (via `breakTime`/table de drop de T2-04).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
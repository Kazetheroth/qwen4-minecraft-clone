# T3-03 — Nouveaux blocs et tuiles

> Lot 3 — Monde riche · Priorité : **moyenne** · Taille : **moyenne** · Dépend de : T3-02 · Statut : `À faire`

## Objectif

Étendre le registre `BLOCKS` et l'atlas : pierre pavée, neige, verre — et brancher
la table de drops (pierre → pierre pavée).

## Périmètre

- **Pierre pavée (cobblestone, ID 11)** : la pierre minée drop de la pierre pavée
  (pas de la pierre) — modification de la table de drop introduite par T2-01/T2-04.
  La pierre pavée se recrafte ? Non : elle est seulement obtenue par minage.
- **Neige (ID 12)** : bloc blanc ; généré en couche de surface dans le biome froid
  (T3-01) ; drop à main nue (dureté 0,2 comme la neige Minecraft) ; tuile neige procédurale.
- **Verre (ID 17)** : **transparent** — comportement spécial dans le maillage :
  - les faces entre deux verre ne sont pas émises (culling comme air↔air) ;
  - le verre ne cache pas les faces des blocs voisins (il est traitée comme transparent
    dans `culls()` — attention : `culls()` renvoie actuellement true pour tout sauf
    air/eau, il faudra une notion « transparent » distincte de « non solide ») ;
  - obtenu **uniquement** par fusion de sable au four (T3-04) ; drop : rien quand
    cassé (le verre casse sans rien récupérer — règle Minecraft).
- **Atlas** : nouvelles tuiles à partir de l'index 11 (pierre pavée, neige, verre) ;
  vérifier que les UV existants ne débordent pas (taille d'atlas à adapter :
  passage de 4×4 à 8×8 tuiles si nécessaire — `buildAtlas()`/`makeTile()`).
- Les 4 blocs de minerai (T3-02) utilisent aussi cet atlas étendu.

## Hors périmètre

- Verre coloré, panneau de verre,-half slabs (demi-blocs) : la structure `FACES`
  suppose des cubes entiers, les demi-blocs sont un chantier à part.

## Critères d'acceptation (« Done when »)

- [ ] Miner de la pierre → drop « pierre pavée », plaçable et texturée.
- [ ] La neige apparaît en surface dans le biome froid et se casse à main nue.
- [ ] Le verre est transparent, les faces verre-verre sont cullées, les faces
      verre-terre sont visibles.
- [ ] Casser du verre ne drop rien.
- [ ] L'atlas étendu n'introduit aucune régression visuelle (tests mesh existants verts).

## Notes techniques

- Introduire dans `BLOCKS` un champ `transparent: true` (verre) distinct de `solid` ;
  adapter `culls()` et `buildChunkMesh()` en conséquence (le mesh eau garde sa
  gestion séparée).
- Le mesh transparent du verre peut réutiliser le matériau eau (transparence/tri)
  ou un matériau dédié avec une opacity ~0,3.

## Tests attendus

- Table de drop : pierre → pierre pavée.
- Maillage : chunk de verre plein → seules les faces externes sont émises ;
  chunk verre+terre → faces internes verre/terre émises.
- Neige : dureté faible, drop à main nue.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
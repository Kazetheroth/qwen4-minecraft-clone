# T3-01 — Biomes

> Lot 3 — Monde riche · Priorité : **haute** · Taille : **grosse** · Dépend de : — · Statut : `À faire`

## Objectif

Diversifier le terrain avec des biomes déterministes : plaine, forêt, désert, biome froid.

## Périmètre

- Deux champs de bruit supplémentaires (réutiliser `fbm2`, fréquences et décalages
  différents, dérivés de la graine) : **température** et **humidité**.
- Fonction pure `biomeAt(wx, wz) -> { id, temp, humidity }` avec 4 biomes :

  | Biome | Température | Humidité | Surface | Végétation |
  |-------|------------|----------|---------|------------|
  | Plaine | toute | moyenne | herbe/terre | arbres rares |
  | Forêt | douce | haute | herbe/terre | arbres denses |
  | Désert | chaude | basse | sable (2-4 blocs) sur pierre/terre | cactus |
  | Froid (neige) | froide | toute | herbe + couche de neige (T3-03) | arbres rares |

- `generateChunkData()` devient sensible au biome : bloc de surface, densité/essence
  d'arbres (le hash déterministe existant est modulé par la densité du biome),
  cactus (2-3 blocs de « cactus » — tuile verte épineuse, non solide ? décision :
  solide, dégât au contact optionnel lot 5 — ici : simple bloc décoratif solide).
- `terrainHeight()` **inchangé** : les biomes ne modifient que la décoration,
  ce qui préserve la déterminisme et les tests existants.
- Option (si le budget maillage le permet) : teinte de l'herbe par biome via la
  couleur de sommet existante (pipeline AO déjà en place).

## Hors périmètre

- Marais, taïga, champignons, météo (pluie/orage), arbres « essence » multiples
  au-delà de bois/sergle (uniquement densité).

## Critères d'acceptation (« Done when »)

- [ ] Même graine → mêmes biomes (déterminisme vérifié par test).
- [ ] Désert : surface sableuse + cactus, aucun arbre.
- [ ] Forêt : densité d'arbres nettement supérieure à la plaine.
- [ ] Biome froid : neige visible en surface (après T3-03 ; en attendant : herbe teintée ou rien).
- [ ] Transitions progressives (bruit) — aucune frontière en damier.
- [ ] Les tests existants (spawn, streaming, déterminisme) restent verts.

## Notes techniques

- `biomeAt` doit être appelable hors chunk (pour les tests) : fonction pure.
- Attention : les chunks voisins doivent convenir du même biome aux frontières
  (c'est garanti si `biomeAt` est global en coordonnées monde — le rester).

## Tests attendus

- `biomeAt` déterministe sur une grille (mêmes valeurs sur deux passes).
- Chunk désert : contient du sable en surface et au moins un cactus (graine dédiée).
- Chunk forêt : nombre d'arbres > chunk plaine (mêmes dimensions).
- Pas de régression : `terrainHeight` identique avant/après.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
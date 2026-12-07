# T1-02 — Dégâts de chute

> Lot 1 — Survie · Priorité : **haute** · Taille : **petite** · Dépend de : T1-01 · Statut : `À faire`

## Objectif

Infliger des dégâts quand le joueur tombe de plus de 3 blocs, comme Minecraft.

## Périmètre

- Suivi de la distance de chute dans `updatePlayer()` : hauteur max atteinte en l'air
  (ou distance parcourue avec `v.y < 0` depuis le dernier contact au sol).
- Au contact du sol (transition `!onGround → onGround` dans `moveCollide()`/`updatePlayer()`) :
  si distance > 3 → `hurtPlayer(Math.floor(dist - 3), "chute")`.
- Remise à zéro du compteur à l'atterrissage et au spawn.

## Cas particuliers (règles Minecraft)

- Atterrissage **dans l'eau** : aucun dégât (l'eau casse la chute).
- **Mode vol** actif : aucun dégât.
- Saut ordinaire (≤ 3 blocs) : aucun dégât.

## Hors périmètre

- Elytra, litières de toile d'araignée, chute en boat (inexistants ici).

## Critères d'acceptation (« Done when »)

- [ ] Chute de 10 blocs → 7 dégâts (`floor(10-3)`), survit à 20 hp.
- [ ] Chute de 3 blocs ou moins → 0 dégât.
- [ ] Chute dans l'eau → 0 dégât, quelle que soit la hauteur.
- [ ] En mode vol → 0 dégât.
- [ ] Pas de double comptage en cas d'atterrissage saccadé (plusieurs frames « au sol »).

## Notes techniques

- La détection `onGround` existe déjà ; logger la valeur `y` du sommet de chute
  (`fallPeak`) et comparer à `y` d'atterrissage.
- Ne pas casser la logique `tDepuisEau` (step-up borné, §10.2 du JOURNAL) : la chute
  dans l'eau doit continuer à fonctionner.

## Tests attendus

- Chunk plat déterministe : poser le joueur à `y = H`, laisser tomber →
  `hp === 20 - floor(H - 3)` (pour H > 3).
- H ≤ 3 → `hp === 20`.
- Chute au-dessus d'un bassin → `hp === 20`.
- Mode vol activé puis désactivé haut : pas de dégât (ou selon la règle retenue :
  la coupure du vol à haute altitude **compte** comme une chute — à trancher à l'implémentation,
  recommendation : compter la chute depuis la coupure du vol).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
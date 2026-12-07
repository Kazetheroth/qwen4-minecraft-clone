# T1-02 — Dégâts de chute

> Lot 1 — Survie · Priorité : **haute** · Taille : **petite** · Dépend de : T1-01 · Statut : `Terminé`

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

- [x] Chute de 10 blocs → 7 dégâts (`floor(10-3)`), survit à 20 hp.
- [x] Chute de 3 blocs ou moins → 0 dégât.
- [x] Chute dans l'eau → 0 dégât, quelle que soit la hauteur.
- [x] En mode vol → 0 dégât.
- [x] Pas de double comptage en cas d'atterrissage saccadé (plusieurs frames « au sol »).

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

## Notes d'implémentation

- `fallPeak` (point le plus haut en l'air) suivi dans `updatePlayer()` : remis à zéro au
  sol / départ de saut, maintenu en l'air, remis à zéro **chaque frame en mode vol**.
- Dégât déclenché sur la transition `!onGround → onGround` après les sous-pas :
  `dist = fallPeak - y` ; si `dist > 3` → `hurtPlayer(floor(dist - 3), 'chute')`.
  Le compteur est remis à zéro dans la même frame → pas de double comptage.
- **Eau** : les blocs aux pieds et à la tête sont revérifiés à l'atterrissage ;
  de l'eau à l'un d'eux annule les dégâts (l'eau casse la chute). La logique
  `tDepuisEau` (§10.2 du JOURNAL) est inchangée.
- **Vol** : aucun dégât en vol ; coupure du vol à haute altitude = chute depuis la
  coupure (recommandation du ticket retenue, testée).
- `respawn()` remet `fallPeak` à zéro. 6 nouveaux tests (`node tests/run.js` → 51/51).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
| 2026-12-07 | Implémenté et testé — commit `lot1: T1-02 — Dégâts de chute` |
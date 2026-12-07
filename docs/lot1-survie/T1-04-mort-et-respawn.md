# T1-04 — Mort et respawn

> Lot 1 — Survie · Priorité : **haute** · Taille : **moyenne** · Dépend de : T1-01 · Statut : `Terminé`

## Objectif

Gérer la mort (`hp <= 0`) : écran de mort avec la cause, puis respawn propre.

## Périmètre

- État `player.dead` : dès `hp <= 0` (posé par `hurtPlayer`), passage en mode mort :
  - libération du pointer lock, désactivation des contrôles et de la physique joueur ;
  - overlay plein écran : « Vous êtes mort » + cause (« Vous êtes tombé trop haut »,
    « Vous vous êtes noyé », cause générique pour le futur) ;
  - bouton **« Réapparaître »**.
- Respawn : réutiliser la fonction `respawn()` existante (spawn mondial via `findSpawnY()`),
  remettre `hp = 20`, `air` au max, `vel = 0`, mode vol off.
- Décision : **l'inventaire est conservé à la mort** (pas de drop) — le jeu reste un
  benchmark fun ; la lose de items sera un choix possible d'une version « hardcore » future.

## Cas particuliers

- Mort pendant la nage / sous l'eau : le respawn doit sortir le joueur de l'eau
  (spawn terrestre garanti par `findSpawnY`).
- Mort en mode vol : idem.
- Pas de double déclenchement : l'état `dead` bride `hurtPlayer`.

## Hors périmètre

- Écran de mort avec score, mode hardcore, lit comme point de respawn → **T5-05**.

## Critères d'acceptation (« Done when »)

- [x] `hp` arrive à 0 → overlay de mort avec la cause correcte.
- [x] Aucun contrôle joueur possible pendant l'écran de mort.
- [x] « Réapparaître » → position au spawn mondial, `hp = 20`, contrôles réactifs.
- [x] Fonctionne pour les causes « chute » (T1-02) et « noyade » (T1-03).

## Notes techniques

- `respawn()` existe déjà (utilisée pour la chute sous `y = -12`) : l'étendre plutôt
  que dupliquer. Le menu pause existant (`requestLock`/`startGame`) donne le pattern
  overlay + pointer lock.

## Tests attendus

- Forcer `hp = 0` → état mort actif, contrôles ignorés (une touche pressée ne bouge pas le joueur).
- Appeler le respawn → position == spawn mondial, `hp === 20`, `dead === false`.
- Mort sous l'eau → respawn sur un bloc solide au-dessus du niveau de la mer.

## Notes d'implémentation

- **Mort** : `hurtPlayer` appelle `onPlayerDeath()` dès `hp <= 0` ; l'état `player.dead`
  bride tout re-dégât. `onPlayerDeath()` pose `state = 'dead'`, coupe le flash de dégâts,
  affiche l'overlay `#death` (titre + `#deathCause` + bouton `#btnRespawn`), masque le HUD
  et libère le pointer lock. `DEATH_MESSAGES` mappe les causes : `'chute'` → « Vous êtes
  tombé trop haut », `'noyade'` → « Vous vous êtes noyé », cause générique sinon.
- **Contrôles coupés** : garde `if(player.dead) return` en tête de `updatePlayer()` et du
  gestionnaire `keydown` — aucune physique ni entrée pendant l'écran de mort.
- **Respawn** : le bouton « Réapparaître » appelle `respawn()` (étendu : `dead = false`,
  cause oubliée ; `hp`/`air`/`vel`/`fly`/`fallPeak`/`drownTimer` déjà remis à neuf), masque
  l'overlay, réaffiche le HUD et re-verrouille la souris. Inventaire conservé (décision
  du ticket : pas de drop).
- **Spawn terrestre garanti** : `findSpawnY()` remplacée par `findSpawn(wx, wz)` qui renvoie
  un point `{x, y, z}`. Motif : le spawn historique pouvait tomber en pleine mer — la
  graine de test « monde-survie » est océanique près de (8,8) (fond marin à y=22, première
  terre à ~54 blocs). Recherche en anneau carré `r = 0..64` de la colonne voisine la plus
  proche **dont le terrain dépasse le niveau de la mer et qui est sans arbre** (même
  `hash01` que le générateur — un tronc de 4 à 6 blocs emprisonnerait le joueur). Fonction
  pure (`terrainHeight`) : sans dépendance aux chunks générés, déterministe. Repli
  historique si aucune terre à 64 blocs (pleine mer) : fond des eaux de la colonne
  demandée — le joueur flotte et peut rejoindre la surface.
- **Tests** : 14 nouveaux (`node tests/run.js` → 73/73) — mort par chute (cause, état,
  overlay, `dead` qui bride `hurtPlayer`, touches ignorées), mort par noyade (cause),
  respawn (état, position == `findSpawn`, bloc solide sous les pieds au-dessus du niveau
  de la mer, contrôles réactifs). Deux tests existants ajustés : la chute de 51 blocs du
  test physique tue désormais le joueur (48 dégâts) — il est ressuscité en fin de bloc ;
  `hurtPlayer(100)` de T1-01 déclenche la mort — état `dead` remis à false. La variante
  boguée (`--buggy`) échoue toujours comme prévu (les blocs survie sont sautés par garde
  `typeof`).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
| 2026-12-07 | Implémenté et testé — commit `lot1: T1-04 — Mort et respawn` |
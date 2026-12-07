# T1-04 — Mort et respawn

> Lot 1 — Survie · Priorité : **haute** · Taille : **moyenne** · Dépend de : T1-01 · Statut : `À faire`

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

- [ ] `hp` arrive à 0 → overlay de mort avec la cause correcte.
- [ ] Aucun contrôle joueur possible pendant l'écran de mort.
- [ ] « Réapparaître » → position au spawn mondial, `hp = 20`, contrôles réactifs.
- [ ] Fonctionne pour les causes « chute » (T1-02) et « noyade » (T1-03).

## Notes techniques

- `respawn()` existe déjà (utilisée pour la chute sous `y = -12`) : l'étendre plutôt
  que dupliquer. Le menu pause existant (`requestLock`/`startGame`) donne le pattern
  overlay + pointer lock.

## Tests attendus

- Forcer `hp = 0` → état mort actif, contrôles ignorés (une touche pressée ne bouge pas le joueur).
- Appeler le respawn → position == spawn mondial, `hp === 20`, `dead === false`.
- Mort sous l'eau → respawn sur un bloc solide au-dessus du niveau de la mer.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
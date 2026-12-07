# T1-03 — Noyade et bulles d'air

> Lot 1 — Survie · Priorité : **haute** · Taille : **moyenne** · Dépend de : T1-01 · Statut : `À faire`

## Objectif

Gérer l'air quand la tête est sous l'eau : jauge de bulles, puis dégâts de noyade.

## Périmètre

- `player.air = 300` (équivalent 30 s de Minecraft, en unités « ticks »).
- Détection tête immergée : réutiliser le test déjà fait pour l'effet `#waterfx`
  (bloc à la position des yeux == EAU).
- Sous l'eau : `air` décroît (1 par 0,1 s) ; à la surface : regeneration rapide
  (full en ~3 s).
- `air === 0` → `hurtPlayer(1, "noyade")` chaque seconde tant que immergé.
- UI : 10 bulles au-dessus des cœurs (même style pixel art que T1-01),
  une bulle disparaît par tranche d'air.

## Cas particuliers

- Respawn (T1-04) : `air` remis au maximum.
- Sortir de l'eau d'un coup (saut hors du bassin) : l'air remonte immédiatement.
- Pas de dégât pendant la remontée tant que `air > 0`.

## Hors périmètre

- Bulles d'entités, courant sous-marin, respirer avec un casque (inexistants).

## Critères d'acceptation (« Done when »)

- [ ] Les bulles s'affichent et se vident quand la tête reste sous l'eau.
- [ ] À air vide : 1 dégât de noyade par seconde (la mort fonctionne via T1-04).
- [ ] Revenir à la surface régénère l'air jusqu'au maximum.
- [ ] Hors de l'eau : l'air reste full, aucune bulle ne se vide.

## Notes techniques

- Boucle d'air à intégrer dans `updatePlayer()` (là où `inWater` est déjà calculé).
- Le HUD (`updateHUD()`) sait déjà détecter l'immersion pour `#waterfx` : mutualiser.

## Tests attendus

- Immerger le joueur N secondes → `air` diminue d'environ N×10 unités.
- Forcer `air = 0` sous l'eau → `hp` diminue d'1 par seconde simulée.
- Remonter → `air` revient à 300 en moins de 4 s simulées.
- Hors de l'eau pendant 10 s → `air === 300`.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
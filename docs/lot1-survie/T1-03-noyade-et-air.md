# T1-03 — Noyade et bulles d'air

> Lot 1 — Survie · Priorité : **haute** · Taille : **moyenne** · Dépend de : T1-01 · Statut : `Terminé`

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

- [x] Les bulles s'affichent et se vident quand la tête reste sous l'eau.
- [x] À air vide : 1 dégât de noyade par seconde (la mort fonctionne via T1-04).
- [x] Revenir à la surface régénère l'air jusqu'au maximum.
- [x] Hors de l'eau : l'air reste full, aucune bulle ne se vide.

## Notes techniques

- Boucle d'air à intégrer dans `updatePlayer()` (là où `inWater` est déjà calculé).
- Le HUD (`updateHUD()`) sait déjà détecter l'immersion pour `#waterfx` : mutualiser.

## Tests attendus

- Immerger le joueur N secondes → `air` diminue d'environ N×10 unités.
- Forcer `air = 0` sous l'eau → `hp` diminue d'1 par seconde simulée.
- Remonter → `air` revient à 300 en moins de 4 s simulées.
- Hors de l'eau pendant 10 s → `air === 300`.

## Notes d'implémentation

- `player.air = MAX_AIR (300)` ; boucle intégrée dans `updatePlayer()` juste après la
  détection d'eau : tête immergée (`headInWater`, réutilisée pour `#waterfx`) →
  `-10 unités/s` ; sinon régénération à `+100 unités/s` (plein en 3 s), donc sortie
  d'eau « immédiate » au ressenti. `air <= 0` → `drownTimer` cumule, 1 dégât
  `hurtPlayer(1, 'noyade')` par seconde entamée.
- `respawn()` remet `air` au maximum et `drownTimer` à zéro.
- Bulles : 10 canvas 9×9 dans `#bubbles` (au-dessus des cœurs), carte 7×7 + contour,
  une bulle par tranche de 30 unités (`ceil(air/30)` pleines), redraw uniquement au
  changement de tranche. Aucun asset externe.
- 8 nouveaux tests (`node tests/run.js` → 59/59).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
| 2026-12-07 | Implémenté et testé — commit `lot1: T1-03 — Noyade et bulles d'air` |
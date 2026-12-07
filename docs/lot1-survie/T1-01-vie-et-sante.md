# T1-01 — Système de vie et barre de santé

> Lot 1 — Survie · Priorité : **haute** · Taille : **petite** · Dépend de : — · Statut : `À faire`

## Objectif

Introduire une valeur de vie (`hp`, 20 = 10 cœurs) et sa barre visuelle au-dessus de la hotbar.
Tous les dégâts futurs (chute, noyade, mobs) passeront par cette système.

## Périmètre

- `player.hp = 20` à l'init et au respawn.
- Fonction `hurtPlayer(n, cause)` : retire `n` points, flash rouge plein écran (overlay CSS),
  invulnérabilité courte (~0,5 s) pour éviter le décompte multi-hits, mémorise la cause
  (utilisée par T1-04).
- Fonction `healPlayer(n)` : ajouter des points, plafonné à 20 (prépare la nourriture du lot 5).
- UI : 10 cœurs en pixel art procédural (canvas, cohérent avec la hotbar), mis à jour dans
  `updateHUD()` ; cœurs vides/demis quand `hp` baisse.
- Flash rouge : div overlay existante à côté de `#waterfx`, opacity animée puis résorbée.

## Hors périmètre

- Régénération naturelle, armure, faim (hors scope), sons (lot 5).
- Mort et écran de mort → **T1-04** (ici `hp` est seulement borné à 0).

## Critères d'acceptation (« Done when »)

- [ ] 10 cœurs affichés au HUD, pleins au démarrage.
- [ ] `hurtPlayer(6)` → 8 hp affichés (4 cœurs), flash rouge visible.
- [ ] Deux dégâts dans la fenêtre d'invulnérabilité ne comptent qu'une fois.
- [ ] `hp` jamais > 20 ni < 0 ; `healPlayer` respecte le plafond.

## Notes techniques

- S'insérer dans `updatePlayer()` / `animate()` pour le timer d'invulnérabilité ;
  le HUD vit dans `updateHUD()`.
- Les cœurs : réutiliser le mécanisme d'aperçus canvas de `buildHotbarUI()` (tuiles atlas
  ou canvas dédiés) pour rester sans asset externe.

## Tests attendus

- `hurtPlayer` soustrait, clampe à 0, applique l'invulnérabilité (deux appels rapprochés = 1 seul dégât).
- `healPlayer` clamp à 20.
- Le HUD produit 10 emplacements de cœurs (test DOM stub).

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
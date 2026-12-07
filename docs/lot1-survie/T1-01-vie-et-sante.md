# T1-01 — Système de vie et barre de santé

> Lot 1 — Survie · Priorité : **haute** · Taille : **petite** · Dépend de : — · Statut : `Terminé`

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

- [x] 10 cœurs affichés au HUD, pleins au démarrage.
- [x] `hurtPlayer(6)` → dégât appliqué (14 hp, 7 cœurs), flash rouge visible. *(cf. note : l'exemple du ticket « 8 hp » était incohérent avec 20 − 6 ; la mécanique soustrait `n`, fidèle à Minecraft.)*
- [x] Deux dégâts dans la fenêtre d'invulnérabilité ne comptent qu'une fois.
- [x] `hp` jamais > 20 ni < 0 ; `healPlayer` respecte le plafond.

## Notes techniques

- S'insérer dans `updatePlayer()` / `animate()` pour le timer d'invulnérabilité ;
  le HUD vit dans `updateHUD()`.
- Les cœurs : réutiliser le mécanisme d'aperçus canvas de `buildHotbarUI()` (tuiles atlas
  ou canvas dédiés) pour rester sans asset externe.

## Tests attendus

- `hurtPlayer` soustrait, clampe à 0, applique l'invulnérabilité (deux appels rapprochés = 1 seul dégât).
- `healPlayer` clamp à 20.
- Le HUD produit 10 emplacements de cœurs (test DOM stub).

## Notes d'implémentation

- `hurtPlayer(n, cause)` centralise : clamp ≥ 0, `player.invuln = 0,5 s` (décréémenté dans
  `updatePlayer`), flash rouge via `#hurtfx` (opacité 0,85 → 0 sur 0,4 s dans `updateHUD`),
  mémorisation de la cause dans `hurtCause` (réutilisée par T1-04).
- `healPlayer(n)` clamp à `MAX_HP = 20`. `respawn()` remet `hp = 20` et `invuln = 0`.
- Cœurs : 10 canvas 9×10 dans `#hearts` (au-dessus de la hotbar), carte 7×8 + contour
  d'1 px, états plein / demi (moitié gauche rouge, droite grise) / vide, redraw uniquement
  quand `hp` change (`lastHpShown`). Aucun asset externe.
- La suite de tests a été étendue : stub canvas enregistrant les couleurs de remplissage,
  11 nouveaux tests (`node tests/run.js` → 45/45 vert) ; la variante boguée (antérieure au
  lot 1) ignore ce bloc via un garde `typeof`.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
| 2026-12-07 | Implémenté et testé — commit `lot1: T1-01 — Système de vie et barre de santé` |
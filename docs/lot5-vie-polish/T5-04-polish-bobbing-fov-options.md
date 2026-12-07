# T5-04 — Polish : bobbing, FOV, options

> Lot 5 — Vie et polish · Priorité : **basse** · Taille : **moyenne** · Dépend de : — · Statut : `À faire`

## Objectif

Les derniers détails sensoriels et un vrai menu d'options : head bobbing, FOV au
sprint, et un menu persistant (FOV, distance de rendu, volumes).

## Périmètre

- **Head bobbing** : offset sinusoïdal de la caméra (vertical ~0,06 + roulis
  léger ~0,5°) pendant la marche au sol, amplitude/fréquence proportionnelles à
  la vitesse ; désactivé en l'air, à l'eau, en vol et en mode mort ; interruptible.
- **FOV au sprint** : `camera.fov` de base 75 → 85 en sprint, interpolation
  douce (~0,2 s) ; le FOV de base reste réglable.
- **Menu options** (accessible depuis la pause `Échap`) :
  - FOV (60-110) ;
  - distance de rendu (2-8 chunks) — appliqué dynamiquement : `RENDER_DIST`
    devient une variable, `updateWorld` recalcule le rayon de streaming ;
  - volume master + volume SFX (branchés sur T5-03) ;
  - head bobbing on/off ;
  - **persistance** : `localStorage` (`mcw_options`), rechargé au boot.
- Slider et toggles en HTML/CSS style pixel art, en français.

## Hors périmètre

- Réglages graphiques avancés (ombre, résolution), touches reconfigurables,
  langue.

## Critères d'acceptation (« Done when »)

- [ ] Le head bobbing est visible en marchant et disparaît en l'air/eau/vol.
- [ ] Le FOV augmente doucement au sprint et revient au calme à l'arrêt.
- [ ] Changer la distance de rendu recharge proprement les chunks (pas de trou
      ni de crash) et le changement persiste.
- [ ] Les options survivent à un rechargement de page.
- [ ] Le menu options s'ouvre depuis la pause et se ferme proprement (pointer lock).

## Notes techniques

- `RENDER_DIST` est actuellement une constante : la passer en variable d'options
  + vérifier `updateWorld()`/`disposeChunk()` avec un rayon dynamique.
- Le bobbing s'applique à la caméra (et à l'éventuelle main/textures plus tard),
  pas à la position physique du joueur.

## Tests attendus

- FOV : sprint → fov tend vers 85, arrêt → tend vers la base (bornes respectées).
- Options : round-trip save/load ; valeur hors bornes clampée.
- Bobbing : amplitude 0 en l'air (test sur la valeur caméra simulée).
- Distance de rendu 2 puis 8 : nombre de chunks en mémoire cohérent.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
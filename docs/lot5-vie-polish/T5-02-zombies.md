# T5-02 — Mobs hostiles : zombies

> Lot 5 — Vie et polish · Priorité : **haute** · Taille : **moyenne** · Dépend de : T4-01, T5-01 · Statut : `À faire`

## Objectif

Donner la peur au joueur : la nuit, des zombies traquent le joueur dans le noir —
et la lumière des torches (lot 4) devient une stratégie de survie.

## Périmètre

- **Zombie** : modèle en boîtes (vert/bleu), réutilise le framework d'entités (T5-01).
- **Spawn** :
  - seulement la nuit (heure dérivée de `updateSky`/`DAY_LENGTH`) ;
  - dans les zones sombres : niveau de lumière ≤ 7 (moteur T4-01),
    24-64 blocs du joueur, sur un bloc solide avec 2 blocs d'air au-dessus ;
  - cap ~12 zombies vivants ; despawn au-delà de 96 blocs du joueur.
- **IA** :
  - traque : déplacement horizontal normalisé vers le joueur (distance > 1),
    vitesse ~2,6 m/s ;
  - gravité + collisions via la grille ; saut d'obstacle d'1 bloc (réutilise le
    step-up) — mais **pas** d'escalade fulgurante (attention à la règle §10.2
    du JOURNAL : le step-up ne s'applique qu'au sol) ;
  - contact avec le joueur (< 1,2 bloc) → `hurtPlayer(2, "zombie")` + recul du
    joueur, cooldown 1 s par mob (fenêtre d'invulnérabilité T1-01 déjà gérée).
- **Combat joueur** : clic gauche sur un zombie → dégâts (main : 1, épée en bois : 4 —
  l'épée est un item de ce ticket, craftable : 2 bâtons + 1 matériau) + petit recul
  du mob ; mort du zombie → rien de dropé (décision : pas de viande pour les
  zombies ; option future : pourriture).
- **Jour** : un zombie exposé à la lumière du soleil (skylight 15) s'embrase
  (visuel orange simple) et meurt après ~5 s — ou despawn direct (décision :
  despawn après 2 s d'exposition, plus simple à tester).

## Hors périmètre

- Squelettes/creepers, IA de pathfinding A* (le suivi direct + saut d'obstacle
  suffit à cette échelle), vagues de nuit, difficulté.

## Critères d'acceptation (« Done when »)

- [ ] La nuit, des zombies apparaissent dans le noir (jamais dans une zone
      éclairie par une torche).
- [ ] Ils traversent le terrain vers le joueur et gravissent une marche d'1 bloc.
- [ ] Le contact inflige 2 dégâts avec cooldown, avec recul du joueur.
- [ ] Le joueur peut les frapper et les tuer (épée ou main).
- [ ] Au lever du soleil, les zombies disparaissent (despawn exposé).
- [ ] Le cap de 12 est respecté ; pas de spawn à moins de 24 blocs du joueur.

## Notes techniques

- La règle de spawn « lumière ≤ 7 » dépend de T4-01 : tester avec un chunk dédié
  (zone sombre + zone éclairie par torche).
- Ne pas réutiliser la fenêtre `tDepuisEau` du step-up joueur pour les mobs :
  leur step-up est strictement « au sol ».

## Tests attendus

- Spawn : nuit + lumière ≤ 7 → spawn ; jour → aucun spawn ; zone éclairie → aucun spawn.
- Traque : la distance au joueur diminue sur N frames ; le mob ne traverse pas un mur.
- Dégâts : contact → hp joueur -2, second contact dans la seconde → 0 dégât.
- Despawn exposé soleil : après exposition, le mob disparaît.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
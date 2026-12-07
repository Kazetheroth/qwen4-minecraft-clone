# T2-01 — Dureté des blocs et casse progressive

> Lot 2 — Objets et minage · Priorité : **haute** · Taille : **moyenne** · Dépend de : — · Statut : `À faire`

## Objectif

Remplacer la casse instantanée par une casse progressive : on maintient le clic
gauche, le bloc se fissure puis se brise — avec des temps différents selon le bloc
et l'outil équipé (outils : T2-04, pour l'instant « à main nue »).

## Périmètre

- Table `hardness` par bloc (secondes de base à main nue) ajoutée au registre `BLOCKS` :

  | Bloc | Dureté (s) |
  |------|-----------|
  | Feuilles | 0,2 |
  | Terre / Herbe / Sable | 0,5 |
  | Pierre | 1,5 |
  | Bois / Planches / Briques | 2,0 |
  | Eau / lit de roche | ∞ (incassable) |

- Clic gauche **maintenu** sur la même cible (raycast `raycastVoxel`) : progression
  0 → 1 ; le bloc se casse (`tryBreak`) à 100 %.
- Changement de cible ou relâchement du clic : progression **réinitialisée**.
- Visuel : texture de fissures procédurale (4 étages) en atlas, appliquée en surimpression
  sur la face visée (mesh décalé de ~0,002 pour éviter le z-fighting) — ou, en secours,
  un overlay de progression sur le `highlight` existant.
- Le hit par clic rapide seul ne casse plus rien.

## Hors périmètre

- Multiplicateurs d'outils → **T2-04** (prévoir l'interface : `breakTime(block, tool)`).
- Animation de particules de casse (optionnel, polish possible lot 5).

## Critères d'acceptation (« Done when »)

- [ ] Clic maintenu sur de la terre (~0,5 s) → le bloc casse, avec fissures visibles qui progressent.
- [ ] Pierre (~1,5 s à main nue) casse plus lentement que la terre (mesurable en frames).
- [ ] Clics répétés sans maintien : aucun bloc ne casse.
- [ ] Changer de cible en cours de casse remet la progression à zéro.
- [ ] Eau et lit de roche (y=0) restent incassables (règle existante préservée).

## Notes techniques

- `tryBreak()` aujourd'hui casse immédiatement : le découpler en
  `startMining(target)` / `updateMining(dt)` / `finishMining()`.
- La dureté doit rester lisible par la suite de tests Node (stubs DOM/THREE) :
  pas de dépendance temporelle implicite hors `dt`.

## Tests attendus

- Simulation : maintenir X frames sur terre → casse ; sur pierre avec moins de frames → pas de casse.
- Relâcher/recibler → progression remise à zéro (pas de casse au bout de N clics).
- `breakTime` monotone dans la table de dureté.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
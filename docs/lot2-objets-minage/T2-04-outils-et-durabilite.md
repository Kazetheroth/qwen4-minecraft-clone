# T2-04 — Outils et durabilité

> Lot 2 — Objets et minage · Priorité : **haute** · Taille : **moyenne** · Dépend de : T2-03 · Statut : `À faire`

## Objectif

Donner au minage un sens : pioches, haches et pelles en bois/pierre/fer accélèrent
le casse, s'usent, et certains blocs exigent un niveau d'outil pour dropper.

## Périmètre

- **Namespace items** (hors `BLOCKS`) : registre `ITEMS` avec
  `{ name, kind: 'pioche'|'hache'|'pelle', material: 'bois'|'pierre'|'fer', speed, durability }`.
  Les outils sont des items empilables ×1 (durabilité distincte par copie).
- **Vitesse de casse** (branchée sur `breakTime` de T2-01) :
  multiplicateur par matériau sur le bloc adapté : bois ×2, pierre ×4, fer ×8 ;
  outil inadapté (pioche sur du bois) ou main nue → vitesse de base.
- **Règles de drop par niveau** (aligné Minecraft, simplifié) :
  - terre, herbe, sable, bois, planches, feuilles, briques : main nue OK ;
  - pierre : nécessite une pioche ≥ bois, sinon **aucun drop** ;
  - minerais (lot 3) : le fer nécessite une pioche ≥ pierre ; or/diamant nécessitent ≥ fer
    (règles activées en T3-02, interface prévue ici).
- **Durabilité** : -1 par bloc cassé avec l'outil ; à 0 → l'outil casse
  (retiré de l'inventaire). Durabilités de base : bois 60, pierre 132, fer 251.
- **UI** : icônes d'outils en tuiles atlas procédurales (manche + tête colorée
  matériau) + petite barre de durabilité sous l'icône dans la hotbar/inventaire.
- Les outils se **craftent** en T2-05 ; le kit de départ (T2-03) en contient 1 en bois.

## Hors périmètre

- Épées (combat → lot 5), enchantements, réparation d'outils (une enclume sera future).

## Critères d'acceptation (« Done when »)

- [ ] Une pioche en fer casse la pierre ~8× plus vite qu'à main nue (mesurable).
- [ ] Casser de la pierre sans pioche : le bloc disparaît mais ne drop rien.
- [ ] La durabilité baisse à chaque casse ; à 0 l'outil disparaît de l'inventaire.
- [ ] Les icônes d'outils s'affichent avec leur barre de durabilité.
- [ ] Un outil inadapté (pioche sur planches) n'a pas d'accélération.

## Notes techniques

- `breakTime(block, tool)` doit rester pur et testable (pas de DOM).
- La durabilité se stocke dans le stack (`{ id, count, durability }`) — compatible
  avec le modèle T2-03.

## Tests attendus

- `breakTime` : ratios ×2/×4/×8 respectés, outil inadapté = base.
- Règles de drop : pierre sans pioche → 0 drop ; avec pioche bois → 1 drop.
- Durabilité : décrément, destruction à 0, retrait de l'inventaire.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
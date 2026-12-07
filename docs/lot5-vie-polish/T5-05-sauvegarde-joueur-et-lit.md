# T5-05 — Confort : sauvegarde joueur et lit

> Lot 5 — Vie et polish · Priorité : **basse** · Taille : **moyenne** · Dépend de : lot 2 · Statut : `À faire`

## Objectif

Le joueur ne perd plus sa partie en fermant l'onglet : position, vie et inventaire
sont sauvegardés — et un lit permet de sauter la nuit et de définir son point de respawn.

## Périmètre

- **Sauvegarde joueur** : `{ x, y, z, yaw, pitch, hp, air, inventaire, mort? }`
  dans `localStorage` (`mcw_player_<seed>`), sérialisée via `serializeInventory()`
  (T2-03) ; déclenchement : toutes les 5 s, à la pause, et sur `beforeunload`.
- **Chargement au boot** : si une sauvegarde existe pour la graine active →
  le joueur y est restauré (sinon : spawn mondial actuel). Bouton « Nouvelle
  partie » dans le menu pour effacer la sauvegarde (avec confirmation).
- **Lit (bloc ID 20)** :
  - craft : 3 planches + 3 neige (la laine n'existant pas — décision documentée ;
    si la neige est indisponible, repli possible sur 6 planches) ;
  - se pose comme un bloc (modèle simple : demi-cube rouge + oreiller blanc,
    géométrie custom ou tuiles) ;
  - clic droit **la nuit** → écran de fondu, saut au matin (temps cyclé à
    l'aube via `updateSky`), et **point de respawn défini sur le lit** ;
  - clic droit le jour → message « Vous pouvez dormir seulement la nuit » ;
  - si le lit est cassé entre-temps → retour au spawn mondial.
- **Respawn** (T1-04) : utilise le lit valide s'il existe, sinon le spawn mondial.

## Cas particuliers

- Mourir loin de son lit : respawn mondial (comportement Minecraft classique
  sans ancre de lit valide).
- Sauvegarde corrompue : ignore et démarre une partie neuve (pattern déjà utilisé
  pour `loadMods`).
- Lit perturbé par l'eau (déversement) : le lit reste, l'eau coule autour
  (pas d'extinction — simplification).

## Hors périmètre

- Lits multiples/ancre multiple, saut de nuit en équipe, phase de lune.

## Critères d'acceptation (« Done when »)

- [ ] Fermer/réouvrir la page : même position, même hp, même inventaire.
- [ ] « Nouvelle partie » efface la sauvegarde (confirmation demandée).
- [ ] Lit craftable, plaçable, interactif la nuit (fondu → matin).
- [ ] Dormir définit le respawn : mourir puis respawn près du lit (si valide).
- [ ] Lit cassé → respawn mondial.

## Notes techniques

- La boucle de sauvegarde s'intègre avec `scheduleSave()`/`saveMods()` existants
  (même debounce, clé différente).
- `updateSky` doit exposer un « setter de temps » pour le saut au matin.

## Tests attendus

- Round-trip : écrire une sauvegarde, relire → position/hp/inventaire identiques.
- Sauvegarde corrompue → spawn normal, pas de crash.
- Dormir la nuit → temps == aube, respawn point == lit ; casser le lit →
  respawn mondial.
- Clic droit sur lit le jour → aucun effet de temps.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
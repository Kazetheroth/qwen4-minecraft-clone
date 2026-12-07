# T2-03 — Inventaire et hotbar dynamiques

> Lot 2 — Objets et minage · Priorité : **haute** · Taille : **grosse** · Dépend de : — · Statut : `À faire`

## Objectif

Remplacer la hotbar figée (9 blocs infinis) par un véritable inventaire de survival :
36 emplacements empilables, un écran d'inventaire, et une hotbar qui reflète le contenu réel.

## Périmètre

- **Modèle** : `slots[36]` = `{ id, count } | null` ; slots 0-8 = hotbar, 9-35 = inventaire.
  Stack max : 64. Opérations : `addItem(id, n)`, `removeItem(slot, n)`, `swap(a, b)`,
  `mergeStacks`.
- **Kit de départ** (décision) : 8× de chacun des 9 blocs initiaux + 1 pioche en bois
  (la pioche arrive en T2-04 ; en attendant le kit est sans outil). Ce choix délibéré
  écarte le « départ à nu » de Minecraft pour préserver le fun du benchmark —
  les drops viendront s'ajouter par la suite.
- **Écran inventaire** (touche `E`) : grille 3×9 + rangée hotbar, style pixel art
  cohérent avec le reste ; clic pour prendre/déposer/échanger des stacks (pas de drag) ;
  ouverture = pause du jeu + libération du pointer lock (pattern du menu existant) ;
  `E` ou `Échap` referme et reprend.
- **Hotbar** : `buildHotbarUI()` affiche les stacks réels (icône + compteur),
  slot vide grisés ; `selectSlot()` inchangé.
- **Pose de bloc** : `tryPlace()` consomme 1 unité du slot sélectionné ; à 0,
  le slot devient vide.
- Les drops (T2-02) et le craft (T2-05) alimentent/consomment ce modèle.

## Hors périmètre

- Drag & drop multi-objets, tri automatique, coffre (pas avant T5+).

## Critères d'acceptation (« Done when »)

- [ ] `E` ouvre/ferme l'inventaire ; le jeu est figé pendant l'ouverture.
- [ ] Clic sur un stack puis sur un autre slot : échange/déplacement corrects
  (y compris fusion de stacks partiels, jusqu'à 64).
- [ ] La hotbar affiche compteurs et icônes réels ; un slot à 0 disparaît visuellement.
- [ ] Poser un bloc consomme une unité ; le dernier bloc vide le slot.
- [ ] Le kit de départ est présent à la première partie (8× chaque bloc initial).

## Notes techniques

- L'état inventaire doit être sérialisable pour la sauvegarde joueur (T5-05) :
  prévoir `serializeInventory()` dès maintenant.
- L'UI inventaire peut réutiliser le système de tuiles canvas de `buildHotbarUI()`.

## Tests attendus

- `addItem` : fusion, overflow au-delà de 64 (reste dans le slot suivant ou refusé —
  décision : déborder dans un slot vide adjacent, sinon refus).
- `swap` : échanges pleins/vides/partiels.
- `tryPlace` décrémente ; slot à 0 → `null`.
- Round-trip sérialisation/désérialisation.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
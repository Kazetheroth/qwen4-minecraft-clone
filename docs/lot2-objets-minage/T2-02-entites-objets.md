# T2-02 — Entités-objets : drops et ramassage

> Lot 2 — Objets et minage · Priorité : **haute** · Taille : **moyenne** · Dépend de : T2-01 · Statut : `À faire`

## Objectif

Quand un bloc casse, il ne disparaît pas magiquement : il lâche un **objet au sol**
qui tombe, rebondit peu, et se ramasse en approchant du joueur.

## Périmètre

- Liste `itemEntities` : `{ itemId, x, y, z, vel, age }`, maillée comme un petit cube
  (0,25) texturé avec la tuile du bloc (réutilisation de l'atlas) — ou couleur simple
  en secours.
- Spawn à la casse (`finishMining` de T2-01) :
  - pierre → **rien** pour l'instant (le drop « pierre pavée » arrive en T3-03) ;
    en attendant : la pierre drop bien la pierre (changement en T3-03) ;
  - feuilles : 0 % de drop (décision : pas de pousse de sapin, pas de pomme — simplification) ;
  - les autres blocs dropent leur propre bloc.
- Physique simple : gravité + collision sol via `collidesAt()` (réutilise la grille),
  pas de collision entité-entité.
- **Ramassage** : distance joueur-objet < ~1,6 blocs → l'objet est ajouté à
  l'inventaire (modèle de T2-03 ; en attendant : compteur global provisoire),
  l'entité disparaît. Optionnel : légère attraction magnétique.
- Nettoyage : entités plus vieilles que ~5 min ou à > 64 blocs du joueur → supprimées.

## Hors périmètre

- Objets jetés par le joueur (touche Q), empilement au sol, objets qui brûlent dans la lave.

## Critères d'acceptation (« Done when »)

- [ ] Casser un bloc fait apparaître un objet visible qui tombe et se pose au sol.
- [ ] Passer dessus l'ajoute à l'inventaire (compteur +1 visible).
- [ ] Les objets ne traversent pas les sols ni les murs.
- [ ] Les feuilles ne dropent rien.
- [ ] Un objet oublié 5 min disparaît.

## Notes techniques

- Maillage : un petit `Mesh` par entité suffit à cette échelle (pas d'instancing nécessaire) ;
  supprimer le mesh à la despawn pour éviter les fuites GPU.
- Le ramassage doit fonctionner pendant que le joueur saute/nage (pas seulement au sol).

## Tests attendus

- `finishMining` sur terre → 1 entité « terre » à la position du bloc.
- Simulation de gravité : l'entité finit posée sur le bloc solide (`vel.y === 0`, `y` aligné).
- Joueur à 1 bloc → ramassage ; à 5 blocs → pas de ramassage.
- Âge > limite → entité supprimée.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
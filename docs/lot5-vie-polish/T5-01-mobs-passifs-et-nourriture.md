# T5-01 — Mobs passifs et nourriture

> Lot 5 — Vie et polish · Priorité : **moyenne** · Taille : **grosse** · Dépend de : lots 1 et 2 · Statut : `À faire`

## Objectif

Peupler le monde de créatures inoffensives (cochons, vaches) et introduire la boucle
« chasser → manger → survivre ».

## Périmètre

- **Framework d'entités** : liste `mobs` avec physique AABB réutilisant la grille
  (`collidesAt`, gravité, saut d'1 bloc — la logique de step-up de `moveCollide`
  est réutilisable), maillée en boîtes procédurales (corps + tête + pattes,
  couleurs simples, pas de texture externe).
- **Cochon et vache** :
  - spawn : en journée, sur l'herbe, biome plaine, 8-32 blocs du joueur,
    cap ~8 passifs vivants (despawn au-delà de 64 blocs) ;
  - IA : errance (direction aléatoire changeante toutes les 3-6 s, gravité +
    collisions, saut d'obstacle d'1 bloc) ;
  - quand le joueur les frappe (clic gauche) : dégâts + **fuite** (course dans
    la direction opposée pendant ~3 s) ;
  - mort → drop : 1-2 viandes crues (item), ramassable (T2-02).
- **Nourriture** : item « viande » ; clic droit avec la viande en main →
  `healPlayer(+4)` (plafonné à 20, T1-01). Décision : **pas de barre de faim**
  (hors scope) — la nourriture soigne directement, la régénération passive
  reste absente.
- Viande crue vs cuite : la cuisson arrive avec le four (T3-04) ; la viande crue
  soigne +2, cuite +4 (option : la crue donne un malus ? Non — simplification :
  juste des valeurs de heal différentes).

## Hors périmètre

- Reproduction des mobs, élevage, selle/montage, baby mobs.

## Critères d'acceptation (« Done when »)

- [ ] Des cochons/vaches apparaissent en journée dans les plaines et déambulent.
- [ ] Ils ne traversent pas les murs et gravissent une marche d'1 bloc.
- [ ] Les frapper les fait fuir dans la direction opposée.
- [ ] Les tuer fait drop de la viande ramassable.
- [ ] Manger de la viande rend 4 hp (2 pour la crue), jamais au-dessus de 20.
- [ ] Le cap de mobs passifs est respecté ; les mobs éloignés despawnent.

## Notes techniques

- Le framework d'entités posé ici sera réutilisé par les zombies (T5-02) et
  éventuellement les objets (T2-02) : prévoir une liste générique avec
  `{ kind, pos, vel, hp, mesh }`.
- Les meshes des mobs : un `Group` de `BoxGeometry` par mob, supprimé au despawn.

## Tests attendus

- Spawn : conditions jour/plaine/herbe/distance respectées (chunk dédié).
- Errance : le mob change de direction sans traverser un mur (invariant de
  collision sur N frames simulées).
- Fuite : après un hit, la vélocité s'éloigne du joueur.
- Heal : clamp à 20 ; viande crue +2, cuite +4.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
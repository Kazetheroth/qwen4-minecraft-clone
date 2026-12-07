# Suivi — Lot 4 : Lumière

> Objectif : donner au monde une vraie lumière — soleil qui filtre, grottes noires,
> torches qui éclairent — via un moteur de propagation réutilisant le pattern BFS de l'eau.
>
> État global : 🔵 Planifié — **0/2** tickets terminés · Dernière mise à jour : 2026-12-07

## Tickets

| ID | Ticket | Priorité | Dépend de | Taille | Statut | Mis à jour |
|----|--------|----------|-----------|--------|--------|------------|
| T4-01 | [Moteur de lumière (propagation)](T4-01-moteur-de-lumiere.md) | haute | — | grosse | `À faire` | 2026-12-07 |
| T4-02 | [Torches](T4-02-torches.md) | moyenne | T4-01, T2-05, T3-02 | petite | `À faire` | 2026-12-07 |

Dépendances explicites :

- T4-01 n'a **aucune dépendance gameplay** (il peut être fait en avant-première si
  besoin), mais c'est le ticket le plus délicieux du plan (perf + maillage) :
  le réserver à un moment où la suite de tests est stable.
- T4-02 (torches) a besoin : du charbon (T3-02), des bâtons et du craft (T2-05),
  du moteur de lumière (T4-01).

⚠️ Performance : la propagation doit respecter le budget ms/frame déjà en place
pour le streaming (`updateWorld`) et les vagues d'eau (`FLOW_BUDGET`).

## Definition of Done du lot

- [ ] Les 2 tickets sont `Terminé`
- [ ] Suite de tests verte (lots 1-3 + nouveaux tests de régression du lot)
- [ ] Mesure perf : pas de chute de FPS notable avec RENDER_DIST=4 (à noter dans le SUIVI)
- [ ] `JOURNAL.md` : nouvelle section « Lot 4 — Lumière »
- [ ] Push sur `main` → déploiement GitHub Pages vérifié

## Journal du lot

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du lot et des 2 tickets |
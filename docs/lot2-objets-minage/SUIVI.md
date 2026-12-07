# Suivi — Lot 2 : Objets et minage

> Objectif : le cœur du gameplay — casser progressivement, ramasser des objets,
> gérer un inventaire, s'équiper d'outils et crafter.
>
> État global : 🔵 Planifié — **0/5** tickets terminés · Dernière mise à jour : 2026-12-07

## Tickets

| ID | Ticket | Priorité | Dépend de | Taille | Statut | Mis à jour |
|----|--------|----------|-----------|--------|--------|------------|
| T2-01 | [Dureté des blocs et casse progressive](T2-01-durete-et-casse-progressive.md) | haute | — | moyenne | `À faire` | 2026-12-07 |
| T2-02 | [Entités-objets : drops et ramassage](T2-02-entites-objets.md) | haute | T2-01 | moyenne | `À faire` | 2026-12-07 |
| T2-03 | [Inventaire et hotbar dynamiques](T2-03-inventaire-et-hotbar.md) | haute | — | grosse | `À faire` | 2026-12-07 |
| T2-04 | [Outils et durabilité](T2-04-outils-et-durabilite.md) | haute | T2-03 | moyenne | `À faire` | 2026-12-07 |
| T2-05 | [Craft : établi et recettes](T2-05-craft-et-tabli.md) | haute | T2-03, T2-04 | grosse | `À faire` | 2026-12-07 |

Ordre conseillé : T2-01 → T2-02 → T2-03 → T2-04 → T2-05.
(T2-03 peut être préparé en parallèle de T2-01/T2-02 : le modèle d'inventaire
n'a pas besoin que les drops existent pour être testé.)

⚠️ **Changement UX majeur de ce lot** : la hotbar actuelle (9 blocs gratuits et
infinis) devient un inventaire de survival. Le kit de départ (T2-03) doit rester
généreux pour préserver le fun du benchmark.

## Definition of Done du lot

- [ ] Les 5 tickets sont `Terminé`
- [ ] Suite de tests verte (lot 1 + nouveaux tests de régression du lot)
- [ ] `JOURNAL.md` : nouvelle section « Lot 2 — Objets et minage »
- [ ] Push sur `main` → déploiement GitHub Pages vérifié

## Journal du lot

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du lot et des 5 tickets |
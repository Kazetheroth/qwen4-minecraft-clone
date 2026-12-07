# Suivi — Lot 3 : Monde riche

> Objectif : un monde diversifié et valuable — biomes, minerais, nouveaux blocs,
> fusion au four, premières structures.
>
> État global : 🔵 Planifié — **0/5** tickets terminés · Dernière mise à jour : 2026-12-07

## Tickets

| ID | Ticket | Priorité | Dépend de | Taille | Statut | Mis à jour |
|----|--------|----------|-----------|--------|--------|------------|
| T3-01 | [Biomes](T3-01-biomes.md) | haute | — | grosse | `À faire` | 2026-12-07 |
| T3-02 | [Minerais et veines](T3-02-minerais-et-veines.md) | haute | T2-04 | moyenne | `À faire` | 2026-12-07 |
| T3-03 | [Nouveaux blocs et tuiles](T3-03-nouveaux-blocs-et-tuiles.md) | moyenne | T3-02 | moyenne | `À faire` | 2026-12-07 |
| T3-04 | [Four et fusion](T3-04-four-et-fusion.md) | moyenne | T3-02, T3-03 | moyenne | `À faire` | 2026-12-07 |
| T3-05 | [Structures : ruines](T3-05-structures-ruines.md) | basse | T3-03 | moyenne | `À faire` | 2026-12-07 |

Ordre conseillé : T3-01 (indépendant, peut précéder le lot 2 si besoin) puis
T3-02 → T3-03 → T3-04 ; T3-05 en fin de lot (optionnel si le temps manque).

Rappel : les IDs de blocs réservés sont listés dans `../README.md`
(11 pierre pavée, 12 neige, 13-16 minerais, 17 verre, 18 four).

## Definition of Done du lot

- [ ] Les tickets `Terminé` (T3-05 peut être repoussé explicitement avec note)
- [ ] Suite de tests verte (lots 1-2 + nouveaux tests de régression du lot)
- [ ] Déterminisme de la graine vérifié (biomes + minerais)
- [ ] `JOURNAL.md` : nouvelle section « Lot 3 — Monde riche »
- [ ] Push sur `main` → déploiement GitHub Pages vérifié

## Journal du lot

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du lot et des 5 tickets |
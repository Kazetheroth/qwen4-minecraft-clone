# Suivi — Lot 1 : Survie

> Objectif : transformer le bac à sable en jeu avec une boucle de survie —
> vie, dégâts (chute, noyade), mort et respawn.
>
> État global : 🟢 En cours — **3/4** tickets terminés · Dernière mise à jour : 2026-12-07

## Tickets

| ID | Ticket | Priorité | Dépend de | Taille | Statut | Mis à jour |
|----|--------|----------|-----------|--------|--------|------------|
| T1-01 | [Système de vie et barre de santé](T1-01-vie-et-sante.md) | haute | — | petite | `Terminé` | 2026-12-07 |
| T1-02 | [Dégâts de chute](T1-02-degats-de-chute.md) | haute | T1-01 | petite | `Terminé` | 2026-12-07 |
| T1-03 | [Noyade et bulles d'air](T1-03-noyade-et-air.md) | haute | T1-01 | moyenne | `Terminé` | 2026-12-07 |
| T1-04 | [Mort et respawn](T1-04-mort-et-respawn.md) | haute | T1-01 | moyenne | `À faire` | 2026-12-07 |

Ordre conseillé : T1-01 → T1-02 → T1-03 → T1-04 (T1-02 et T1-03 peuvent être faits en parallèle).

## Definition of Done du lot

- [ ] Les 4 tickets sont `Terminé`
- [ ] Suite de tests verte (34 existants + nouveaux tests de régression du lot)
- [ ] `JOURNAL.md` : nouvelle section « Lot 1 — Survie »
- [ ] Push sur `main` → déploiement GitHub Pages vérifié

## Journal du lot

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du lot et des 4 tickets |
| 2026-12-07 | T1-01 terminé : vie, dégâts, soins, 10 cœurs au HUD (suite 45/45) |
| 2026-12-07 | T1-02 terminé : dégâts de chute > 3 blocs, exemptions eau/vol (suite 51/51) |
| 2026-12-07 | T1-03 terminé : jauge d'air, noyade 1 dég./s, 10 bulles au HUD (suite 59/59) |
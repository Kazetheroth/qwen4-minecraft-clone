# Suivi — Lot 5 : Vie et polish

> Objectif : peupler et faire vivre le monde — mobs passifs et hostiles, sons
> procéduraux, polish sensoriel, confort (sauvegarde complète, lit).
>
> État global : 🔵 Planifié — **0/5** tickets terminés · Dernière mise à jour : 2026-12-07

## Tickets

| ID | Ticket | Priorité | Dépend de | Taille | Statut | Mis à jour |
|----|--------|----------|-----------|--------|--------|------------|
| T5-01 | [Mobs passifs et nourriture](T5-01-mobs-passifs-et-nourriture.md) | moyenne | lots 1 et 2 | grosse | `À faire` | 2026-12-07 |
| T5-02 | [Mobs hostiles : zombies](T5-02-zombies.md) | haute | T4-01, T5-01 | moyenne | `À faire` | 2026-12-07 |
| T5-03 | [Sons procéduraux (WebAudio)](T5-03-sons-proceduraux.md) | moyenne | — | moyenne | `À faire` | 2026-12-07 |
| T5-04 | [Polish : bobbing, FOV, options](T5-04-polish-bobbing-fov-options.md) | basse | — | moyenne | `À faire` | 2026-12-07 |
| T5-05 | [Confort : sauvegarde joueur et lit](T5-05-sauvegarde-joueur-et-lit.md) | basse | lot 2 | moyenne | `À faire` | 2026-12-07 |

Dépendances :

- T5-02 (zombies) exige le moteur de lumière (T4-01) pour les règles de spawn ;
- T5-01 (nourriture) exige la santé (lot 1) et les items/drops (lot 2) ;
- T5-03, T5-04 et T5-05 sont indépendants des autres tickets du lot
  (T5-05 exige l'inventaire du lot 2).

Ordre conseillé : T5-01 → T5-02 → T5-05 → T5-03 → T5-04.

## Definition of Done du lot

- [ ] Les 5 tickets sont `Terminé`
- [ ] Suite de tests verte (lots 1-4 + nouveaux tests de régression du lot)
- [ ] `JOURNAL.md` : section « Lot 5 — Vie et polish » + bilan global du projet
- [ ] Push sur `main` → déploiement GitHub Pages vérifié
- [ ] Une partie complète de ~10 min est rejouable de bout en bout (création →
      mine → craft → construit → survit à la nuit) — test humain à noter dans le SUIVI

## Journal du lot

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du lot et des 5 tickets |
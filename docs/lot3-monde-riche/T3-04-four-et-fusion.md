# T3-04 — Four et fusion

> Lot 3 — Monde riche · Priorité : **moyenne** · Taille : **moyenne** · Dépend de : T3-02, T3-03 · Statut : `À faire`

## Objectif

Premier bloc « machine » : le four (ID 18) fusionne minerais et sable, avec du
carburant — la porte d'entrée vers le fer et le verre.

## Périmètre

- **Bloc four** (ID 18) : texture pierre + face avant « gueule » ; solide ;
  craft : 8 pierre pavée (recette en couronne, T2-05) — la recette exige de la
  pierre pavée, donc minage ≥ pioche bois, cohérent avec la progression.
- **UI four** (clic droit) : 3 slots verticaux — **ingrédient**, **carburant**,
  **résultat** — + flèche de progression ; ouverture = pause du jeu (pattern inventaire).
- **Recettes de fusion** :

  | Ingrédient | Carburant | Résultat | Temps |
  |------------|-----------|----------|-------|
  | Minerai de fer | charbon | lingot de fer | 10 s |
  | Minerai d'or | charbon | lingot d'or | 10 s |
  | Sable | charbon | verre | 10 s |
  | (viande crue, lot 5) | charbon | viande cuite | 10 s |

- **Carburant** : charbon = 8 fusions, planches = 1,5 fusion (décision : planches
  = 1 fusion, plus simple) ; le carburant se consomme en continu pendant la fusion.
- **Fonctionnement** : si ingrédient + carburant présents et recette valide →
  progression ; à 100 % → ingrédient consommé, résultat dans le slot sortie ;
  le joueur récupère en cliquant.
- **Persistance** : l'état des fours (contenu + progression) est sauvegardé dans
  localStorage au même titre que les mods de chunks (`saveMods`/`loadMods`),
  indexé par position monde. Un four déchargé garde son état.

## Hors périmètre

- Four amélioré, blaze powder, fusion multiple en série, time-off speed.

## Critères d'acceptation (« Done when »)

- [ ] Le four se craft (8 pierre pavée), se pose, s'ouvre au clic droit.
- [ ] Sable + charbon → verre après ~10 s de jeu (le temps s'écoule pendant qu'on joue).
- [ ] Minerai de fer + charbon → lingot de fer (utilisable pour la pioche fer, T2-05).
- [ ] Sans carburant : aucune progression ; carburant épuisé : pause tant qu'on n'en rajoute pas.
- [ ] Quitter/recharger la page : le contenu du four est toujours là.

## Notes techniques

- La boucle de fusion tourne dans `animate()` même four ouvert (le jeu est « en pause »
  pour le joueur mais le four continue — comme Minecraft).
- `matchRecipe` du moteur de craft (T2-05) peut être généralisé en moteur
  « shapeless/shapeful » réutilisable pour la fusion.

## Tests attendus

- Fusion : sable + charbon → verre au bout du temps simulé ; consommation du carburant.
- Recette invalide (pierre + charbon) → rien ne se passe.
- Persistance : round-trip save/load de l'état du four.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
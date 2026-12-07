# T3-05 — Structures : ruines

> Lot 3 — Monde riche · Priorité : **basse** · Taille : **moyenne** · Dépend de : T3-03 · Statut : `À faire`

## Objectif

Premier contenu « exploratoire » : de petites ruines générées dans le monde, avec du loot.

## Périmètre

- **Structure « ruine »** : petite pièce (5×5×4 max) en briques/pierre pavée,
  partiellement ensevelie, un trou de toit éventuel.
- **Placement déterministe** : même mechanism que les arbres — hash de la position
  monde + seuil de rareté (décision : ~1 ruine pour 40×40 chunks, hors océan et hors
  8 blocs du spawn pour ne pas gêner le démarrage).
- **Contenu** : un « coffre » simple ? Non — pas de coffre avant plus tard.
  Le loot est posé directement dans la pièce : 3-6 items sur des blocs
  (bâtons, planches, minerai de fer, briques) — ou en entités-objets (T2-02)
  au moment de la génération du chunk (décision : entités-objets, plus dynamique).
- La structure s'écrit dans les données du chunk à la génération (comme `stampTree`),
  donc elle est couverte par la sauvegarde de mods si le joueur la modifie.
- Variantes (option si budget) : ruine inondée (sous la mer) avec de l'eau à l'extérieur.

## Hors périmètre

- Donjons avec spawner, villages, temples, coffre + verrou.

## Critères d'acceptation (« Done when »)

- [ ] Des ruines apparaissent dans le monde, déterministes pour une graine.
- [ ] Elles sont rares et jamais au spawn ni sous l'océan (sauf variante noyée optionnelle).
- [ ] L'intérieur est accessible et cohérent (pas de bloc flottant, pas de mur opaque partout).
- [ ] Le loot est présent au sol sous forme d'entités ramassables.
- [ ] Générer le chunk deux fois → même ruine (déterminisme).

## Notes techniques

- Réutiliser le pattern `stampTree(data, ...)` : une fonction `stampRuin(data, cx, cz)`
  qui écrit dans le `Uint8Array` du chunk avec les IDs briques/pierre pavée.
- Le seuil de rareté doit tenir compte des chunks déjà générés (pas de ruine dans
  les chunks non visités — cohérent avec le streaming).

## Tests attendus

- `biomeAt`/hash de placement : une zone dédiée contient une ruine ; la même zone
  régénérée est identique.
- Pas de ruine dans un rayon de 8 blocs du spawn.
- Le loot (entités) est bien créé avec le chunk.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
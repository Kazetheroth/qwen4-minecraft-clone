# T5-03 — Sons procéduraux (WebAudio)

> Lot 5 — Vie et polish · Priorité : **moyenne** · Taille : **moyenne** · Dépend de : — · Statut : `À faire`

## Objectif

Donner une bande-son au jeu **sans aucun fichier externe** : tous les sons sont
synthétisés à la volée en WebAudio (oscillateurs + bruit blanc).

## Périmètre

- **Moteur audio** : un `AudioContext` créé/réactivé au premier clic utilisateur
  (`startGame()` — contrainte autoplay des navigateurs) ; un bus master + un bus SFX.
- **Synthèse** : briques de base réutilisables —
  - bruit blanc filtré (passe-bas/bande) pour les pas, l'eau, la casse ;
  - oscillateurs (sine/saw/triangle) + enveloppe ADSR courte pour les impacts,
    le grognement, les clics UI.
- **Sons à brancher** :

  | Événement | Synthèse |
  |-----------|----------|
  | Pas (par matériau) | clic court de bruit filtré, le pitch varie selon herbe/terre/pierre/sable/neige |
  | Casser un bloc | bruit + petit craquement descendant |
  | Poser un bloc | clac sourd |
  | Dégâts (T1-xx) | golpe grave |
  | Plongée/surface (T1-03) | sweep de bruit (splash) |
  | Manger (T5-01) | mastication brève |
  | Grognement de zombie (T5-02) | saw grave vibrato |
  | Clic UI / craft | tick clair |

- **Atténuation-distance** simple pour les sons de mobs (volume ~ 1/(1+d/8)).
- **Pas de musique** dans ce ticket (option : boucle ambiente très low-volume,
  bruit filtré lent — à décider à l'implémentation).

## Hors périmètre

- Sons 3D spatialisés (PannerNode) — le mixage distance suffit ;
- sons vocaux, musique composée.

## Critères d'acceptation (« Done when »)

- [ ] Aucun fichier audio externe ; l'`AudioContext` ne démarre qu'après un clic.
- [ ] Les pas sonnent différemment selon le bloc parcouru.
- [ ] Les événements principaux sont sonores : casse, pose, dégâts, splash, manger, grognement.
- [ ] Un son de mob s'atténue avec la distance.
- [ ] Le volume master/SFX se règle (branches avec T5-04) et survit au rechargement.

## Notes techniques

- Tout doit être testable en Node : le harnais stubera `AudioContext`
  (compter les appels `createOscillator`/`start` plutôt que d'entendre).
- Prévoir un pool/limitation (max ~8 sons simultanés) pour éviter les pics CPU.

## Tests attendus

- Stub `AudioContext` : casser un bloc → N nœuds audio créés et démarrés.
- Pas sur pierre vs herbe → paramètres de filtre différents.
- Volume master clampé 0-1 ; persistance localStorage.

## Suivi

| Date | Événement |
|------|-----------|
| 2026-12-07 | Création du ticket |
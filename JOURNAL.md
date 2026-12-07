# Clone Minecraft — Journal de développement

> Clone jouable de Minecraft en **un seul fichier** `index.html`, sans build ni serveur :
> seule dépendance externe = **Three.js r128** chargé via CDN.
> Monde voxel généré procéduralement, infini par chunks, avec physique, cycle jour/nuit et UI.

---

## 1. Objectif

Créer un clone de Minecraft jouable dans le navigateur, tenant dans un `index.html` autonome :

- rendu voxel 3D (Three.js),
- génération de terrain **procédurale et infinie** (chunks),
- **textures procédurales** (pixel art, aucun fichier image),
- contrôles **FPS** (pointer lock),
- **physique** AABB (gravité, collisions, saut),
- **cassage / pose** de blocs par raycast,
- **UI** (hotbar, crosshair, menu, stats),
- **cycle jour/nuit**,
- sauvegarde des modifications dans `localStorage`.

---

## 2. Architecture technique

| Élément | Choix |
|---|---|
| Fichier | `index.html` unique (~1250 lignes) |
| Rendu | Three.js r128 (CDN cdnjs) — seule dépendance |
| Monde | Chunks 16×16×64, stockés en `Uint8Array` |
| Index local | `lidx(x,y,z) = (y*16 + z)*16 + x` |
| Clé chunk | `"cx,cz"` dans une `Map` |
| Textures | Atlas 16×16 par tuile, généré sur `<canvas>` |
| Physique | AABB joueur 0,6×1,8, sous-pas à 120 Hz |
| Raycast | Algorithme DDA (Amanatides & Woo) |
| Persistance | `localStorage` (graine + modifications) |

### Constantes majeures

```js
CHUNK = 16        // taille XZ d'un chunk
HEIGHT = 64       // hauteur monde (Y)
SEA = 26          // niveau de la mer
RENDER_DIST = 4   // distance de rendu en chunks
DAY_LENGTH = 180  // durée d'un cycle jour/nuit (s)
REACH = 5         // portée du raycast

GRAVITY = 26      JUMP_V = 8.2
WALK = 4.3        SPRINT = 6.9       FLY_SPEED = 11
EYE = 1.62        P_HEIGHT = 1.8     P_RADIUS = 0.3
```

### Types de blocs (9)

| ID | Bloc | Solide | Tuiles |
|----|------|--------|--------|
| 0 | Air | – | – |
| 1 | Herbe | oui | haut=herbe, côtés=herbe/terre, bas=terre |
| 2 | Terre | oui | terre |
| 3 | Pierre | oui | pierre |
| 4 | Sable | oui | sable |
| 5 | Bois | oui | écorce / cernes |
| 6 | Feuilles | oui | feuilles |
| 7 | Eau | **non** | eau |
| 8 | Planches | oui | planches |
| 9 | Briques | oui | briques |

Hotbar (9 emplacements) : `Herbe, Terre, Pierre, Sable, Bois, Feuilles, Planches, Briques, Eau`.

---

## 3. Génération du monde

- **Bruit de Perlin 2D/3D**, graine initialisable (mulberry32 comme PRNG).
- `terrainHeight(x,z)` déterministe pour une graine donnée.
- Strates : herbe en surface, terre dessous, pierre en profondeur.
- **Niveau de la mer** (`SEA=26`) : les dépressions sous la mer se remplissent d'eau.
- **Arbres** : troncs + canopée générés sur les zones terrestres (hash déterministe).
- **Grottes** : creusées par bruit 3D (seuil 0.55).
- **Streaming** : les chunks sont générés/maillés progressivement autour du joueur
  (budget ms par frame pour éviter les saccades), et déchargés hors de portée.

---

## 4. Rendu

- **Atlas de textures procédural** : 11 tuiles 16×16 de pixel art dessinées sur canvas
  (herbe, terre, pierre, sable, bois, feuilles, eau, planches, briques…), réutilisées
  pour la hotbar.
- **Maillage par chunk** (`buildChunkMesh`) :
  - **culling des faces** : une face n'est émise que si le bloc voisin est transparent/air ;
  - **mesh opaque** et **mesh eau** séparés (transparence/tri corrects) ;
  - **ombrage par face** (haut +y le plus clair, bas le plus sombre) ;
  - **AO** (occlusion ambiante) via couleurs de sommets.
- Surbrillance du visé (`highlight`) + réutilisation des meshes au rechargement.

---

## 5. Joueur & contrôles

### Contrées (double disposition clavier)

| Action | Touches |
|---|---|
| Avancer | `W` / `Z` / `↑` |
| Reculer | `S` |
| Gauche / Droite | `A`/`Q` / `D` |
| Sauter / nager | `Espace` |
| Sprinter / plonger | `Maj` |
| **Vol** (double tape) | `Espace` ×2 |
| Select bloc | `1`–`9` ou molette |
| Casser / Poser | Clic gauche / Clic droit |

### Physique

- **AABB** joueur (rayon 0,3, hauteur 1,8), résolution axe par axe (`resolveAxis`).
- **Sous-pas à 120 Hz** (`moveCollide`) pour éviter le tunneling en sprint/chute rapide.
- Gravité, saut, atterrissage (`onGround`).
- **Raycast DDA** (`raycastVoxel`) pour le visé (casse/pose), portée `REACH=5`.
- **Vol** activable/désactivable par double tape sur Espace.
- Respawn automatique si chute sous `y = -12`.

---

## 6. Cycle jour/nuit

- `updateSky(dt)` fait tourner le soleil (`DirectionalLight`) autour du joueur.
- Intensité lumineuse et couleur du ciel/bruit interpolées selon l'angle.
- `DAY_LENGTH = 180` secondes pour un cycle complet.

---

## 7. Interface (UI)

- **Menu** initial avec les commandes (français), bouton « Jouer ».
- **Pointer Lock** au clic ; `Échap` met en pause.
- **Crosshair** central, **hotbar** 9 blocs avec aperçu en pixel art.
- **Stats** (FPS + coordonnées + mode vol) en haut.
- **Effet « sous l'eau »** (`#waterfx`) lorsque la tête est immergée.

---

## 8. Sauvegarde / chargement

- La **graine** est stockée (`mcw_seed`) ; les **modifications** joueur par chunk
  (`mcw_mods_<seed>`) dans `localStorage`.
- `scheduleSave()` (debounce 1,2 s) → `saveMods()` ; `loadMods()` au chargement.

---

## 9. Correctifs « gameplay eau »

Deux bugs signalés par l'utilisateur ont été corrigés :

> *« je ne peux pas sortir de l'eau sans casser un bloc, et il n'y a pas de physique
> de l'eau (si je casse un bloc à côté de l'eau alors l'eau ne s'y déverse pas) »*

### 9.1 Sortie d'eau

Dans `updatePlayer()` / `moveCollide()` :

- **Flottabilité** *(comportement remplacé ensuite — voir §11)* : sans touche, le joueur
  remontait doucement (`vel.y += 12·dt`, plafonné à 2.1) ; `Espace` nage vers la surface ;
  `Maj` plonge (plafond −3.5).
- **Marche automatique** : si le déplacement horizontal est bloqué, le joueur gravit une
  marche d'**1 bloc** sans sauter — au sol **et** dans l'eau. C'est ce qui permet de
  sortir d'un bassin sur une berge sans casser de bloc.
- **Impulsion de sortie renforcée** : obstacle trop haut + `Espace` maintenu **dans l'eau**
  = impulsion `v.y = 6.5` pour gravir la berge d'un seul élan.
- Fonction auxiliaire `collidesAt(px,py,pz)` pour tester une position sans la valider.

### 9.2 Physique / déversement de l'eau

Nouveau simulateur (`disturbWater`, `canFlowInto`, `updateWaterFlow`) :

- Casser un bloc **touché par de l'eau** (via `tryBreak` → `disturbWater`) amorce un
  **écoulement BFS** dans l'espace libéré.
- **Propagation latérale limitée** à `MAX_FLOW = 7` blocs depuis le point de débordement.
- **Chute verticale illimitée** (la descente est « gratuite » en distance).
- L'eau **ne monte jamais spontanément** : une case ne se remplit que s'il y a de l'eau
  **au-dessus** (chute) ou de l'eau **de côté avec un support en dessous**.
- Pas de fuite dans les **chunks non chargés**.
- Traitement **par vagues** (`FLOW_INTERVAL = 0.22 s`, `FLOW_BUDGET = 96` blocs/vague)
  pour éviter les chutes de images.

Constantes :

```js
MAX_FLOW = 7        // portée latérale max
FLOW_INTERVAL = 0.22  // s entre deux vagues
FLOW_BUDGET = 96    // blocs inondés max par vague
```

---

## 10. Correctifs « physique : saut sous terre »

Bug signalé par l'utilisateur : *« quand je saute, que je casse un bloc en étant sous
terre, je me fait téléporter à la surface »*. Deux défauts distincts de la physique du
joueur ont été corrigés.

### 10.1 Téléportation à travers un plafond (`resolveAxis`)

**Symptôme** : en sautant dans une pièce souterraine de 2 blocs de haut, le joueur est
éjecté *à travers* le plafond et se retrouve à la surface.

**Cause** : l'AABB du joueur (largeur 0,6) **chevauche deux colonnes** de blocs.
`resolveAxis(1)` bouclait sur toutes les colonnes **sans figer la direction verticale**.
À la montée, la 1re colonne trouve le plafond → snap + `v.y = 0`. La boucle continuait
sur la 2e colonne, qui trouvait le **même** bloc plafond ; mais comme `v.y ≤ 0` elle
tombe dans la branche « sol » → `p.y = by + 1` → le joueur était **posé sur le toit**
du plafond.

**Correctif** : figer la direction verticale **avant** la boucle
(`const rising = a === 1 && v.y > 0`), collecter le plafond le plus bas (`ceilBy`)
pendant la montée, et appliquer le snap seulement **après** la boucle
(`p.y = ceilBy - P_HEIGHT - ε`, `v.y = 0`).

### 10.2 Marche automatique en l'air (`moveCollide`)

**Symptôme** : la « marche automatique » (gravir une marche d'1 bloc) était autorisée
**en l'air** dès que `v.y > 0`, permettant à 120 Hz de gravir un escalier en plein saut
(double saut / « escalade fulgurante »).

**Cause** : la condition de step-up `(onGround || inWater || v.y > 0)` laissait passer
l'ascension ; de plus le step-up passait `onGround = true`, ce qui relançait un saut
immédiat (double saut).

**Correctif** : borner l'exception `v.y > 0` à la **sortie d'eau** avec un minuteur
`tDepuisEau` (secondes écoulées depuis la dernière immersion) :

```js
(player.onGround || inWater || (v.y > 0 && tDepuisEau < 0.5))
```

La fenêtre de 0,5 s couvre l'élan de sortie d'un bassin **sans** permettre d'escalader
un terrain sec en l'air. `tDepuisEau` est remis à 0 dès que le joueur est dans l'eau.

### 10.3 Tests de régression ajoutés

- **Plafond** : pièce souterraine de 2 blocs, joueur à cheval sur 2 colonnes, saut
  maintenu 300 trames puis stabilisation → `maxY < 13` (jamais au-dessus du plafond)
  et position finale `y < 13` (resté dans la pièce).
- **Marche en l'air** : escalier de 6 marches + mur → invariant « aucun atterrissage en
  l'air » (`onGround && v.y > 0.5` ne se déclenche **jamais**) et progression freinée
  (`maxY` des 30 premières trames `< 13`).

Ces deux blocs **échouent sur la version boguée** et **passent sur la version corrigée**
— vérifié en rejouant la suite sur une variante boguée (`/tmp/mcw_game_bug.js`).

---

## 11. Correctifs « physique de l'eau : couler sans Espace »

Demande de l'utilisateur : *« j'aimerai que tu corrige la physique de l'eau car là on a une
physique qui nous pousse à la surface, hors la physique de minecraft nous fait couler si on
n'appuie pas sur espace »*.

### 11.1 Cause

La branche « dans l'eau, sans touche » appliquait une **flottabilité** (`vel.y += 12·dt`,
plafonné à +2.1) : le joueur remontait automatiquement vers la surface, à l'opposé du
comportement Minecraft où l'on coule si l'on ne nage pas.

### 11.2 Correctif

La branche au repos devient une **coulée régulière** — gravité réduite dans l'eau + traînée :

```js
player.vel.y -= 10 * dt;                    // gravité réduite dans l'eau
player.vel.y *= Math.max(0, 1 - 6 * dt);    // traînée => v. limite ≈ -1,7 m/s
```

Les autres commandes sont inchangées : `Espace` nage vers la surface (`vel.y = 4.2`),
`Maj` plonge (`vel.y -= 20·dt`, plafond −3.5). Le texte d'aide en jeu a été mis à jour en
conséquence (« on coule doucement, on remonte avec Espace, on plonge plus vite avec Maj »).

### 11.3 Test de régression

Bassin profond (chunk 43,43, eau de y=21 à 30), joueur à y=28, **aucune touche** :

- après 1 s : `y` diminue de plus de 0,5 m et `vel.y < 0` → le joueur **coule** ;
- puis 1 s avec `Espace` : `y` remonte de plus de 1,5 m → la nage marche toujours.

Ce test **échoue sur l'ancienne version flottante** (le joueur montait à y≈29,9 au lieu de
couler) et **passe sur la version corrigée**.

---

## 12. Suite de tests

Harnais Node (`/tmp/mcw_test.js`) avec stubs `THREE`/DOM, exécutant la logique réelle du jeu.

**Résultat final : 34 tests OK, 0 échec.**

Couverture :

- **Monde** : spawn, streaming (chunks/eau/herbe/sable/meshes), arbres, grottes,
  déterminisme de la graine.
- **Physique** : chute et atterrissage (`onGround`), anti-traversée de mur,
  raycast DDA (normale +y vers le bas, rien vers le ciel).
- **Rendu** : maillage d'un chunk plein (culling) sans erreur.
- **Sauvegarde** : graine stockée.
- **Eau** :
  - marche automatique → gravit une marche d'1 bloc ;
  - **sortie d'eau** sur la berge sans casser de bloc ;
  - **coulée** : sans touche le joueur coule (`y` diminue, `vel.y < 0`) ; avec `Espace` il remonte ;
  - **déversement** dans un bloc cassé près de l'eau ;
  - propagation latérale jusqu'à 7 blocs ;
  - pas de fontaine au-dessus de la surface ;
  - pas de fuite dans un chunk non chargé ;
  - eau qui tombe dans un puits creusé sous l'eau ;
  - lit de roche intact.
- **Régression physique (nouveau)** :
  - pas de téléportation à travers un plafond en sautant (pièce souterraine de 2 blocs) ;
  - pas de marche automatique en l'air (double saut / escalade fulgurante).

> Note : les tests de physique/raycast ont été rendus **déterministes** via un chunk plat
> dédié, car le spawn naturel de la graine de test tombe en pleine mer (le joueur y flotte).

---

## 13. Anomalies corrigées en cours de route

| Anomalie | Correction |
|---|---|
| Première écriture tronquée (JS cassé) | Réécriture complète et validée |
| Parenthèse manquante dans `terrainHeight` | Ajoutée |
| `solidAt()` planage sur blocs AIR | Garde `id !== AIR &&` |
| Grottes trop rares | Seuil abaissé 0.6 → 0.55 |
| Caractères chinois dans un texte d'aide | Remplacés par du français correct |
| Tests « au sol »/raycast en échec | Chunk plat déterministe (spawn en mer) |
| Test « puits » en échec | Puits réellement creusé sur toute sa hauteur |
| Téléportation à travers un plafond en sautant | `resolveAxis` fige la verticale + `ceilBy` (§10.1) |
| Marche automatique en l'air (double saut) | Exception bornée à la sortie d'eau via `tDepuisEau` (§10.2) |
| Physique de l'eau qui poussait à la surface | Coulée Minecraft : gravité réduite + traînée au repos (§11.2) |

---

## 14. Lot 1 — Survie : vie, dégâts, mort et respawn

Le bac à sable devient un jeu avec une boucle de survie. Quatre tickets
(`docs/lot1-survie/`), implémentés un par un avec un commit par ticket.

### 14.1 Système de vie (T1-01)

- `player.hp = MAX_HP (20)` ; `hurtPlayer(n, cause)` avec courte invulnérabilité,
  `healPlayer(n)`.
- HUD : 10 cœurs en pixel art (canvas 9×9, demi-cœurs), redessinés uniquement
  quand la santé change.

### 14.2 Dégâts de chute (T1-02)

- Suivi de `fallPeak` : toute chute de plus de 3 blocs inflige
  `hurtPlayer(distance − 3, 'chute')`.
- Exemptés : immersion dans l'eau, mode vol, atterrissage sur un bloc tendre.

### 14.3 Noyade et bulles d'air (T1-03)

- `player.air = MAX_AIR (300)` ; tête immergée (`headInWater`, mutualisé avec
  `#waterfx`) → −10 unités/s ; à la surface → +100 unités/s (plein en 3 s).
- `air <= 0` → `drownTimer` cumule : 1 dégât `'noyade'` par seconde tant que
  le joueur reste sous l'eau.
- HUD : 10 bulles au-dessus des cœurs (une bulle par tranche de 30 unités d'air).

### 14.4 Mort et respawn (T1-04)

- `hp <= 0` → `onPlayerDeath()` : `player.dead = true`, `state = 'dead'`,
  contrôles et physique coupés (gardes en tête de `updatePlayer()` et `keydown`),
  overlay de mort plein écran avec la cause (`DEATH_MESSAGES` : « Vous êtes
  tombé trop haut », « Vous vous êtes noyé »), bouton **« Réapparaître »**.
- `respawn()` étendu : `hp`/`air`/`vel`/`fly`/`fallPeak`/`drownTimer` remis à
  neuf, inventaire **conservé** (pas de drop — décision du ticket).
- **Spawn terrestre garanti** : `findSpawnY()` remplacée par la fonction pure
  `findSpawn(wx, wz)` → recherche en anneau carré `r = 0..64` de la colonne
  voisine la plus proche **au-dessus du niveau de la mer et sans arbre**
  (même `hash01` que le générateur), renvoyant `{x, y, z}`. Motif : le spawn
  historique pouvait tomber en pleine mer — la graine « monde-survie » est
  océanique près de (8,8) (première terre à ~54 blocs). Repli si aucune terre à
  64 blocs : fond des eaux de la colonne demandée, le joueur flotte et peut
  rejoindre la surface.

### 14.5 Tests du lot

- Harnais Node `tests/run.js` (stubs `THREE`/DOM) : 34 tests existants +
  39 nouveaux → **73/73 verts**.
- Variante boguée (`tests/buggy.js`, `node tests/run.js --buggy`) : échoue
  comme prévu (les blocs « survie » sont sautés par garde `typeof`) — la suite
  détecte bien les régressions.

---

## 15. Comment lancer

Ouvrir simplement `index.html` dans un navigateur moderne (double-clic ou
`file://`). Aucune installation ni serveur requis. Cliquer pour verrouiller la souris
et jouer ; `Échap` pour pause.

---

*Document mis à jour le 7 décembre 2026 — état final validé par la suite de tests (73/73),
corrections « eau », « physique : saut sous terre », « couler sans Espace » et Lot 1 (survie) inclus.*
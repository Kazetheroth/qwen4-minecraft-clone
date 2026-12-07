# 🧱 MineCraft Web — Clone voxel jouable dans le navigateur

> 🎮 **Jouer en ligne : <https://kazetheroth.github.io/qwen4-minecraft-clone/>**

Clone jouable de Minecraft tenant dans **un seul fichier** `index.html` (~1260 lignes),
sans build ni serveur. Seule dépendance externe : **Three.js r128** chargé via CDN.

🧪 **Benchmark de qualité — Qwen4 35B A3B** : ce projet évalue la capacité du modèle
**Qwen4 35B A3B** à développer un jeu 3D web complet (rendu voxel, physique, génération
procédurale de monde, gameplay) en un seul fichier HTML. Le jeu a été intégralement
généré par le modèle, puis itéré via des retours de gameplay (physique de l'eau,
collisions, etc.) jusqu'à validation par une suite de 34 tests de régression.

---

## ✨ Fonctionnalités

- **Monde voxel procédural et infini** — chunks 16×16×64 générés à la volée (bruit de
  Perlin, graine déterministe), avec mers, plages, arbres et grottes.
- **Textures 100 % procédurales** — atlas de pixel art dessiné sur canvas, aucun fichier image.
- **Physique FPS complète** — gravité, collisions AABB, saut, sprint, marche automatique,
  vol (double tape sur Espace).
- **Physique de l'eau façon Minecraft** — on coule doucement sans touche, on nage vers la
  surface avec Espace, on plonge avec Maj ; l'eau se déverse dans les blocs cassés (écoulement
  BFS, portée latérale de 7 blocs).
- **Cassage / pose de blocs** par raycast DDA, avec surbrillance du bloc visé.
- **Cycle jour/nuit** — soleil qui tourne, ciel et lumières interpolés (cycle de 180 s).
- **UI complète en français** — menu, hotbar 9 blocs, crosshair, stats (FPS, coordonnées),
  effet « sous l'eau », pause via Échap.
- **Sauvegarde automatique** — graine et modifications du monde conservées dans `localStorage`.

## 🕹️ Contrôles

| Action | Touches |
|---|---|
| Se déplacer | `Z/Q/S/D` ou `W/A/S/D` ou flèches |
| Souris | Regarder autour (clic pour verrouiller la souris) |
| Sauter / nager vers le haut | `Espace` |
| Sprinter / plonger | `Maj` |
| Voler | `Espace` ×2 (double tape) |
| Choisir un bloc | `1`–`9` ou molette |
| Casser un bloc | Clic gauche |
| Poser un bloc | Clic droit |
| Pause | `Échap` |

Dans l'eau : on **coule** si on ne fait rien, `Espace` pour remonter, `Maj` pour plonger.

## 🚀 Lancement

**En ligne** : ouvrez simplement <https://kazetheroth.github.io/qwen4-minecraft-clone/>.

**En local** : aucun install ni serveur requis — ouvrez `index.html` dans un navigateur
moderne (double-clic, ou `file://`). Une connexion internet est nécessaire au premier
chargement (Three.js via CDN).

## 🔧 Détails techniques

| Élément | Choix |
|---|---|
| Fichier | `index.html` unique (HTML + CSS + JS) |
| Rendu | Three.js r128 (CDN cdnjs) |
| Monde | Chunks `Uint8Array`, streaming avec budget ms par frame |
| Textures | Atlas 16×16 par tuile généré sur `<canvas>` |
| Physique | AABB 0,6×1,8, sous-pas à 120 Hz (anti-tunneling) |
| Raycast | Algorithme DDA (Amanatides & Woo), portée 5 blocs |
| Persistance | `localStorage` (graine + modifications par chunk) |

9 types de blocs : herbe, terre, pierre, sable, bois, feuilles, eau, planches, briques.

## 📖 Journal de développement

L'historique complet du projet (architecture, correctifs de physique — eau, plafonds,
double saut — et suite de tests 34/34) est documenté dans [JOURNAL.md](JOURNAL.md).

## 📦 Déploiement

Le site est publié via **GitHub Pages** et **GitHub Actions** : chaque push sur `main`
déclenche le workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) qui
redéploie automatiquement le jeu.
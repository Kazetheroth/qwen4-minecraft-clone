'use strict';
/* =====================================================================
   MINECRAFT WEB — clone voxel dans un seul fichier.
   Modules logiques : Noise, Textures, World/Chunk, Meshing, Player,
   Input, Raycast, UI, Renderer, Boucle principale.
   ===================================================================== */

// ---------------------------------------------------------------------
// Constantes globales
// ---------------------------------------------------------------------
const CHUNK = 16;            // taille XZ d'un chunk
const HEIGHT = 64;           // hauteur monde (Y)
const SEA = 26;              // niveau de la mer
const RENDER_DIST = 4;       // distance de rendu en chunks (>= 4 requis)
const DAY_LENGTH = 180;      // durée d'un cycle jour/nuit (secondes)
const REACH = 5;             // portée du raycast
const GRAVITY = 26;
const JUMP_V = 8.2;
const WALK = 4.3, SPRINT = 6.9, FLY_SPEED = 11;
const EYE = 1.62, P_HEIGHT = 1.8, P_RADIUS = 0.3;

const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, SAND = 4,
      LOG = 5, LEAVES = 6, WATER = 7, PLANKS = 8, BRICK = 9;

const BLOCK_NAMES = { 1:'Herbe', 2:'Terre', 3:'Pierre', 4:'Sable', 5:'Bois',
                      6:'Feuilles', 7:'Eau', 8:'Planches', 9:'Briques' };

// Définition des blocs. tiles[] = index de tuile par face, ordre :
// +x, -x, +y (haut), -y (bas), +z, -z.  solid = bloque le joueur.
const BLOCKS = [null,
  { name:'Herbe',    tiles:[1,1,0,2,1,1],        solid:true  },
  { name:'Terre',    tiles:[2,2,2,2,2,2],        solid:true  },
  { name:'Pierre',   tiles:[3,3,3,3,3,3],        solid:true  },
  { name:'Sable',    tiles:[4,4,4,4,4,4],        solid:true  },
  { name:'Bois',     tiles:[5,5,6,6,5,5],        solid:true  },
  { name:'Feuilles', tiles:[7,7,7,7,7,7],        solid:true  },
  { name:'Eau',      tiles:[8,8,8,8,8,8],        solid:false },
  { name:'Planches', tiles:[9,9,9,9,9,9],        solid:true  },
  { name:'Briques',  tiles:[10,10,10,10,10,10],  solid:true  },
];

// Les 6 faces d'un cube, avec winding CCW vu de l'extérieur, UV et ombrage.
const FACES = [
  { dir:[ 1,0,0], axis:0, shade:0.65, corners:[ {p:[1,0,0],uv:[0,0]}, {p:[1,1,0],uv:[0,1]}, {p:[1,1,1],uv:[1,1]}, {p:[1,0,1],uv:[1,0]} ] },
  { dir:[-1,0,0], axis:0, shade:0.65, corners:[ {p:[0,0,0],uv:[0,0]}, {p:[0,0,1],uv:[1,0]}, {p:[0,1,1],uv:[1,1]}, {p:[0,1,0],uv:[0,1]} ] },
  { dir:[0, 1,0], axis:1, shade:1.00, corners:[ {p:[0,1,0],uv:[0,0]}, {p:[0,1,1],uv:[0,1]}, {p:[1,1,1],uv:[1,1]}, {p:[1,1,0],uv:[1,0]} ] },
  { dir:[0,-1,0], axis:1, shade:0.55, corners:[ {p:[0,0,0],uv:[0,0]}, {p:[1,0,0],uv:[1,0]}, {p:[1,0,1],uv:[1,1]}, {p:[0,0,1],uv:[0,1]} ] },
  { dir:[0,0, 1], axis:2, shade:0.80, corners:[ {p:[0,0,1],uv:[0,0]}, {p:[1,0,1],uv:[1,0]}, {p:[1,1,1],uv:[1,1]}, {p:[0,1,1],uv:[0,1]} ] },
  { dir:[0,0,-1], axis:2, shade:0.80, corners:[ {p:[1,0,0],uv:[0,0]}, {p:[0,0,0],uv:[1,0]}, {p:[0,1,0],uv:[1,1]}, {p:[1,1,0],uv:[0,1]} ] },
];

// Facteurs de luminosité selon le niveau d'occlusion ambiante (AO) 0..3
const AO_TABLE = [0.50, 0.68, 0.84, 1.00];

// Hotbar : 9 blocs placables
const HOTBAR = [GRASS, DIRT, STONE, SAND, LOG, LEAVES, PLANKS, BRICK, WATER];

// ---------------------------------------------------------------------
// Aléatoire déterministe + bruit de Perlin (2D et 3D) écrits à la main
// ---------------------------------------------------------------------
function mulberry32(a){
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fade(t){ return t * t * t * (t * (t * 6 - 15) + 10); }
function lerp(t, a, b){ return a + t * (b - a); }

function grad2(h, x, y){
  switch(h & 7){
    case 0: return  x + y;  case 1: return  x - y;
    case 2: return -x + y;  case 3: return -x - y;
    case 4: return  x;      case 5: return -x;
    case 6: return  y;      default: return -y;
  }
}
function grad3(h, x, y, z){
  const hh = h & 15;
  const u = hh < 8 ? x : y;
  const v = hh < 4 ? y : (hh === 12 || hh === 14 ? x : z);
  return ((hh & 1) ? -u : u) + ((hh & 2) ? -v : v);
}

class Perlin {
  constructor(seed){
    const rng = mulberry32(seed);
    const p = new Uint8Array(256);
    for(let i = 0; i < 256; i++) p[i] = i;
    for(let i = 255; i > 0; i--){           // mélange de Fisher-Yates seedé
      const j = (rng() * (i + 1)) | 0;
      const t = p[i]; p[i] = p[j]; p[j] = t;
    }
    this.p = new Uint8Array(512);
    for(let i = 0; i < 512; i++) this.p[i] = p[i & 255];
  }
  noise2(x, y){
    const p = this.p;
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const u = fade(xf), v = fade(yf);
    const A = p[X] + Y,     B = p[X + 1] + Y;
    return lerp(v,
      lerp(u, grad2(p[A],     xf,   yf),   grad2(p[B],     xf - 1, yf)),
      lerp(u, grad2(p[A + 1], xf,   yf-1), grad2(p[B + 1], xf - 1, yf-1)));
  }
  noise3(x, y, z){
    const p = this.p;
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y), zf = z - Math.floor(z);
    const u = fade(xf), v = fade(yf), w = fade(zf);
    const A  = p[X] + Y,     AA = p[A] + Z,     AB = p[A + 1] + Z;
    const B  = p[X + 1] + Y, BA = p[B] + Z,     BB = p[B + 1] + Z;
    return lerp(w,
      lerp(v,
        lerp(u, grad3(p[AA],   xf,   yf,   zf),   grad3(p[BA],   xf-1, yf,   zf)),
        lerp(u, grad3(p[AB],   xf,   yf-1, zf),   grad3(p[BB],   xf-1, yf-1, zf))),
      lerp(v,
        lerp(u, grad3(p[AA+1], xf,   yf,   zf-1), grad3(p[BA+1], xf-1, yf,   zf-1)),
        lerp(u, grad3(p[AB+1], xf,   yf-1, zf-1), grad3(p[BB+1], xf-1, yf-1, zf-1))));
  }
}

let per = null;          // instance Perlin courante (réinitialisée par seed)
let seedInt = 0;         // graine entière dérivée de la chaîne

function fbm2(x, z, oct){
  let s = 0, a = 1, f = 1, n = 0;
  for(let i = 0; i < oct; i++){ s += a * per.noise2(x * f, z * f); n += a; a *= 0.5; f *= 2; }
  return s / n;
}

// Hash déterministe 2D -> [0,1), dépendant de la graine (pour les arbres)
function hash01(x, z){
  let h = seedInt ^ Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function hashStr(s){
  let h = 2166136261;
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h | 0;
}

// Hauteur du terrain pour une colonne monde (fonction pure dépendant de per)
function terrainHeight(wx, wz){
  const cont = fbm2(wx * 0.0045, wz * 0.0045, 4);     // continents / océans
  const hill = fbm2(wx * 0.016 + 37.7, wz * 0.016 + 11.3, 3);
  let h = SEA - 5 + cont * 15 + Math.max(0, hill) * 11;
  h = Math.round(h);
  if(h < 1) h = 1;
  if(h > HEIGHT - 9) h = HEIGHT - 9;
  return h;
}
function caveAt(wx, wy, wz){ return per.noise3(wx * 0.045, wy * 0.075, wz * 0.045); }

// ---------------------------------------------------------------------
// Génération de textures procédurales (atlas 16x16 par tuile, pixel art)
// ---------------------------------------------------------------------
let tileCanvases = [];    // canvases 16x16 par tuile (réutilisés pour la hotbar)

function buildAtlas(){
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 16;                 // 16 tuiles de 16px en une rangée
  const g = cv.getContext('2d');
  const rng = mulberry32(987654321);
  tileCanvases = [];

  function px(tg, x, y, r, gg, b){
    tg.fillStyle = 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (b | 0) + ')';
    tg.fillRect(x, y, 1, 1);
  }
  function speckle(tg, base, amp){
    for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){
      const v = (rng() - 0.5) * 2 * amp;
      px(tg, x, y, base[0] + v, base[1] + v, base[2] + v);
    }
  }
  function makeTile(i, fn){
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const tg = c.getContext('2d');
    fn(tg);
    tileCanvases[i] = c;
    g.drawImage(c, i * 16, 0);
  }

  // 0 : haut de l'herbe
  makeTile(0, tg => {
    speckle(tg, [106,170,64], 22);
    for(let i = 0; i < 20; i++)
      px(tg, (rng()*16)|0, (rng()*16)|0, 86+rng()*20, 150+rng()*30, 50+rng()*20);
  });
  // 1 : côté de l'herbe (terre + bourlet vert irrégulier en haut)
  makeTile(1, tg => {
    speckle(tg, [121,85,58], 18);
    for(let x = 0; x < 16; x++){
      const d = 2 + ((rng()*3)|0);
      for(let y = 0; y < d; y++)
        px(tg, x, y, 96+rng()*30, 158+rng()*26, 58+rng()*18);
    }
  });
  // 2 : terre
  makeTile(2, tg => speckle(tg, [121,85,58], 20));
  // 3 : pierre
  makeTile(3, tg => {
    speckle(tg, [130,130,130], 16);
    for(let i = 0; i < 8; i++){
      const x = (rng()*14)|0, y = (rng()*14)|0;
      px(tg, x, y, 100,100,100); px(tg, x+1, y, 105,105,105);
    }
  });
  // 4 : sable
  makeTile(4, tg => speckle(tg, [219,206,155], 14));
  // 5 : côté du bois (stries verticales)
  makeTile(5, tg => {
    for(let x = 0; x < 16; x++){
      const s = [[108,74,43],[124,88,52],[92,62,36]][(rng()*3)|0];
      for(let y = 0; y < 16; y++){
        const v = (rng()-0.5)*10;
        px(tg, x, y, s[0]+v, s[1]+v, s[2]+v);
      }
    }
  });
  // 6 : dessus du bois (cernes)
  makeTile(6, tg => {
    for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){
      const dx = x-7.5, dy = y-7.5;
      const d = Math.sqrt(dx*dx + dy*dy);
      const ring = (Math.floor(d) % 2 === 0) ? [176,140,90] : [146,112,66];
      const v = (rng()-0.5)*8;
      px(tg, x, y, ring[0]+v, ring[1]+v, ring[2]+v);
    }
  });
  // 7 : feuilles
  makeTile(7, tg => {
    speckle(tg, [58,122,42], 26);
    for(let i = 0; i < 26; i++)
      px(tg, (rng()*16)|0, (rng()*16)|0, 30+rng()*20, 80+rng()*30, 24+rng()*16);
  });
  // 8 : eau
  makeTile(8, tg => {
    speckle(tg, [56,106,196], 14);
    for(let i = 0; i < 6; i++){
      const y = (rng()*16)|0;
      for(let x = 0; x < 16; x++)
        if(rng() < 0.3) px(tg, x, y, 70+rng()*20, 120+rng()*20, 210+rng()*20);
    }
  });
  // 9 : planches
  makeTile(9, tg => {
    speckle(tg, [178,144,94], 12);
    for(let y = 0; y < 16; y += 4) for(let x = 0; x < 16; x++) px(tg, x, y, 120,92,56);
    for(let i = 0; i < 4; i++){
      const y = ((rng()*4)|0) * 4, x = (rng()*16)|0;
      for(let yy = y; yy < y+4; yy++) px(tg, x, yy, 130,100,62);
    }
  });
  // 10 : briques
  makeTile(10, tg => {
    speckle(tg, [150,74,58], 12);
    for(let y = 0; y < 16; y++){
      if(y % 4 === 0) for(let x = 0; x < 16; x++) px(tg, x, y, 200,190,175); // mortier horizontal
      const band = y >> 2, off = (band % 2) * 4;
      for(let x = 0; x < 16; x++) if((x + off) % 8 === 0) px(tg, x, y, 200,190,175);
    }
  });

  return cv;
}

// ---------------------------------------------------------------------
// Monde : chunks, données, modifications sauvegardées
// ---------------------------------------------------------------------
const chunks = new Map();     // "cx,cz" -> {cx,cz,data,mesh,wmesh,dirty}
let mods = new Map();         // "cx,cz" -> { indexLocal : id }  (modifs joueur)
let worldReady = false, activeSeed = '';

const lidx = (x, y, z) => (y * 16 + z) * 16 + x;   // index local dans un chunk

function chunkKey(cx, cz){ return cx + ',' + cz; }

function getBlockGlobal(wx, wy, wz){
  if(wy < 0) return STONE;
  if(wy >= HEIGHT) return AIR;
  const c = chunks.get(chunkKey(wx >> 4, wz >> 4));
  if(!c || !c.data) return AIR;
  return c.data[lidx(wx & 15, wy, wz & 15)];
}

function solidAt(wx, wy, wz){
  if(wy < 0) return true;
  if(wy >= HEIGHT) return false;
  const c = chunks.get(chunkKey(wx >> 4, wz >> 4));
  if(!c || !c.data) return true;      // zone non chargée = mur invisible
  const id = c.data[lidx(wx & 15, wy, wz & 15)];
  return id !== AIR && BLOCKS[id].solid;
}

function setLocal(data, px, pz, y, id, overwrite){
  if(px < 0 || px >= 16 || pz < 0 || pz >= 16 || y < 1 || y >= HEIGHT) return;
  const idx = lidx(px, y, pz);
  if(overwrite || data[idx] === AIR) data[idx] = id;
}

function stampTree(data, px, pz, wx, wz, h){
  const th = 4 + ((hash01(wx + 13, wz + 7) * 3) | 0);   // hauteur du tronc 4..6
  const top = h + th;
  for(let y = h + 1; y <= top; y++) setLocal(data, px, pz, y, LOG, true);
  for(let y = top - 1; y <= top + 1; y++){
    const r = (y <= top) ? 2 : 1;
    for(let dx = -r; dx <= r; dx++) for(let dz = -r; dz <= r; dz++){
      if(Math.abs(dx) === r && Math.abs(dz) === r){
        if(y === top + 1) continue;                       // pas de coins tout en haut
        if(hash01(wx + dx * 7 + y, wz + dz * 11) > 0.5) continue;
      }
      setLocal(data, px + dx, pz + dz, y, LEAVES, false); // ne remplace que l'air
    }
  }
}

function markNeighborDirty(cx, cz){
  const n = chunks.get(chunkKey(cx, cz));
  if(n && n.data) n.dirty = true;
}

function generateChunkData(c){
  const data = new Uint8Array(CHUNK * CHUNK * HEIGHT);
  const wx0 = c.cx * CHUNK, wz0 = c.cz * CHUNK;

  for(let lz = 0; lz < 16; lz++) for(let lx = 0; lx < 16; lx++){
    const wx = wx0 + lx, wz = wz0 + lz;
    const h = terrainHeight(wx, wz);
    const beach = h <= SEA + 1;
    for(let y = 0; y <= h; y++){
      let id;
      if(y === 0) id = STONE;                            // "bedrock" indestructible
      else if(y > h - 3) id = beach ? SAND : (y === h ? GRASS : DIRT);
      else id = STONE;
      data[lidx(lx, y, lz)] = id;
    }
    // grottes (bruit 3D) — on épargne les 2 dernières couches sous la surface
    const ymax = Math.min(h - 2, HEIGHT - 2);
    for(let y = 1; y <= ymax; y++)
      if(caveAt(wx, y, wz) > 0.55) data[lidx(lx, y, lz)] = AIR;
    // eau (mer / lacs) au-dessus du sol jusqu'au niveau de la mer
    for(let y = h + 1; y <= SEA; y++) data[lidx(lx, y, lz)] = WATER;
  }

  // arbres : zone élargie (±3) pour gérer ceux dont la canopée déborde du chunk
  for(let pz = -3; pz < 19; pz++) for(let px = -3; px < 19; px++){
    const wx = wx0 + px, wz = wz0 + pz;
    if(hash01(wx, wz) >= 0.008) continue;
    const h = terrainHeight(wx, wz);
    if(h <= SEA + 1 || h >= 48) continue;               // pas d'arbres sur plage/océan
    stampTree(data, px, pz, wx, wz, h);
  }

  // réappliquer les modifications du joueur éventuellement sauvegardées
  const m = mods.get(chunkKey(c.cx, c.cz));
  if(m) for(const k in m) data[k | 0] = m[k] | 0;

  c.data = data;
  c.dirty = true;
  markNeighborDirty(c.cx + 1, c.cz); markNeighborDirty(c.cx - 1, c.cz);
  markNeighborDirty(c.cx, c.cz + 1); markNeighborDirty(c.cx, c.cz - 1);
}

function disposeChunk(c){
  if(c.mesh){ scene.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; }
  if(c.wmesh){ scene.remove(c.wmesh); c.wmesh.geometry.dispose(); c.wmesh = null; }
}

// ---------------------------------------------------------------------
// Maillage par chunk (culling des faces cachées + AO par sommet)
// ---------------------------------------------------------------------
function culls(id){ return id !== AIR && id !== WATER; }  // feuille/pierre/etc.

let matOpaque = null, matWater = null;

function setMesh(c, prop, arr, mat){
  const old = c[prop];
  if(old){ scene.remove(old); old.geometry.dispose(); c[prop] = null; }
  if(arr.i.length === 0) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr.p, 3));
  geo.setAttribute('normal',   new THREE.Float32BufferAttribute(arr.n, 3));
  geo.setAttribute('uv',       new THREE.Float32BufferAttribute(arr.u, 2));
  geo.setAttribute('color',    new THREE.Float32BufferAttribute(arr.col, 3));
  geo.setIndex(arr.i);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(c.cx * CHUNK, 0, c.cz * CHUNK);
  scene.add(m);
  c[prop] = m;
}

function buildChunkMesh(c){
  const data = c.data, ox = c.cx * CHUNK, oz = c.cz * CHUNK;
  const A = { p:[], n:[], u:[], col:[], i:[] };   // opaques
  const W = { p:[], n:[], u:[], col:[], i:[] };   // eau

  function bget(x, y, z){
    if(y < 0) return STONE;
    if(y >= HEIGHT) return AIR;
    if(x >= 0 && x < 16 && z >= 0 && z < 16) return data[lidx(x, y, z)];
    return getBlockGlobal(ox + x, y, oz + z);
  }

  for(let y = 0; y < HEIGHT; y++)
  for(let z = 0; z < 16; z++)
  for(let x = 0; x < 16; x++){
    const id = data[lidx(x, y, z)];
    if(id === AIR) continue;
    const def = BLOCKS[id];
    const isW = id === WATER;
    const T = isW ? W : A;

    for(let f = 0; f < 6; f++){
      const F = FACES[f];
      const d = F.dir;
      const nb = bget(x + d[0], y + d[1], z + d[2]);
      // culling : une face n'est générée que si le voisin est de l'air ou de l'eau
      if(isW){ if(nb !== AIR) continue; }
      else if(nb !== AIR && nb !== WATER) continue;

      const tile = def.tiles[f];
      // AO par sommet (sauf pour l'eau)
      let ao = [3, 3, 3, 3];
      if(!isW){
        const nx = x + d[0], ny = y + d[1], nz = z + d[2];
        const a1 = (F.axis + 1) % 3, a2 = (F.axis + 2) % 3;
        for(let ci = 0; ci < 4; ci++){
          const cp = F.corners[ci].p;
          const s1 = cp[a1] * 2 - 1, s2 = cp[a2] * 2 - 1;
          const o1 = [nx, ny, nz]; o1[a1] += s1;
          const o2 = [nx, ny, nz]; o2[a2] += s2;
          const oc = [nx, ny, nz]; oc[a1] += s1; oc[a2] += s2;
          const b1 = culls(bget(o1[0], o1[1], o1[2])) ? 1 : 0;
          const b2 = culls(bget(o2[0], o2[1], o2[2])) ? 1 : 0;
          const bc = culls(bget(oc[0], oc[1], oc[2])) ? 1 : 0;
          ao[ci] = (b1 && b2) ? 0 : 3 - (b1 + b2 + bc);
        }
      }

      const base = T.p.length / 3;
      const shadeBase = F.shade;
      for(let ci = 0; ci < 4; ci++){
        const cn = F.corners[ci];
        T.p.push(x + cn.p[0], y + cn.p[1], z + cn.p[2]);
        T.n.push(d[0], d[1], d[2]);
        T.u.push((tile * 16 + 0.5 + cn.uv[0] * 15) / 256, (0.5 + cn.uv[1] * 15) / 16);
        const light = shadeBase * AO_TABLE[ao[ci]];
        T.col.push(light, light, light);
      }
      // inversion de la diagonale pour éviter les artefacts d'AO
      if(ao[0] + ao[2] < ao[1] + ao[3])
        T.i.push(base+1, base+2, base+3,  base+1, base+3, base+0);
      else
        T.i.push(base+0, base+1, base+2,  base+0, base+2, base+3);
    }
  }

  setMesh(c, 'mesh', A, matOpaque);
  setMesh(c, 'wmesh', W, matWater);
  c.dirty = false;
}

// ---------------------------------------------------------------------
// Streaming : chargement / déchargement incrémental des chunks
// ---------------------------------------------------------------------
function dist2(c){
  const dx = c.cx * CHUNK + 8 - player.pos.x, dz = c.cz * CHUNK + 8 - player.pos.z;
  return dx * dx + dz * dz;
}

function updateWorld(){
  const pcx = Math.floor(player.pos.x / CHUNK), pcz = Math.floor(player.pos.z / CHUNK);

  // décharger les chunks éloignés
  for(const [key, c] of chunks){
    if(Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz)) > RENDER_DIST + 1){
      disposeChunk(c);
      chunks.delete(key);
    }
  }

  // collecter les besoins (données puis maillage), triés par distance
  const dataQ = [], meshQ = [];
  for(let dz = -RENDER_DIST; dz <= RENDER_DIST; dz++)
  for(let dx = -RENDER_DIST; dx <= RENDER_DIST; dx++){
    const cx = pcx + dx, cz = pcz + dz, key = chunkKey(cx, cz);
    let c = chunks.get(key);
    if(!c){ c = { cx, cz, data:null, mesh:null, wmesh:null, dirty:false }; chunks.set(key, c); }
    if(!c.data) dataQ.push(c);
    else if(c.dirty) meshQ.push(c);
  }

  const t0 = performance.now();
  if(dataQ.length){
    dataQ.sort((a, b) => dist2(a) - dist2(b));
    for(const c of dataQ){ if(performance.now() - t0 > 4) break; generateChunkData(c); }
  }
  if(meshQ.length){
    meshQ.sort((a, b) => dist2(a) - dist2(b));
    let n = 0;
    for(const c of meshQ){ if(performance.now() - t0 > 9 || n >= 3) break; buildChunkMesh(c); n++; }
  }
}

// ---------------------------------------------------------------------
// Joueur : physique, collisions AABB, vol, nage
// ---------------------------------------------------------------------
const player = {
  pos: new THREE.Vector3(8.5, 40, 8.5),
  vel: { x:0, y:0, z:0 },
  yaw: 0, pitch: 0,
  onGround: false, fly: false,
};
const keys = { fwd:false, back:false, left:false, right:false, jump:false, sprint:false };
let selectedSlot = 0;
let currentHit = null;

function findSpawnY(wx, wz){
  for(let y = HEIGHT - 1; y >= 1; y--){
    const id = getBlockGlobal(wx, y, wz);
    if(id !== AIR && id !== WATER) return y + 1;
  }
  return SEA + 2;
}

function respawn(){
  const sy = findSpawnY(8, 8);
  player.pos.set(8.5, sy, 8.5);
  player.vel.x = player.vel.y = player.vel.z = 0;
  player.fly = false;
}

function resolveAxis(a){
  const p = player.pos, v = player.vel;
  const x0 = Math.floor(p.x - P_RADIUS), x1 = Math.floor(p.x + P_RADIUS);
  const y0 = Math.floor(p.y),            y1 = Math.floor(p.y + P_HEIGHT);
  const z0 = Math.floor(p.z - P_RADIUS), z1 = Math.floor(p.z + P_RADIUS);
  // Sens vertical figé avant la boucle : le premier plafond rencontre met
  // v.y à 0, et sans figeage le bloc suivant (2e colonne de l'AABB, 0,6 de
  // large) basculerait sur la branche « sol » et éjecterait le joueur à
  // travers le plafond quand il saute la tête devant. Retenir le plafond le
  // plus bas est aussi le correct si le plafond est en escalier.
  for(let bx = x0; bx <= x1; bx++)
  for(let bz = z0; bz <= z1; bz++)
  for(let by = y0; by <= y1; by++){
    if(!solidAt(bx, by, bz)) continue;
    if(a === 0){
      if(v.x > 0) p.x = bx - P_RADIUS - 0.0001;
      else if(v.x < 0) p.x = bx + 1 + P_RADIUS + 0.0001;
      v.x = 0;
    } else if(a === 1){
      if(v.y > 0){ p.y = by - P_HEIGHT - 0.0001; v.y = 0; }
      else { p.y = by + 1; v.y = 0; player.onGround = true; }
    } else {
      if(v.z > 0) p.z = bz - P_RADIUS - 0.0001;
      else if(v.z < 0) p.z = bz + 1 + P_RADIUS + 0.0001;
      v.z = 0;
    }
  }
}

function collidesAt(px, py, pz){
  const x0 = Math.floor(px - P_RADIUS), x1 = Math.floor(px + P_RADIUS);
  const y0 = Math.floor(py),            y1 = Math.floor(py + P_HEIGHT);
  const z0 = Math.floor(pz - P_RADIUS), z1 = Math.floor(pz + P_RADIUS);
  for(let bx = x0; bx <= x1; bx++)
  for(let bz = z0; bz <= z1; bz++)
  for(let by = y0; by <= y1; by++)
    if(solidAt(bx, by, bz)) return true;
  return false;
}

// secondes écoulées depuis la dernière immersion — autorise la dernière
// marche de sortie d'eau en l'air, rien d'autre.
let tDepuisEau = 99;

function moveCollide(h, inWater){
  const p = player.pos, v = player.vel;
  const sx = p.x, sz = p.z;
  const dx = v.x * h, dz = v.z * h;
  p.x += dx; resolveAxis(0);
  p.y += v.y * h; resolveAxis(1);
  p.z += dz; resolveAxis(2);

  // Marche automatique : une marche d'1 bloc est gravie sans sauter, au sol
  // comme dans l'eau — c'est ce qui permet de sortir de l'eau sur une berge.
  const blocked = (dx !== 0 && Math.abs(p.x - sx - dx) > 1e-9) ||
                  (dz !== 0 && Math.abs(p.z - sz - dz) > 1e-9);
  // Marche automatique en l'air refusée, sauf brièvement après une sortie
  // d'eau : avec v.y > 0 sans restriction, le joueur gravissait une marche
  // par sous-pas en plein saut (doubles sauts, escalade fulgurante des
  // escaliers). La fenêtre tDepuisEau < 0,5 s couvre l'élan de sortie.
  if(blocked && (dx !== 0 || dz !== 0) &&
     (player.onGround || inWater || v.y > 0)){
    const oy = p.y;
    const nx = p.x + dx, nz = p.z + dz;
    const ny = oy + 1;
    if(!collidesAt(nx, ny, nz)){
      p.x = nx; p.y = ny;
      resolveAxis(0); resolveAxis(2);
      if(v.y < 0) v.y = 0;                     // on se pose sur la marche
      player.onGround = true;
    } else {
      p.y = oy;
      // Obstacle trop haut : dans l'eau, saut maintenu = impulsion de sortie
      // plus forte, on gravit la berge d'un seul élan.
      if(inWater && keys.jump && v.y < 6.5) v.y = 6.5;
    }
  }
}

function updatePlayer(dt){
  // direction de déplacement selon le yaw
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  const fx = -sy, fz = -cy;          // avant
  const rx =  cy, rz = -sy;          // droite
  let mx = 0, mz = 0;
  if(keys.fwd){ mx += fx; mz += fz; }
  if(keys.back){ mx -= fx; mz -= fz; }
  if(keys.right){ mx += rx; mz += rz; }
  if(keys.left){ mx -= rx; mz -= rz; }
  const ml = Math.hypot(mx, mz);
  if(ml > 0){ mx /= ml; mz /= ml; }

  // détection de l'eau (pieds / tête)
  const fxp = Math.floor(player.pos.x), fzp = Math.floor(player.pos.z);
  const inWater = getBlockGlobal(fxp, Math.floor(player.pos.y + 0.4), fzp) === WATER
               || getBlockGlobal(fxp, Math.floor(player.pos.y + EYE), fzp) === WATER;
  const headInWater = getBlockGlobal(fxp, Math.floor(player.pos.y + EYE), fzp) === WATER;
  waterFxEl.classList.toggle('on', headInWater);
  tDepuisEau = inWater ? 0 : tDepuisEau + dt;

  // vitesse horizontale cible
  let speed = player.fly ? FLY_SPEED : (keys.sprint && !inWater ? SPRINT : WALK);
  if(inWater && !player.fly) speed *= 0.6;
  const rate = 1 - Math.exp(-(player.onGround || player.fly ? 12 : 3.5) * dt);
  player.vel.x += (mx * speed - player.vel.x) * rate;
  player.vel.z += (mz * speed - player.vel.z) * rate;

  // vitesse verticale
  if(player.fly){
    player.vel.y = (keys.jump ? FLY_SPEED : 0) + (keys.sprint ? -FLY_SPEED : 0);
  } else if(inWater){
    if(keys.jump){
      player.vel.y = 4.2;                       // nage vers la surface / sortie d'eau
    } else if(keys.sprint){
      player.vel.y -= 20 * dt;                 // plonge (Maj)
      if(player.vel.y < -3.5) player.vel.y = -3.5;
    } else {
      player.vel.y += 12 * dt;                 // flottabilité : remontée douce
      if(player.vel.y > 2.1) player.vel.y = 2.1;
      if(player.vel.y < -3.5) player.vel.y = -3.5;
    }
  } else {
    player.vel.y -= GRAVITY * dt;
    if(player.vel.y < -40) player.vel.y = -40;
    if(keys.jump && player.onGround){ player.vel.y = JUMP_V; player.onGround = false; }
  }

  // intégration par sous-pas (anti-tunneling, même en sprint/chute rapide)
  let rem = dt;
  player.onGround = false;
  while(rem > 1e-6){
    const h = Math.min(rem, 1 / 120);
    rem -= h;
    moveCollide(h, inWater);
  }

  if(player.pos.y < -12) respawn();
}

// ---------------------------------------------------------------------
// Raycast voxel (algorithme DDA / Amanatides & Woo)
// ---------------------------------------------------------------------
function raycastVoxel(ox, oy, oz, dx, dy, dz, maxDist){
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const sx = dx > 0 ? 1 : (dx < 0 ? -1 : 0);
  const syy = dy > 0 ? 1 : (dy < 0 ? -1 : 0);
  const sz = dz > 0 ? 1 : (dz < 0 ? -1 : 0);
  const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity;
  const tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity;
  const tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
  let tmx = dx  !== 0 ? (sx  > 0 ? (x + 1 - ox) : (ox - x)) * tdx : Infinity;
  let tmy = dy  !== 0 ? (syy > 0 ? (y + 1 - oy) : (oy - y)) * tdy : Infinity;
  let tmz = dz  !== 0 ? (sz  > 0 ? (z + 1 - oz) : (oz - z)) * tdz : Infinity;
  let nx = 0, ny = 0, nz = 0;
  for(let i = 0; i < 128; i++){
    const id = getBlockGlobal(x, y, z);
    if(id !== AIR && id !== WATER) return { x, y, z, nx, ny, nz };
    if(tmx < tmy && tmx < tmz){ if(tmx > maxDist) break; x += sx;  tmx += tdx; nx = -sx;  ny = 0;  nz = 0; }
    else if(tmy < tmz){         if(tmy > maxDist) break; y += syy; tmy += tdy; nx = 0; ny = -syy; nz = 0; }
    else {                      if(tmz > maxDist) break; z += sz;  tmz += tdz; nx = 0; ny = 0;  nz = -sz; }
  }
  return null;
}

function setBlockWorld(wx, wy, wz, id){
  const cx = Math.floor(wx / CHUNK), cz = Math.floor(wz / CHUNK);
  const c = chunks.get(chunkKey(cx, cz));
  if(!c || !c.data) return;
  const idx = lidx(wx & 15, wy, wz & 15);
  c.data[idx] = id;
  // enregistrer la modification pour la sauvegarde
  const key = chunkKey(cx, cz);
  let m = mods.get(key);
  if(!m){ m = {}; mods.set(key, m); }
  m[idx] = id;
  c.dirty = true;
  markNeighborDirty(cx + 1, cz); markNeighborDirty(cx - 1, cz);
  markNeighborDirty(cx, cz + 1); markNeighborDirty(cx, cz - 1);
  scheduleSave();
}

// ---------------------------------------------------------------------
// Simulation d'eau : l'eau se déverse dans les vides ouverts par le joueur.
// Propagation latérale limitée à MAX_FLOW blocs depuis le point de
// débordement ; la chute vertigineuse n'est pas limitée ; l'eau ne monte
// jamais spontanément (il faut de l'eau de côté + un support en dessous).
// ---------------------------------------------------------------------
const N6 = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const MAX_FLOW = 7;            // portée latérale max
const FLOW_INTERVAL = 0.22;    // secondes entre deux vagues d'écoulement
const FLOW_BUDGET = 96;        // blocs inondés max par vague
let flowTimer = 0;
const flowQueue = [];

// Après la destruction d'un bloc : si de l'eau touche l'endroit libéré,
// l'eau commence à s'y déverser.
function disturbWater(wx, wy, wz){
  for(const d of N6){
    if(getBlockGlobal(wx + d[0], wy + d[1], wz + d[2]) === WATER){
      flowQueue.push({ x:wx, y:wy, z:wz, d:0 });
      return;
    }
  }
}

// Une case d'air se remplit si : de l'eau au-dessus (l'eau tombe), ou
// de l'eau de côté avec un support en dessous (l'eau s'étale sans monter).
function canFlowInto(x, y, z){
  if(getBlockGlobal(x, y + 1, z) === WATER) return true;
  if(getBlockGlobal(x, y - 1, z) === AIR) return false;
  for(const d of N6){
    if(d[1] !== 0) continue;
    if(getBlockGlobal(x + d[0], y, z + d[2]) === WATER) return true;
  }
  return false;
}

function updateWaterFlow(dt){
  if(!flowQueue.length){ flowTimer = 0; return; }
  flowTimer -= dt;
  if(flowTimer > 0) return;
  flowTimer = FLOW_INTERVAL;
  let n = 0;
  while(flowQueue.length && n < FLOW_BUDGET){
    const f = flowQueue.shift(); n++;
    if(f.d > MAX_FLOW) continue;
    if(getBlockGlobal(f.x, f.y, f.z) !== AIR) continue;
    if(!canFlowInto(f.x, f.y, f.z)) continue;
    setBlockWorld(f.x, f.y, f.z, WATER);
    for(const d of N6){
      // la chute est "gratuite" en distance, le reste coûte 1
      flowQueue.push({ x:f.x + d[0], y:f.y + d[1], z:f.z + d[2],
                       d:f.d + (d[1] < 0 ? 0 : 1) });
    }
  }
}

function tryBreak(){
  if(!currentHit) return;
  if(currentHit.y <= 0) return;                 // lit de roche indestructible
  setBlockWorld(currentHit.x, currentHit.y, currentHit.z, AIR);
  disturbWater(currentHit.x, currentHit.y, currentHit.z);
}

function tryPlace(){
  if(!currentHit) return;
  const cx = currentHit.x + currentHit.nx;
  const cy = currentHit.y + currentHit.ny;
  const cz = currentHit.z + currentHit.nz;
  if(cy < 1 || cy >= HEIGHT) return;
  const target = getBlockGlobal(cx, cy, cz);
  if(target !== AIR && target !== WATER) return;
  // on ne pose pas un bloc à l'intérieur du joueur
  const p = player.pos;
  if(cx < p.x + P_RADIUS && cx + 1 > p.x - P_RADIUS &&
     cy < p.y + P_HEIGHT && cy + 1 > p.y &&
     cz < p.z + P_RADIUS && cz + 1 > p.z - P_RADIUS) return;
  setBlockWorld(cx, cy, cz, HOTBAR[selectedSlot]);
}

// ---------------------------------------------------------------------
// Sauvegarde / chargement des modifications (localStorage)
// ---------------------------------------------------------------------
let saveTimer = null;
function scheduleSave(){
  if(saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(saveMods, 1200);
}
function saveMods(){
  try{
    const arr = [];
    for(const [k, m] of mods) arr.push([k, m]);
    localStorage.setItem('mcw_mods_' + activeSeed, JSON.stringify(arr));
  }catch(e){ /* quota dépassé : on ignore */ }
}
function loadMods(seedStr){
  const out = new Map();
  try{
    const raw = localStorage.getItem('mcw_mods_' + seedStr);
    if(raw){
      const arr = JSON.parse(raw);
      for(const [k, m] of arr) out.set(k, m);
    }
  }catch(e){ /* JSON corrompu : on ignore */ }
  return out;
}

// ---------------------------------------------------------------------
// Initialisation du monde
// ---------------------------------------------------------------------
function initWorld(seedStr){
  for(const c of chunks.values()) disposeChunk(c);
  chunks.clear();
  flowQueue.length = 0; flowTimer = 0;
  activeSeed = seedStr;
  seedInt = hashStr(seedStr);
  per = new Perlin(seedInt);
  mods = loadMods(seedStr);
  worldReady = true;

  // pré-générer la zone de spawn (synchron) pour un atterrissage propre
  for(let dz = -1; dz <= 1; dz++) for(let dx = -1; dx <= 1; dx++){
    const c = { cx:dx, cz:dz, data:null, mesh:null, wmesh:null, dirty:false };
    chunks.set(chunkKey(dx, dz), c);
    generateChunkData(c);
  }
  respawn();
  dayTime = 0.3;                                // commence le matin
}

// ---------------------------------------------------------------------
// Rendu : scène, caméra, lumières, ciel jour/nuit, brouillard
// ---------------------------------------------------------------------
let scene, camera, renderer, ambient, sun, highlight;
const skyColor = new THREE.Color(0x87b4e8);
const C_DAY = [0.45, 0.68, 0.98], C_NIGHT = [0.012, 0.02, 0.06], C_DUSK = [0.95, 0.52, 0.22];
let dayTime = 0.3;

function initRenderer(){
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x87b4e8, 24, RENDER_DIST * CHUNK + 8);

  camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 400);
  camera.rotation.order = 'YXZ';

  renderer = new THREE.WebGLRenderer({ antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  document.body.appendChild(renderer.domElement);

  ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  sun = new THREE.DirectionalLight(0xffeecc, 0.8);
  scene.add(sun);
  scene.add(sun.target);

  const atlasCanvas = buildAtlas();
  const tex = new THREE.CanvasTexture(atlasCanvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;

  matOpaque = new THREE.MeshLambertMaterial({ map:tex, vertexColors:true });
  matWater  = new THREE.MeshLambertMaterial({ map:tex, vertexColors:true,
                 transparent:true, opacity:0.75, side:THREE.DoubleSide, depthWrite:false });

  // surbrillance du bloc visé
  const hlGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002));
  highlight = new THREE.LineSegments(hlGeo,
    new THREE.LineBasicMaterial({ color:0x000000, transparent:true, opacity:0.6 }));
  highlight.visible = false;
  scene.add(highlight);
}

function updateSky(dt){
  dayTime = (dayTime + dt / DAY_LENGTH) % 1;
  const ang = dayTime * Math.PI * 2;
  const elev = Math.sin(ang);
  let l = (elev + 0.25) / 1.25;
  if(l < 0) l = 0; if(l > 1) l = 1;
  l = l * l * (3 - 2 * l);                          // smoothstep
  const dusk = Math.max(0, 1 - Math.abs(elev - 0.05) / 0.35) * 0.65;

  let r = C_NIGHT[0] + (C_DAY[0] - C_NIGHT[0]) * l;
  let g = C_NIGHT[1] + (C_DAY[1] - C_NIGHT[1]) * l;
  let b = C_NIGHT[2] + (C_DAY[2] - C_NIGHT[2]) * l;
  r += (C_DUSK[0] - r) * dusk; g += (C_DUSK[1] - g) * dusk; b += (C_DUSK[2] - b) * dusk;
  skyColor.setRGB(r, g, b);
  renderer.setClearColor(skyColor);
  scene.fog.color.copy(skyColor);

  sun.position.set(player.pos.x + Math.cos(ang) * 60,
                   player.pos.y + elev * 80 + 10,
                   player.pos.z + 30);
  sun.target.position.set(player.pos.x, player.pos.y, player.pos.z);
  sun.target.updateMatrixWorld();
  sun.intensity = 0.95 * l;
  ambient.intensity = 0.34 + 0.5 * l;
}

// ---------------------------------------------------------------------
// Interface : hotbar, stats, écrans
// ---------------------------------------------------------------------
const menuEl = document.getElementById('menu');
const pauseEl = document.getElementById('pause');
const hudEl = document.getElementById('hud');
const waterFxEl = document.getElementById('waterfx');
const statsEl = document.getElementById('stats');
const seedInput = document.getElementById('seedInput');
const menuErr = document.getElementById('menuErr');

function buildHotbarUI(){
  const hb = document.getElementById('hotbar');
  HOTBAR.forEach((id, i) => {
    const slot = document.createElement('div');
    slot.className = 'slot' + (i === 0 ? ' sel' : '');
    const num = document.createElement('span');
    num.className = 'num'; num.textContent = i + 1;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 16;
    cv.getContext('2d').drawImage(tileCanvases[BLOCKS[id].tiles[1]], 0, 0);
    slot.appendChild(num); slot.appendChild(cv);
    slot.addEventListener('click', () => selectSlot(i));
    hb.appendChild(slot);
  });
}
function selectSlot(i){
  selectedSlot = i;
  document.querySelectorAll('.slot').forEach((el, j) => el.classList.toggle('sel', j === i));
}

let fpsFrames = 0, fpsTime = 0;
function updateHUD(dt){
  fpsFrames++; fpsTime += dt;
  if(fpsTime >= 0.5){
    const fps = Math.round(fpsFrames / fpsTime);
    fpsFrames = 0; fpsTime = 0;
    statsEl.textContent =
      'FPS: ' + fps + '\n' +
      'XYZ: ' + player.pos.x.toFixed(1) + ' / ' +
                  player.pos.y.toFixed(1) + ' / ' +
                  player.pos.z.toFixed(1) +
      (player.fly ? '   [VOL]' : '');
  }
}

// ---------------------------------------------------------------------
// Entrées clavier / souris / pointer lock
// ---------------------------------------------------------------------
let state = 'menu';                 // menu | play | pause
let lastSpaceTime = 0;
const SENS = 0.0023;

function keyAction(e){
  const c = e.code, k = (e.key || '').toLowerCase();
  if(c === 'KeyW' || k === 'w' || k === 'z') return 'fwd';
  if(c === 'KeyA' || k === 'a' || k === 'q') return 'left';
  if(c === 'KeyS' || k === 's') return 'back';
  if(c === 'KeyD' || k === 'd') return 'right';
  if(c === 'Space') return 'jump';
  if(c === 'ShiftLeft' || c === 'ShiftRight') return 'sprint';
  return null;
}

document.addEventListener('keydown', e => {
  const a = keyAction(e);
  if(!a) return;
  if(a === 'jump' && !e.repeat){
    const now = performance.now();
    if(now - lastSpaceTime < 280){ player.fly = !player.fly; player.vel.y = 0; }
    lastSpaceTime = now;
  }
  if(a === 'jump' || a === 'sprint') e.preventDefault();
  keys[a] = true;
});
document.addEventListener('keyup', e => {
  const a = keyAction(e);
  if(a) keys[a] = false;
});

document.addEventListener('keydown', e => {
  if(state === 'play' && document.pointerLockElement && e.code.startsWith('Digit')){
    const n = +e.code.slice(5);
    if(n >= 1 && n <= 9) selectSlot(n - 1);
  }
});

document.addEventListener('mousemove', e => {
  if(state !== 'play' || !document.pointerLockElement) return;
  player.yaw -= e.movementX * SENS;
  player.pitch -= e.movementY * SENS;
  const LIM = Math.PI / 2 - 0.02;
  if(player.pitch > LIM) player.pitch = LIM;
  if(player.pitch < -LIM) player.pitch = -LIM;
});

document.addEventListener('mousedown', e => {
  if(state !== 'play' || !document.pointerLockElement) return;
  e.preventDefault();
  if(e.button === 0) tryBreak();
  else if(e.button === 2) tryPlace();
});

document.addEventListener('contextmenu', e => e.preventDefault());

document.addEventListener('wheel', e => {
  if(state !== 'play' || !document.pointerLockElement) return;
  selectSlot((selectedSlot + (e.deltaY > 0 ? 1 : -1) + 9) % 9);
}, { passive:true });

function requestLock(){
  const el = renderer.domElement;
  try{ const p = el.requestPointerLock(); if(p && p.catch) p.catch(() => {}); }
  catch(err){ /* le navigateur peut refuser hors geste utilisateur */ }
}

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if(locked){
    state = 'play';
    menuEl.classList.add('hidden');
    pauseEl.classList.add('hidden');
    hudEl.classList.add('on');
  } else {
    if(state === 'play'){
      state = 'pause';
      pauseEl.classList.remove('hidden');
      hudEl.classList.remove('on');
    }
    keys.fwd = keys.back = keys.left = keys.right = keys.jump = keys.sprint = false;
    highlight.visible = false;
    currentHit = null;
    waterFxEl.classList.remove('on');
  }
});

function startGame(){
  const seedStr = seedInput.value.trim() || '12345';
  if(!worldReady || seedStr !== activeSeed) initWorld(seedStr);
  requestLock();
}

document.getElementById('btnPlay').addEventListener('click', startGame);
document.getElementById('btnResume').addEventListener('click', requestLock);
document.getElementById('btnMenu').addEventListener('click', () => {
  state = 'menu';
  pauseEl.classList.add('hidden');
  menuEl.classList.remove('hidden');
});

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------------------------------------------------------------------
// Boucle principale
// ---------------------------------------------------------------------
const tmpDir = new THREE.Vector3();
let lastTime = performance.now();

function animate(now){
  requestAnimationFrame(animate);
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if(dt > 0.1) dt = 0.1;                 // évite les grands sauts après un onglet inactif

  if(state === 'play'){
    updatePlayer(dt);
    updateWaterFlow(dt);
    // caméra FPS
    camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
    // raycast + surbrillance
    camera.getWorldDirection(tmpDir);
    currentHit = raycastVoxel(camera.position.x, camera.position.y, camera.position.z,
                              tmpDir.x, tmpDir.y, tmpDir.z, REACH);
    if(currentHit){
      highlight.visible = true;
      highlight.position.set(currentHit.x + 0.5, currentHit.y + 0.5, currentHit.z + 0.5);
    } else {
      highlight.visible = false;
    }
    updateHUD(dt);
  }

  if(worldReady){
    updateWorld();
    updateSky(dt);
  }

  renderer.render(scene, camera);
}

// ---------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------
function boot(){
  if(!window.THREE){
    menuErr.textContent = 'Three.js n’a pas pu être chargé depuis le CDN. ' +
                          'Vérifie ta connexion internet puis recharge la page.';
    return;
  }
  // graine par défaut : sauvegardée ou aléatoire
  let savedSeed = null;
  try{ savedSeed = localStorage.getItem('mcw_seed'); }catch(e){}
  if(!savedSeed){
    savedSeed = String(Math.floor(Math.random() * 1000000));
    try{ localStorage.setItem('mcw_seed', savedSeed); }catch(e){}
  }
  seedInput.value = savedSeed;

  initRenderer();
  buildHotbarUI();
  requestAnimationFrame(animate);
}
boot();

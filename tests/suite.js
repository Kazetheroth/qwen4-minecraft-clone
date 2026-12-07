// Harnais de test : exécute la logique du jeu avec des stubs THREE/DOM.
'use strict';
const fs = require('fs');

// ---------- stubs DOM ----------
// Contexte canvas stub : enregistre les couleurs de remplissage (ops) pour
// permettre aux tests de vérifier les cœurs pixel-art (T1-01). Un seul ctx
// par canvas (mis en cache) afin que les ops survivent aux getContext répétés.
function makeCtx(){
  return { fillStyle:'', ops:[], imageSmoothingEnabled:false,
           fillRect(x,y,w,h){ this.ops.push(this.fillStyle); },
           clearRect(){ this.ops.length = 0; },   // redraw = nouvelles ops seulement
           drawImage(){} };
}
function makeCanvas(){
  return { width:0, height:0, _ctx:null, getContext(){ return this._ctx || (this._ctx = makeCtx()); } };
}
function makeEl(){
  return {
    children:[], style:{}, value:'', textContent:'',
    classList:{ _s:new Set(), add(c){this._s.add(c);}, remove(c){this._s.delete(c);},
                toggle(c,f){ if(f===undefined){ this._s.has(c)?this._s.delete(c):this._s.add(c);} else if(f) this._s.add(c); else this._s.delete(c); } },
    appendChild(c){ this.children.push(c); return c; },
    addEventListener(){},
  };
}
const els = {};
global.document = {
  body: makeEl(),
  createElement:(t)=> t==='canvas' ? makeCanvas() : makeEl(),
  getElementById:(id)=> (els[id] || (els[id] = makeEl())),
  querySelectorAll:()=>[],
  addEventListener(){},
  pointerLockElement:null,
  exitPointerLock(){ this.pointerLockElement = null; },
};
global.innerWidth = 1280; global.innerHeight = 720;
const store = {};
global.localStorage = { getItem:k=> (k in store ? store[k] : null),
                        setItem:(k,v)=>{ store[k] = String(v); },
                        removeItem:k=>{ delete store[k]; } };
global.requestAnimationFrame = ()=>{};
global.window = { addEventListener(){}, devicePixelRatio:1 };

// ---------- stubs THREE ----------
let meshCount = 0;
class V3 { constructor(x=0,y=0,z=0){ this.x=x; this.y=y; this.z=z; }
  set(x,y,z){ this.x=x; this.y=y; this.z=z; return this; }
  copy(v){ this.x=v.x; this.y=v.y; this.z=v.z; return this; } }
global.THREE = global.window.THREE = {
  Vector3:V3,
  Color:class { constructor(){ this.r=0; this.g=0; this.b=0; } setRGB(r,g,b){ this.r=r; this.g=g; this.b=b; return this; } copy(c){ this.r=c.r; this.g=c.g; this.b=c.b; return this; } },
  Scene:class { constructor(){ this.fog=null; } add(){} remove(){} },
  Fog:class { constructor(c,n,f){ this.color={ copy(){} }; } },
  PerspectiveCamera:class { constructor(){ this.rotation={order:'',x:0,y:0}; this.position=new V3(); this.aspect=1; }
    getWorldDirection(v){ return v.set(0,0,-1); } updateProjectionMatrix(){} },
  WebGLRenderer:class { constructor(){ this.domElement=makeEl(); this.domElement.requestPointerLock=()=>{}; }
    setPixelRatio(){} setSize(){} setClearColor(){} render(){} },
  AmbientLight:class { constructor(c,i){ this.intensity=i; } },
  DirectionalLight:class { constructor(c,i){ this.intensity=i; this.position=new V3(); this.target={ position:new V3(), updateMatrixWorld(){} }; } },
  CanvasTexture:class { constructor(c){ this.image=c; } },
  NearestFilter:1, DoubleSide:2,
  MeshLambertMaterial:class { constructor(o){ Object.assign(this,o); } },
  BufferGeometry:class { setAttribute(){} setIndex(){} dispose(){} computeBoundingSphere(){} },
  Float32BufferAttribute:class { constructor(a,s){ this.array=a; this.itemSize=s; } },
  Mesh:class { constructor(g,m){ meshCount++; this.geometry=g; this.material=m; this.position=new V3(); } },
  EdgesGeometry:class {}, BoxGeometry:class {},
  LineSegments:class { constructor(){ this.position=new V3(); this.visible=false; } },
  LineBasicMaterial:class {},
};

// ---------- chargement du jeu ----------
const code = fs.readFileSync(process.argv[2] || '/tmp/mcw_game.js', 'utf8');
// Les fonctions introduites par les lots récents sont exportées avec un garde
// `typeof` : tests/buggy.js (variante historique d'avant le lot 1) ne les
// contient pas et ne doit pas faire échouer le chargement de la suite.
eval(code + '\n;global.__T = { initWorld, updateWorld, updatePlayer, buildChunkMesh, generateChunkData, chunks, getBlockGlobal, solidAt, terrainHeight, raycastVoxel, player, HOTBAR, AIR, WATER, GRASS, LOG, STONE, SAND, LEAVES, HEIGHT, CHUNK, SEA, setBlockWorld, disturbWater, updateWaterFlow, canFlowInto, flowQueue, keys,' +
  ' hurtPlayer: typeof hurtPlayer !== "undefined" ? hurtPlayer : null,' +
  ' healPlayer: typeof healPlayer !== "undefined" ? healPlayer : null,' +
  ' MAX_HP: typeof MAX_HP !== "undefined" ? MAX_HP : 20,' +
  ' heartEls: typeof heartEls !== "undefined" ? heartEls : [],' +
  ' updateHearts: typeof updateHearts !== "undefined" ? updateHearts : null,' +
  ' MAX_AIR: typeof MAX_AIR !== "undefined" ? MAX_AIR : 300,' +
  ' bubbleEls: typeof bubbleEls !== "undefined" ? bubbleEls : [],' +
  ' updateBubbles: typeof updateBubbles !== "undefined" ? updateBubbles : null,' +
  ' respawn: typeof respawn !== "undefined" ? respawn : null,' +
  ' findSpawn: typeof findSpawn !== "undefined" ? findSpawn : null,' +
  ' onPlayerDeath: typeof onPlayerDeath !== "undefined" ? onPlayerDeath : null,' +
  ' getState: typeof state !== "undefined" ? (() => state) : null };');

const T = global.__T;
let failures = 0;
function check(name, cond){
  if(cond) console.log('  OK  ' + name);
  else { console.log('  FAIL ' + name); failures++; }
}
const LIDX = (x, y, z) => (y * 16 + z) * 16 + x;
function mkChunk(cx, cz){
  const c = { cx, cz, data:new Uint8Array(16 * 16 * T.HEIGHT), mesh:null, wmesh:null, dirty:true };
  T.chunks.set(cx + ',' + cz, c);
  return c;
}
function pumpFlow(maxWaves){
  for(let i = 0; i < maxWaves && T.flowQueue.length; i++) T.updateWaterFlow(1);
}

console.log('--- initWorld("monde-test") ---');
T.initWorld('monde-test');
check('spawn au-dessus du sol', T.player.pos.y >= 1);

console.log('--- streaming : 300 frames ---');
for(let i = 0; i < 300; i++) T.updateWorld();
let withData = 0, waterSeen = false, grassSeen = false, sandSeen = false;
for(const c of T.chunks.values()){
  if(!c.data) continue;
  withData++;
  for(let i = 0; i < c.data.length; i++){
    const id = c.data[i];
    if(id === T.WATER) waterSeen = true;
    else if(id === T.GRASS) grassSeen = true;
    else if(id === T.SAND) sandSeen = true;
  }
}
check('chunks générés (' + withData + ')', withData >= 40);
check('eau présente', waterSeen);
check('herbe présente', grassSeen);
check('sable présent', sandSeen);
check('mailles créées (' + meshCount + ')', meshCount >= 40);

console.log('--- arbres + grottes sur une zone terrestre (large) ---');
// trouve la zone la plus haute autour du spawn pour cette seed
let best = { h:-1, x:0, z:0 };
for(let z = -800; z < 800; z += 5) for(let x = -800; x < 800; x += 5){
  const h = T.terrainHeight(x, z);
  if(h > best.h) best = { x, z, h };
}
console.log('  zone la plus haute : (' + best.x + ',' + best.z + ') h=' + best.h);
const cx0 = Math.floor(best.x / 16), cz0 = Math.floor(best.z / 16);
for(let dz = -2; dz <= 2; dz++) for(let dx = -2; dx <= 2; dx++){
  const c = { cx:cx0+dx, cz:cz0+dz, data:null, mesh:null, wmesh:null, dirty:false };
  T.chunks.set(c.cx + ',' + c.cz, c);
  T.generateChunkData(c);
}
let treeSeen = false, caveAir = 0, logCount = 0;
for(const c of T.chunks.values()){
  if(c.cx < cx0-2 || c.cx > cx0+2 || c.cz < cz0-2 || c.cz > cz0+2 || !c.data) continue;
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    const wx = c.cx*16+x, wz = c.cz*16+z;
    const h = T.terrainHeight(wx, wz);
    for(let y = 1; y < T.HEIGHT; y++){
      const id = c.data[((y*16)+z)*16+x];
      if(id === T.LOG) { treeSeen = true; logCount++; }
      if(id === T.AIR && y < h - 3 && h > T.SEA + 3) caveAir++;
    }
  }
}
check('arbres présents (' + logCount + ' blocs bois)', treeSeen);
check('grottes présentes (' + caveAir + ' cellules air souterraines)', caveAir > 10);

console.log('--- déterminisme de la graine ---');
const h1 = T.terrainHeight(123, -456), h2 = T.terrainHeight(123, -456);
check('terrainHeight déterministe', h1 === h2);
T.initWorld('monde-test');
check('même seed => même hauteur', T.terrainHeight(123, -456) === h1);
T.initWorld('autre-seed');
// (pas forcément différent, mais on vérifie au moins l'absence de crash)
check('changement de seed sans crash', true);
T.initWorld('monde-test');

console.log('--- physique : le joueur tombe et atterrit ---');
// Chunk plat dédié (le spawn naturel peut être en pleine mer : le joueur y flotte).
{
  const B = 44 * 16;
  const cFlat = mkChunk(44, 44);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
    for(let y = 0; y <= 10; y++) cFlat.data[LIDX(x, y, z)] = T.STONE;
  T.player.pos.set(B + 8.5, T.HEIGHT - 2, B + 8.5);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.fly = false;
  for(let i = 0; i < 400; i++) T.updatePlayer(1/60);
  const groundY = T.player.pos.y;
  check('atterrissage sur le sol (y=' + groundY.toFixed(2) + ')', groundY === 11);
  check('au sol (onGround)', T.player.onGround === true);
  // La chute de 51 blocs inflige 48 dégâts de chute (T1-02) : le joueur meurt
  // (T1-04). On le ressuscite pour que la suite (mur, marche, eau, T1-02/03)
  // parte d'un joueur vivant.
  T.player.hp = T.MAX_HP; T.player.dead = false; T.player.invuln = 0;

  console.log('--- physique : pas de traversée de mur ---');
  function forceSet(wx, wy, wz, id){
    const c2 = T.chunks.get((wx >> 4) + ',' + (wz >> 4));
    if(c2 && c2.data) c2.data[((wy*16)+(wz&15))*16+(wx&15)] = id;
  }
  const wallX = B + 10;
  for(let y = 11; y < 14; y++) for(let dz = -1; dz <= 1; dz++) forceSet(wallX, y, B + 8 + dz, T.STONE);
  T.player.pos.set(B + 8.5, 11, B + 8.5);
  T.player.vel.x = 30; T.player.vel.y = 0; T.player.vel.z = 0;
  for(let i = 0; i < 120; i++) T.updatePlayer(1/60);
  check('mur bloqué à x=' + T.player.pos.x.toFixed(2) + ' (< ' + wallX + ')', T.player.pos.x < wallX);

  console.log('--- raycast DDA ---');
  const hit = T.raycastVoxel(B + 8.5, 12.0, B + 8.5, 0, -1, 0, 5);
  check('raycast vers le bas touche un bloc', hit !== null);
  if(hit) check('normale du raycast = +y', hit.ny === 1);
  const hit2 = T.raycastVoxel(B + 8.5, 12.0, B + 8.5, 0, 1, 0, 5);
  check('raycast vers le ciel ne touche rien', hit2 === null);
}

console.log('--- culling des faces : chunk plein de pierre ---');
// chunk entièrement stone => très peu de faces (seulement la surface externe)
{
  const c = { cx:1000, cz:1000, data:new Uint8Array(16*16*T.HEIGHT), mesh:null, wmesh:null, dirty:true };
  for(let i = 0; i < c.data.length; i++) c.data[i] = T.STONE;
  // compte les faces émises via un maillage manuel : on réutilise buildChunkMesh mais scene est stub
  T.buildChunkMesh(c);
  check('chunk plein : maillage sans erreur', true);
  // vérification indirecte : un chunk plein doit avoir moins de faces qu'un chunk air+sol
}

console.log('--- sauvegarde localStorage ---');
check('seed stockée', typeof store['mcw_seed'] === 'string');

// =====================================================================
// Nouveaux tests : sortie d'eau, marche automatique, physique de l'eau
// =====================================================================
console.log('--- marche automatique : gravir une marche d\'1 bloc ---');
{
  const B = 40 * 16;                       // coordonnées monde du chunk (40,40)
  const c = mkChunk(40, 40);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
    for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;
  for(let x = 5; x < 16; x++) for(let z = 0; z < 16; z++)
    c.data[LIDX(x, 11, z)] = T.STONE;                        // plateau surélevé d'1 bloc
  T.player.pos.set(B + 3.5, 11.0, B + 7.5);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.yaw = -Math.PI / 2;                              // avant = +x
  T.player.fly = false;
  T.keys.fwd = true; T.keys.jump = false; T.keys.sprint = false;
  for(let i = 0; i < 240; i++) T.updatePlayer(1 / 60);
  T.keys.fwd = false;
  check('marche auto : joueur sur le plateau (x=' + T.player.pos.x.toFixed(2) + ', y=' + T.player.pos.y.toFixed(2) + ')',
        T.player.pos.x > B + 5.2 && T.player.pos.y > 11.9);
}

console.log('--- eau : sortir de l\'eau sur la berge sans casser un bloc ---');
{
  const B = 41 * 16;
  const c = mkChunk(41, 41);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    for(let y = 0; y <= 20; y++) c.data[LIDX(x, y, z)] = T.STONE;
    if(x <= 7){ for(let y = 21; y <= 23; y++) c.data[LIDX(x, y, z)] = T.WATER; }  // bassin, surface 24
    else      { for(let y = 21; y <= 24; y++) c.data[LIDX(x, y, z)] = T.STONE; }  // berge, sommet 25
  }
  T.player.pos.set(B + 6.5, 21.3, B + 8.5);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.yaw = -Math.PI / 2;                              // nage vers la berge (+x)
  T.player.fly = false;
  T.keys.fwd = true; T.keys.jump = true; T.keys.sprint = false;
  for(let i = 0; i < 600; i++) T.updatePlayer(1 / 60);
  T.keys.fwd = T.keys.jump = false;
  const fb = T.getBlockGlobal(Math.floor(T.player.pos.x), Math.floor(T.player.pos.y), Math.floor(T.player.pos.z));
  check('sortie d\'eau : joueur sur la berge (x=' + T.player.pos.x.toFixed(2) + ', y=' + T.player.pos.y.toFixed(2) + ')',
        T.player.pos.x > B + 8.2 && T.player.pos.y > 24.9 && fb !== T.WATER);
}

console.log('--- eau : le joueur coule sans touche (physique Minecraft) ---');
{
  const B = 43 * 16;
  const c = mkChunk(43, 43);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    for(let y = 0; y <= 20; y++) c.data[LIDX(x, y, z)] = T.STONE;
    for(let y = 21; y <= 30; y++) c.data[LIDX(x, y, z)] = T.WATER;   // bassin profond
  }
  const y0 = 28.0;
  T.player.pos.set(B + 7.5, y0, B + 7.5);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.fly = false;
  T.keys.fwd = T.keys.jump = T.keys.sprint = false;
  for(let i = 0; i < 60; i++) T.updatePlayer(1 / 60);               // 1 s sans touche
  const ySink = T.player.pos.y;
  check('coulée : le joueur coule sans appuyer sur Espace (y=' + ySink.toFixed(2) + ' < ' + (y0 - 0.5).toFixed(2) + ')',
        ySink < y0 - 0.5 && T.player.vel.y < 0);
  T.keys.jump = true;
  for(let i = 0; i < 60; i++) T.updatePlayer(1 / 60);               // 1 s d'Espace
  T.keys.jump = false;
  const ySwim = T.player.pos.y;
  check('nage : Espace fait remonter le joueur (y=' + ySwim.toFixed(2) + ' > ' + (ySink + 1.5).toFixed(2) + ')',
        ySwim > ySink + 1.5);
}

console.log('--- eau : déversement dans un bloc cassé à côté de l\'eau ---');
{
  const B = 42 * 16;
  const c = mkChunk(42, 42);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;
    if(x >= 8){ for(let y = 11; y <= 13; y++) c.data[LIDX(x, y, z)] = T.WATER; }        // bassin
    else if(x === 7){ for(let y = 11; y <= 13; y++) c.data[LIDX(x, y, z)] = T.STONE; }  // paroi
  }
  T.disturbWater(B + 2, 10, B + 2);   // aucune eau voisine : rien ne doit se passer
  check('pas de flux sans eau voisine', T.flowQueue.length === 0);
  T.setBlockWorld(B + 7, 11, B + 5, T.AIR);                     // casse la paroi près du bassin
  T.disturbWater(B + 7, 11, B + 5);
  pumpFlow(30);
  check('trou près de l\'eau rempli', T.getBlockGlobal(B + 7, 11, B + 5) === T.WATER);
  check('propagation latérale jusqu\'à 7 blocs (x=0 rempli)', T.getBlockGlobal(B + 0, 11, B + 5) === T.WATER);
  check('pas de fontaine au-dessus de la surface (y=14 reste air)', T.getBlockGlobal(B + 8, 14, B + 5) === T.AIR);
  check('pas de fuite dans un chunk non chargé', T.getBlockGlobal(B + 7, 11, B - 1) === T.AIR);
}

console.log('--- eau : chute dans un trou sous l\'eau ---');
{
  const B = 43 * 16;
  const c = mkChunk(43, 43);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;
    for(let y = 11; y <= 13; y++) c.data[LIDX(x, y, z)] = T.WATER;   // bassin complet
  }
  for(let y = 1; y <= 10; y++) T.setBlockWorld(B + 5, y, B + 5, T.AIR);  // puits de 10 blocs de profond
  T.disturbWater(B + 5, 10, B + 5);
  pumpFlow(30);
  check('eau qui tombe : puits rempli (y=10, y=2, y=1)',
        T.getBlockGlobal(B + 5, 10, B + 5) === T.WATER &&
        T.getBlockGlobal(B + 5, 2, B + 5) === T.WATER &&
        T.getBlockGlobal(B + 5, 1, B + 5) === T.WATER);
  check('lit de roche intact (y=0)', T.getBlockGlobal(B + 5, 0, B + 5) === T.STONE);
}

// =====================================================================
// Régression : téléportation à travers un plafond en sautant (resolveAxis)
// et escalade des marches en l'air (moveCollide)
// =====================================================================
console.log('--- régression : pas de téléportation à travers un plafond en sautant ---');
{
  const B = 45 * 16;
  const c = mkChunk(45, 45);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
    for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;  // sol, sommet y=11
    c.data[LIDX(x, 13, z)] = T.STONE;                               // plafond, face inf. y=13
  }
  // Position à cheval sur 2 colonnes en x et z (9.0 ± 0.3 → colonnes {8,9}) :
  // c'est la configuration qui déclenchait l'ejection à travers le plafond.
  T.player.pos.set(B + 9.0, 11, B + 9.0);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.yaw = 0;
  T.player.fly = false;
  T.keys.fwd = T.keys.sprint = false; T.keys.jump = true;
  let maxY = 0;
  for(let i = 0; i < 300; i++){
    T.updatePlayer(1 / 60);
    if(T.player.pos.y > maxY) maxY = T.player.pos.y;
  }
  T.keys.jump = false;
  for(let i = 0; i < 120; i++) T.updatePlayer(1 / 60);   // laisser le joueur se stabiliser
  check('plafond : jamais au-dessus du plafond (maxY=' + maxY.toFixed(2) + ' < 13)', maxY < 13);
  // Invariant : le joueur doit rester dans la pièce (sous le plafond). Avec le
  // bug il est éjecté sur le toit (y≈14) ; avec le correctif il se stabilise au
  // sol (y=11). On vérifie y < 13 plutôt que la valeur exacte (le joueur peut
  // encore rebondir au moment de la mesure).
  check('plafond : stabilisé sous le plafond, pas sur le toit (y=' + T.player.pos.y.toFixed(2) + ' < 13)',
        T.player.pos.y < 13);
}

console.log('--- régression : pas de marche automatique en l\'air (double saut / escalade fulgurante) ---');
{
  const B = 46 * 16;
  const c = mkChunk(46, 46);
  for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
    for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;   // sol, sommet y=11
  // Escalier de 6 marches (x=5..10, somets y=12..17) sur la colonne z=8
  for(let s = 0; s < 6; s++)
    for(let y = 11; y <= 11 + s; y++) c.data[LIDX(5 + s, y, 8)] = T.STONE;
  // Mur final : trop haut pour être franchi légitimement
  for(let y = 11; y <= 25; y++) c.data[LIDX(12, y, 8)] = T.STONE;
  T.player.pos.set(B + 4.5, 11, B + 8.5);
  T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
  T.player.yaw = -Math.PI / 2;                              // avant = +x
  T.player.fly = false;
  T.keys.fwd = true; T.keys.jump = true; T.keys.sprint = false;
  // Invariant physique : onGround && vy>0.5 = atterrissage en l'air, i.e. une
  // marche gravie pendant l'ascension (impossible légitimement). Le bug (step-up
  // autorisé en l'air) le déclenche vers la frame 8 ; le correctif jamais.
  // Le joueur est sec (le test plafond vient de sécher tDepuisEau sur 420 trames),
  // donc l'exception « sortie d'eau » (tDepuisEau < 0.5) n'est pas active.
  let midAirLand = false, maxYSpan30 = 0;
  for(let i = 0; i < 180; i++){
    T.updatePlayer(1 / 60);
    if(T.player.onGround && T.player.vel.y > 0.5) midAirLand = true;
    if(i < 30 && T.player.pos.y > maxYSpan30) maxYSpan30 = T.player.pos.y;
  }
  T.keys.fwd = T.keys.jump = false;
  check('air : aucun atterrissage en l\'air (pas de double saut)', !midAirLand);
  check('air : progression freinée, pas d\'escalade fulgurante (maxY 30 prem. trames=' +
        maxYSpan30.toFixed(2) + ' < 13)', maxYSpan30 < 13);
}

// ---------------------------------------------------------------------
// Survie T1-01 : système de vie, dégâts, soins, barre de 10 cœurs
// ---------------------------------------------------------------------
console.log('--- survie T1-01 : vie, dégâts, soins et cœurs ---');
if(typeof T.hurtPlayer !== 'function'){
  console.log('  (ignoré : la variante boguée n\'a pas de système de vie)');
} else {
  T.initWorld('monde-survie');
  check('vie initiale : hp = 20 au spawn (respawn)', T.player.hp === T.MAX_HP && T.MAX_HP === 20);
  check('HUD : 10 emplacements de cœur', els['hearts'].children.length === 10);

  T.player.invuln = 0;
  T.hurtPlayer(6, 'test');
  check('hurtPlayer(6) : hp 20 -> 14', T.player.hp === 14);
  check('flash rouge activé (#hurtfx.on)', els['hurtfx'].classList._s.has('on'));
  T.hurtPlayer(6, 'test');
  check('invulnérabilité : le dégât suivant est ignoré (hp reste 14)', T.player.hp === 14);
  T.player.invuln = 0;
  T.hurtPlayer(6, 'test');
  check('après invulnérabilité : dégât compté à nouveau (hp = 8)', T.player.hp === 8);

  T.healPlayer(50);
  check('healPlayer(50) : plafonné à 20', T.player.hp === T.MAX_HP);

  T.player.invuln = 0;
  T.hurtPlayer(100, 'test');
  check('hp plancher à 0 (jamais négatif)', T.player.hp === 0);

  // États des cœurs : hp=14 -> 7 cœurs pleins, 3 vides
  T.player.hp = 14; T.updateHearts();
  const ops0 = T.heartEls[0].getContext('2d').ops.join(',');
  const ops9 = T.heartEls[9].getContext('2d').ops.join(',');
  check('cœur 1 : plein (rouge #d32f2f)', ops0.includes('#d32f2f'));
  check('cœur 10 : vide (gris #4a4a4a, pas de rouge)', ops9.includes('#4a4a4a') && !ops9.includes('#d32f2f'));
  // hp=13 -> le cœur 7 (i=6) est à moitié plein : rouge à gauche, gris à droite
  T.player.hp = 13; T.updateHearts();
  const ops6 = T.heartEls[6].getContext('2d').ops.join(',');
  check('cœur 7 : demi-cœur (rouge + gris)', ops6.includes('#d32f2f') && ops6.includes('#4a4a4a'));

  // hurtPlayer(100) a tué le joueur (T1-04) : état propre pour la suite.
  T.player.hp = T.MAX_HP; T.player.invuln = 0; T.player.dead = false;
}

// ---------------------------------------------------------------------
// Survie T1-02 : dégâts de chute (> 3 blocs), exemptions eau et vol
// ---------------------------------------------------------------------
console.log('--- survie T1-02 : dégâts de chute ---');
if(typeof T.hurtPlayer !== 'function'){
  console.log('  (ignoré : la variante boguée n\'a pas de dégâts de chute)');
} else {
  const flatChunk = (cx, cz, topY) => {
    const c = mkChunk(cx, cz);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
      for(let y = 0; y <= topY; y++) c.data[LIDX(x, y, z)] = T.STONE;
    return c;
  };
  const dropPlayer = (wx, wz, y) => {
    T.player.pos.set(wx, y, wz);
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false;
    T.player.hp = T.MAX_HP;
    T.player.invuln = 0;
    T.player.onGround = true;      // première frame : remise à zéro du compteur
    T.keys.fwd = T.keys.back = T.keys.left = T.keys.right = false;
    T.keys.jump = T.keys.sprint = false;
  };

  { // Chute de 10 blocs (y=21 → sol y=11) : 7 dégâts, pas de double comptage
    flatChunk(48, 48, 10);
    dropPlayer(48 * 16 + 8.5, 48 * 16 + 8.5, 21);
    for(let i = 0; i < 300; i++) T.updatePlayer(1 / 60);
    check('chute de 10 blocs : 7 dégâts (hp = 13)', T.player.hp === T.MAX_HP - 7);
    check('pas de double comptage sur les frames « au sol » suivantes',
          T.player.hp === T.MAX_HP - 7);
  }
  { // Chute courte (2 blocs) : aucun dégât
    flatChunk(50, 50, 10);
    dropPlayer(50 * 16 + 8.5, 50 * 16 + 8.5, 13);
    for(let i = 0; i < 300; i++) T.updatePlayer(1 / 60);
    check('chute de 2 blocs : 0 dégât', T.player.hp === T.MAX_HP);
  }
  { // Chute de 21 blocs dans un bassin : l'eau casse la chute → 0 dégât
    const B = 51 * 16;
    const c = mkChunk(51, 51);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
      for(let y = 0; y <= 2; y++) c.data[LIDX(x, y, z)] = T.STONE;    // fond, sommet y=3
      for(let y = 3; y <= 14; y++) c.data[LIDX(x, y, z)] = T.WATER;   // eau y=3..14
    }
    dropPlayer(B + 8.5, B + 8.5, 24);
    for(let i = 0; i < 420; i++) T.updatePlayer(1 / 60);
    check('chute dans l\'eau : 0 dégât quelle que soit la hauteur', T.player.hp === T.MAX_HP);
  }
  { // Vol stationnaire : aucun dégât
    flatChunk(52, 52, 10);
    dropPlayer(52 * 16 + 8.5, 52 * 16 + 8.5, 25);
    T.player.fly = true;
    for(let i = 0; i < 120; i++) T.updatePlayer(1 / 60);
    check('mode vol : 0 dégât en stationnaire', T.player.hp === T.MAX_HP);
  }
  { // Règle retenue : la coupure du vol à haute altitude compte comme une
    // chute depuis la coupure (recommandation du ticket).
    flatChunk(53, 53, 10);
    dropPlayer(53 * 16 + 8.5, 53 * 16 + 8.5, 21);
    T.player.fly = true;
    for(let i = 0; i < 60; i++) T.updatePlayer(1 / 60);   // stationnaire à y=21
    T.player.fly = false;                                  // coupure du vol
    for(let i = 0; i < 300; i++) T.updatePlayer(1 / 60);
    check('coupure du vol à y=21 : chute depuis la coupure (hp = 13)',
          T.player.hp === T.MAX_HP - 7);
  }
}

// ---------------------------------------------------------------------
// Survie T1-03 : noyade — jauge d'air, dégâts, régénération, bulles
// ---------------------------------------------------------------------
console.log('--- survie T1-03 : noyade et bulles d\'air ---');
if(typeof T.hurtPlayer !== 'function' || typeof T.updateBubbles !== 'function'){
  console.log('  (ignoré : la variante boguée n\'a pas de système d\'air)');
} else {
  // Bassin profond : chunk 54,54 — pierre y=0..2, eau y=3..20
  const BW = 54 * 16;
  {
    const c = mkChunk(54, 54);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
      for(let y = 0; y <= 2; y++) c.data[LIDX(x, y, z)] = T.STONE;
      for(let y = 3; y <= 20; y++) c.data[LIDX(x, y, z)] = T.WATER;
    }
    T.player.pos.set(BW + 8.5, 10, BW + 8.5);     // tête sous l'eau (yeux à y≈11,6)
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false; T.player.onGround = false;
    T.player.hp = T.MAX_HP; T.player.invuln = 0;
    T.player.air = T.MAX_AIR;
    T.keys.fwd = T.keys.back = T.keys.left = T.keys.right = false;
    T.keys.jump = T.keys.sprint = false;

    // Immergé 2 s sans nager : l'air baisse d'environ 2×10 = 20 unités
    for(let i = 0; i < 120; i++) T.updatePlayer(1 / 60);
    check('immergé 2 s : air ≈ 280 (' + T.player.air.toFixed(1) + ')',
          Math.abs(T.player.air - (T.MAX_AIR - 20)) < 2);

    // Air forcé à 0 : 1 dégât de noyade par seconde (5,5 s → 5 dégâts)
    T.player.air = 0;
    for(let i = 0; i < 330; i++) T.updatePlayer(1 / 60);
    check('air = 0 immergé 5,5 s : 5 dégâts de noyade (hp = 15)',
          T.player.hp === T.MAX_HP - 5);
  }
  { // Surface : l'air revient au maximum (plein en ~3 s, donc < 4 s)
    const B = 55 * 16;
    const c = mkChunk(55, 55);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
      for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;
    T.player.pos.set(B + 8.5, 11, B + 8.5);       // hors de l'eau
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false; T.player.onGround = true;
    T.player.hp = T.MAX_HP; T.player.invuln = 0;
    T.player.air = 0;
    for(let i = 0; i < 240; i++) T.updatePlayer(1 / 60);   // 4 s
    check('hors de l\'eau : air revenu à 300 en moins de 4 s', T.player.air === T.MAX_AIR);
    for(let i = 0; i < 600; i++) T.updatePlayer(1 / 60);   // 10 s de plus
    check('hors de l\'eau 10 s : air reste full', T.player.air === T.MAX_AIR);
  }
  { // Bulles : 10 emplacements, vides à air 0, pleines à air max
    check('HUD : 10 emplacements de bulle', els['bubbles'].children.length === 10);
    T.player.air = 0; T.updateBubbles();               // tout vider (redraw)
    T.player.air = T.MAX_AIR; T.updateBubbles();       // puis tout remplir
    const bFull = T.bubbleEls[0].getContext('2d').ops.join(',');
    check('bulle pleine (bleu #7ec8ff)', bFull.includes('#7ec8ff'));
    T.player.air = 0; T.updateBubbles();
    const bEmpty = T.bubbleEls[9].getContext('2d').ops.join(',');
    check('bulle vide (pas de bleu, anneau gris #3a3a3a)',
          !bEmpty.includes('#7ec8ff') && bEmpty.includes('#3a3a3a'));
    // Une bulle sur deux à mi-air : tranche de 30 unités par bulle
    T.player.air = 150; T.updateBubbles();
    const b4 = T.bubbleEls[4].getContext('2d').ops.join(',');
    const b5 = T.bubbleEls[5].getContext('2d').ops.join(',');
    check('air 150 : 5 bulles pleines, bulle 6 vide',
          b4.includes('#7ec8ff') && !b5.includes('#7ec8ff'));
  }
  T.player.air = T.MAX_AIR; T.player.hp = T.MAX_HP; T.player.invuln = 0;
}

// ---------------------------------------------------------------------
// Survie T1-04 : mort (hp <= 0), écran de mort avec cause, respawn
// ---------------------------------------------------------------------
console.log('--- survie T1-04 : mort et respawn ---');
if(typeof T.hurtPlayer !== 'function' || typeof T.onPlayerDeath !== 'function'){
  console.log('  (ignoré : la variante boguée n\'a pas d\'écran de mort)');
} else {
  // --- Mort par chute : hp = 5, chute de 10 blocs (7 dégâts) → mort ---
  {
    const B = 56 * 16;
    const c = mkChunk(56, 56);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++)
      for(let y = 0; y <= 10; y++) c.data[LIDX(x, y, z)] = T.STONE;
    T.player.pos.set(B + 8.5, 21, B + 8.5);
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false;
    T.player.hp = 5; T.player.invuln = 0;
    T.player.air = T.MAX_AIR;
    T.player.dead = false;
    T.player.onGround = true;      // première frame : remise à zéro du compteur
    T.keys.fwd = T.keys.back = T.keys.left = T.keys.right = false;
    T.keys.jump = T.keys.sprint = false;
    els['death'].classList.add('hidden');          // état de départ propre
    for(let i = 0; i < 300; i++) T.updatePlayer(1 / 60);
    check('mort par chute : hp = 0 et dead actif', T.player.hp === 0 && T.player.dead === true);
    check('état de jeu « dead »', T.getState() === 'dead');
    check('overlay de mort affiché', !els['death'].classList._s.has('hidden'));
    check('cause affichée : « Vous êtes tombé trop haut »',
          els['deathCause'].textContent === 'Vous êtes tombé trop haut');
    T.hurtPlayer(10, 'test');
    check('dead bride hurtPlayer : pas de double déclenchement', T.player.hp === 0);
    const px = T.player.pos.x, pz = T.player.pos.z;
    T.keys.fwd = true;
    for(let i = 0; i < 60; i++) T.updatePlayer(1 / 60);
    check('écran de mort : une touche pressée ne bouge pas le joueur',
          T.player.pos.x === px && T.player.pos.z === pz);
    T.keys.fwd = false;
  }
  // --- Mort par noyade : hp = 1, air = 0 sous l'eau → mort ---
  {
    const B = 57 * 16;
    const c = mkChunk(57, 57);
    for(let z = 0; z < 16; z++) for(let x = 0; x < 16; x++){
      for(let y = 0; y <= 2; y++) c.data[LIDX(x, y, z)] = T.STONE;
      for(let y = 3; y <= 20; y++) c.data[LIDX(x, y, z)] = T.WATER;
    }
    T.player.pos.set(B + 8.5, 10, B + 8.5);        // immergé (yeux à y≈11,6)
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false;
    T.player.hp = 1; T.player.invuln = 0;
    T.player.air = 0;
    T.player.dead = false;
    T.player.onGround = true;
    T.keys.fwd = T.keys.back = T.keys.left = T.keys.right = false;
    T.keys.jump = T.keys.sprint = false;
    els['death'].classList.add('hidden');
    for(let i = 0; i < 120; i++) T.updatePlayer(1 / 60);   // 2 s : dégât de noyade à 1 s
    check('mort par noyade : hp = 0 et dead actif', T.player.hp === 0 && T.player.dead === true);
    check('cause affichée : « Vous vous êtes noyé »',
          els['deathCause'].textContent === 'Vous vous êtes noyé');
  }
  // --- Respawn : spawn terrestre, pleine vie, contrôles rendus ---
  // La graine « monde-survie » est océanique près de (8,8) (fond à y=22,
  // première terre à ~54 blocs) : findSpawn déplace le spawn sur cette terre.
  {
    T.respawn();
    check('respawn : dead = false, hp = 20, air plein',
          T.player.dead === false && T.player.hp === T.MAX_HP && T.player.air === T.MAX_AIR);
    check('respawn : vitesse nulle et vol désactivé',
          T.player.vel.x === 0 && T.player.vel.y === 0 && T.player.vel.z === 0 &&
          T.player.fly === false);
    const s = T.findSpawn(8, 8);
    check('respawn : au spawn (' + s.x + ' ; ' + s.y + ' ; ' + s.z + ')',
          T.player.pos.x === s.x && T.player.pos.y === s.y && T.player.pos.z === s.z);
    check('respawn : au-dessus du niveau de la mer', s.y > T.SEA);
    // Le chunk du spawn peut être hors de la zone pré-générée (±1 chunk) :
    // on le génère pour vérifier le bloc sous les pieds.
    const scx = Math.floor(s.x) >> 4, scz = Math.floor(s.z) >> 4;
    let sc = T.chunks.get(scx + ',' + scz);
    if(!sc || !sc.data){
      sc = { cx:scx, cz:scz, data:null, mesh:null, wmesh:null, dirty:false };
      T.chunks.set(scx + ',' + scz, sc);
      T.generateChunkData(sc);
    }
    const below = T.getBlockGlobal(Math.floor(s.x), Math.floor(s.y) - 1, Math.floor(s.z));
    check('respawn : bloc solide sous les pieds (hors air/eau) → sortie de l\'eau',
          below !== T.AIR && below !== T.WATER);
    // Les contrôles sont de nouveau réactifs après le respawn.
    T.player.pos.set(56 * 16 + 8.5, 11, 56 * 16 + 8.5);   // à plat sur le chunk 56
    T.player.vel.x = T.player.vel.y = T.player.vel.z = 0;
    T.player.fly = false;
    T.player.yaw = 0;                                      // avant = -z
    T.player.onGround = true; T.player.invuln = 0;
    T.keys.fwd = true;
    for(let i = 0; i < 30; i++) T.updatePlayer(1 / 60);
    check('après respawn : le joueur répond aux contrôles',
          T.player.pos.z !== 56 * 16 + 8.5);
    T.keys.fwd = false;
  }
  // État propre pour la suite
  T.player.hp = T.MAX_HP; T.player.invuln = 0; T.player.air = T.MAX_AIR;
}

console.log(failures === 0 ? '\nTOUS LES TESTS PASSENT' : '\n' + failures + ' TEST(S) EN ÉCHEC');
process.exit(failures === 0 ? 0 : 1);
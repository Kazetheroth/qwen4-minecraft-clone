#!/usr/bin/env node
'use strict';
/* =====================================================================
   Lanceur de la suite de tests (prérequis P0 — cf. docs/README.md).

   - `node tests/run.js`         : exécute la suite (suite.js) sur le
     script inline de index.html (extrait dans un fichier temporaire).
   - `node tests/run.js --buggy` : exécute la suite sur tests/buggy.js,
     une variante volontairement boguée ; les tests de régression doivent
     ÉCHOUER (code de sortie 1) — démonstration qu'ils les attrapent.

   La suite (suite.js) stubbe THREE et le DOM, évalue le code du jeu et
   exécute les tests sur la logique réelle. Chaque ticket doit l'étendre.
   ===================================================================== */
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');

const suite = path.join(__dirname, 'suite.js');
let target;

if(process.argv[2] === '--buggy'){
  target = path.join(__dirname, 'buggy.js');
  console.log('== Suite exécutée sur la VARIANTE BOGUÉE (tests/buggy.js) :');
  console.log('== les tests de régression sont censés ÉCHOUER ==\n');
} else {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  if(!m){
    console.error('Script inline introuvable dans index.html');
    process.exit(2);
  }
  target = path.join(os.tmpdir(), 'mcw_game_extracted.js');
  fs.writeFileSync(target, m[1]);
}

const r = cp.spawnSync(process.execPath, [suite, target], { stdio: 'inherit' });
if(target.startsWith(os.tmpdir())){ try{ fs.unlinkSync(target); }catch(e){} }
process.exit(r.status === null ? 1 : r.status);
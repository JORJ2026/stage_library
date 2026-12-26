#!/usr/bin/env node
/* Puts the speed patches back after a game has been rebuilt or changed. Produced by Jack Orville Rose Jr

     node speed/repatch.mjs ../JORJ1989F07/games/first-loaf

   Building a game again from its source folder makes new files, and those do not have the patches. This:
   1. puts the three.js patches back into every copy of three.js the game ships (see three-patch.mjs)
   2. checks the "speed" lines in the game's page: early downloads for files that no longer exist are taken out
   3. says what is missing, so nothing is lost without you knowing
   It is safe to run as often as you like. */
import fs from 'node:fs'; import path from 'node:path'; import { patchThree, patchTex } from './three-patch.mjs';
const dir = process.argv[2]; if (!dir || !fs.existsSync(dir)) { console.log('Say which game folder: node speed/repatch.mjs ../JORJ1989F07/games/first-loaf'); process.exit(1); }
const walk = (d, f) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (/^(\.git|node_modules|source|src)$/.test(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, f) : f(p); } };
let n = 0;
walk(dir, p => {
  if (!/\.(m?js|html)$/.test(p) || fs.statSync(p).size < 60000) return; const s = fs.readFileSync(p, 'utf8'); if (!/checkShaderErrors|TextureLoader/.test(s)) return;
  const a = patchThree(s), b = patchTex(a.s); if (b.s !== s) { fs.writeFileSync(p, b.s); n++; console.log('patched', path.relative(dir, p), [...new Set([...a.did, ...b.did])].join(', ')); }
});
const page = path.join(dir, 'index.html');
if (fs.existsSync(page)) {
  let s = fs.readFileSync(page, 'utf8'), gone = 0;
  s = s.replace(/<link rel="(?:modulepreload|preload|prefetch)"[^>]*href="([^"]+)"[^>]*>\n?/g, (m, h) => /^https?:/.test(h) || fs.existsSync(path.join(dir, decodeURIComponent(h.replace(/&amp;/g, '&').split(/[?#]/)[0]))) ? m : (gone++, ''));
  if (gone) { fs.writeFileSync(page, s); console.log('took out', gone, 'early downloads for files that are not there any more'); }
  if (!s.includes('<!-- speed-first -->')) console.log('The page has lost its speed lines. Copy the parts between "speed-first" and between "speed" from the last version of index.html in git, then run this again.');
}
console.log(n ? n + ' files patched' : 'every copy of three.js already has the patches');

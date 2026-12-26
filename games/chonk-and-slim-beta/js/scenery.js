// Nine chapters, nine places: ground colours, landmarks, dressing and small life for each stretch of the trail.
// Big solid things stand outside the walls of the trail; inside it there is only what you can walk over.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { N, still, geo, thing, windTime } from './props.js';
import { C } from './sculpt.js';
import { waterMat } from './surface.js';
import { noise, smooth, rng, TAU, rand, pick } from './util.js';

// forest, mushroom hollow, rammer gulch, clearing, dunes, red canyon, brute pass, pillar gate, last stand
export const EDGE = [-90, 60, 106, 148, 196, 290, 350, 418, 466, 700];
export const chapterAt = s => { let i = 0; while (i < 8 && s >= EDGE[i + 1]) i++; return i; };
const soft = (s, i) => smooth(EDGE[i] - 6, EDGE[i] + 6, s) - smooth(EDGE[i + 1] - 6, EDGE[i + 1] + 6, s);
// verge (two shades), floor (two shades), path
export const PAL = [
  ['#376b33', '#5c8c3c', '#557f3c', '#749446', '#b89468'],
  ['#1d4a57', '#2f6660', '#33546c', '#47686e', '#6f6894'],
  ['#8f603a', '#b07e48', '#b28858', '#c59c68', '#d8b480'],
  ['#35302e', '#544640', '#4e433f', '#685a50', '#857268'],
  ['#dcbd90', '#c9a27a', '#e2c494', '#d2ac80', '#ecd6ae'],
  ['#9c4a34', '#bc6440', '#bb744e', '#cd8a5c', '#dfae7c'],
  ['#6e3a30', '#8c4a38', '#a26248', '#b47452', '#c8926a'],
  ['#7c6c66', '#978478', '#a8988a', '#baa896', '#ccbca6'],
  ['#4a3a4a', '#5c485a', '#726270', '#85727c', '#a08a86']];
// how much of the old planting each place keeps: pine, oak, fern/bush, mushroom, flower, grass
export const VEG = [
  [.9, .8, 1, .4, 1, .9], [.25, .3, .7, 1, 0, .45], [.12, .05, .15, 0, 0, .22], [0, 0, 0, 0, 0, .05],
  [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
export const GRASS = ['#ffffff', '#74d8c0', '#d8b860', '#8a6a50', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'];
const tmp = new THREE.Color(), tmp2 = new THREE.Color();
export function groundColor(out, s, k, m2, m) { // k: 0 verge .. 1 floor
  out.setRGB(0, 0, 0);
  for (let i = 0; i < 9; i++) { const w = soft(s, i); if (w <= .001) continue; const p = PAL[i]; tmp.set(p[0]).lerp(tmp2.set(p[1]), m2); tmp.lerp(tmp2.set(p[2]).lerp(new THREE.Color(p[3]), m), k); out.r += tmp.r * w; out.g += tmp.g * w; out.b += tmp.b * w; }
  return out;
}

/* ---------- shapes ---------- */
const cy = (a, b, n = 10) => new THREE.CylinderGeometry(a, b, 1, n), sp = (n = 12) => new THREE.SphereGeometry(1, n, Math.ceil(n * .7)), bx = new THREE.BoxGeometry(1, 1, 1), co = (n = 10) => new THREE.ConeGeometry(1, 1, n);
const shade = (col, k) => { col[0] *= k; col[1] *= k; col[2] *= k; }, tint = (col, hex, t) => { const d = C(hex); for (let i = 0; i < 3; i++) col[i] += (d[i] - col[i]) * t; };
const grain = (a, f = 3, amt = .4) => (c, x, y, z) => shade(c, 1 - amt / 2 + amt * noise(x * f + a, y * f * 1.7 + z * f));
const boulder = (seed, n = 14) => { const r = rng(seed * 57 + 3), P = []; for (let i = 0; i < n; i++) { const y = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - y * y); P.push([q * Math.cos(a), y, q * Math.sin(a), .72 + r() * .28]); }
  const g = new THREE.SphereGeometry(1, 16, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let R = 1.3; for (const [a, b, c, d] of P) { const k = x * a + y * b + z * c; if (k > .01) R = Math.min(R, d / k); } p.setXYZ(i, x * R, y * R, z * R); } g.computeVertexNormals(); return g; };
const hornGeo = (len, rad, curve, seg = 14) => { const g = new THREE.CylinderGeometry(.04, 1, 1, 10, seg), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setXYZ(i, p.getX(i) * rad + curve * t * t, t * len, p.getZ(i) * rad); } g.computeVertexNormals(); return g; };

const M = {
  cottage() {
    const B = N(), wall = '#f1e2c2', beam = '#6a3f28', roof = '#b7342c';
    B.hard('o', bx, wall, { p: [0, 1.45, 0], s: [4.6, 2.9, 3.4], rough: .9, paint: grain(3, 2, .16) });
    B.hard('o', bx, '#8d8478', { p: [0, .22, 0], s: [4.8, .44, 3.6], kind: 4, rough: .95, paint: grain(1, 4) });
    for (const x of [-2.32, 2.32, 0]) for (const z of [1.72, -1.72]) B.hard('o', bx, beam, { p: [x, 1.5, z], s: [.2, 2.9, .12], kind: 3 });
    B.hard('o', bx, beam, { p: [0, 2.9, 0], s: [4.9, .2, 3.7], kind: 3 });
    for (const q of [-1, 1]) { for (let row = 0; row < 7; row++) for (let k = 0; k < 9; k++) { const t = row / 7; B.hard('o', bx, roof, { p: [-2.45 + k * .6 + (row % 2) * .18, 3.0 + t * 1.85 + .12, q * (2.2 - t * 2.15)], r: [q * 41, 0, 0], s: [.57, .11, .5], rough: .6, paint: grain(k + row * 9, 1, .45) }); } }
    const gable = new THREE.CylinderGeometry(1, 1, 1, 3); for (const x of [-2.27, 2.27]) B.hard('o', gable, wall, { p: [x, 3.6, 0], r: [-90, 90, 0], s: [2.0, .08, 1.15], rough: .9 });
    B.hard('o', bx, '#8f4a36', { p: [1.45, 4.55, -.7], s: [.62, 1.7, .62], kind: 4, paint: grain(8, 7, .6) }); B.hard('o', bx, '#5a3428', { p: [1.45, 5.45, -.7], s: [.78, .14, .78] });
    B.hard('o', bx, '#2f6a44', { p: [-.9, 1.05, 1.72], s: [1.0, 1.85, .14], kind: 3 }); B.hard('o', new THREE.TorusGeometry(.26, .09, 8, 20), '#2f8a3c', { p: [-.9, 1.55, 1.82], paint: grain(2, 12, .8) }); B.hard('o', sp(8), '#d5263a', { p: [-.9, 1.3, 1.9], s: [.13, .09, .07] });
    B.hard('o', sp(8), '#ffd23a', { p: [-.55, 1.0, 1.82], s: .06, glow: .4 });
    for (const [x, z, ry] of [[1.2, 1.72, 0], [-2.33, -.4, 90], [2.33, .5, 90]]) { B.hard('o', bx, beam, { p: [x, 1.65, z], r: [0, ry, 0], s: [1.14, 1.04, .1], kind: 3 }); B.hard('o', bx, '#ffcf73', { p: [x + (ry ? (x > 0 ? .04 : -.04) : 0), 1.65, z + (ry ? 0 : .04)], r: [0, ry, 0], s: [.94, .84, .08], glow: .9 });
      B.hard('o', bx, beam, { p: [x + (ry ? (x > 0 ? .08 : -.08) : 0), 1.65, z + (ry ? 0 : .08)], r: [0, ry, 0], s: [.07, .9, .06] }); B.hard('o', bx, beam, { p: [x + (ry ? (x > 0 ? .08 : -.08) : 0), 1.65, z + (ry ? 0 : .08)], r: [0, ry, 0], s: [1.0, .07, .06] }); }
    B.hard('o', bx, '#9b8f80', { p: [-.9, .16, 2.15], s: [1.5, .2, .7], kind: 4 });
    return still(B);
  },
  xmas() {
    const B = N(); B.hard('o', cy(.14, .2), '#6a4430', { p: [0, .3, 0], s: [1, .6, 1], kind: 3 });
    for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(1, 1, 18, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < -.4) { const a = Math.atan2(p.getZ(k), p.getX(k)), w = 1 + .14 * Math.sin(a * 9 + i); p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); p.setY(k, p.getY(k) - .06 * Math.sin(a * 9 + i)); } g.computeVertexNormals();
      B.hard('o', g, i % 2 ? '#1f6b3a' : '#2a7c40', { p: [0, .85 + i * .42, 0], s: [1.35 - i * .19, .85, 1.35 - i * .19], rough: .85, paint: grain(i, 7, .5) }); }
    const cols = ['#e8354a', '#ffcf3a', '#4aa8ff', '#f4f0ff', '#ff8a2a']; for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, rr = (1.28 - t * 1.05); B.hard('o', sp(8), cols[i % 5], { p: [Math.cos(a) * rr, .62 + t * 2.4, Math.sin(a) * rr], s: .09, rough: .15, glow: i % 3 ? 0 : .85 }); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; B.hard('o', bx, '#ffd23a', { p: [Math.cos(a) * .14, 3.42 + Math.sin(a) * .14, 0], r: [0, 0, a * 57.3 + 45], s: [.16, .16, .09], glow: 1 }); } B.hard('o', sp(8), '#fff2a8', { p: [0, 3.42, 0], s: .14, glow: 1 });
    for (const [x, z, s, a, b] of [[1.25, .5, .5, '#d5263a', '#ffd23a'], [-1.05, .9, .38, '#2f8f86', '#fff3d6'], [.3, 1.35, .3, '#8a5ad8', '#bff0e2'], [-1.3, -.4, .44, '#f2672a', '#fff3d6']]) { B.hard('o', bx, a, { p: [x, s / 2, z], r: [0, x * 30, 0], s, rough: .5 }); B.hard('o', bx, b, { p: [x, s / 2, z], r: [0, x * 30, 0], s: [s * 1.04, s * 1.04, s * .2] }); B.hard('o', new THREE.TorusGeometry(s * .18, s * .06, 6, 12), b, { p: [x, s + .05, z], r: [0, x * 30, 0] }); }
    return still(B);
  },
  fence() { const B = N(), w = '#93704c'; for (const x of [-1.15, 1.15]) { B.hard('o', cy(.09, .12, 7), w, { p: [x, .48, 0], s: [1, 1.05, 1], kind: 3, rough: .95, paint: grain(x, 9, .5) }); B.hard('o', co(7), '#7d5d3e', { p: [x, 1.07, 0], s: [.11, .14, .11] }); }
    for (const [y, t] of [[.42, 2], [.8, -2.5]]) B.hard('o', bx, '#a9835a', { p: [0, y, .08], r: [0, 0, t], s: [2.4, .11, .07], kind: 3, rough: .95, paint: grain(y * 9, 5, .5) }); return still(B); },
  lantern() { const B = N(); B.hard('o', cy(.06, .09, 8), '#3a2a20', { p: [0, .8, 0], s: [1, 1.6, 1], kind: 3 }); B.hard('o', bx, '#3a2a20', { p: [.22, 1.55, 0], s: [.5, .07, .07] }); B.hard('o', bx, '#ffd27a', { p: [.42, 1.28, 0], s: [.22, .3, .22], glow: 1 });
    B.hard('o', co(4), '#2a1c14', { p: [.42, 1.52, 0], r: [0, 45, 0], s: [.22, .18, .22] }); B.hard('o', bx, '#2a1c14', { p: [.42, 1.1, 0], s: [.26, .05, .26] }); B.hard('o', new THREE.TorusGeometry(.11, .045, 6, 12), '#c8202c', { p: [0, 1.25, .06] }); return still(B); },
  sign() { const B = N(); B.hard('o', cy(.08, .1, 8), '#6e4c30', { p: [0, .75, 0], s: [1, 1.5, 1], kind: 3 }); for (const [y, d, c] of [[1.42, 1, '#d9b47a'], [1.02, -1, '#c49a62']]) { B.hard('o', bx, c, { p: [d * .12, y, .08], s: [1.15, .32, .09], kind: 3, paint: grain(y, 6) }); B.hard('o', bx, c, { p: [d * .7, y, .08], r: [0, 0, 45], s: [.23, .23, .088], kind: 3 }); B.hard('o', bx, '#5a3a22', { p: [d * .1, y, .135], s: [.6, .06, .01] }); } return still(B); },
  stump() { const B = N(); B.hard('o', cy(.42, .56, 14), '#6b4a30', { p: [0, .25, 0], s: [1, .55, 1], kind: 3, rough: .95, paint: grain(4, 6, .6) }); B.hard('o', cy(.4, .4, 14), '#d2aa76', { p: [0, .54, 0], s: [1, .03, 1], paint(c, x, y, z) { shade(c, .8 + .25 * Math.sin(Math.hypot(x, z) * 40)); } });
    for (let i = 0; i < 5; i++) { const a = i * 1.3; B.hard('o', hornGeo(.6, .13, .1), '#5e4028', { p: [Math.cos(a) * .4, .14, Math.sin(a) * .4], r: [0, -a * 57.3, -100], kind: 3 }); } B.hard('o', sp(8), '#5f8a35', { p: [-.3, .42, .28], s: [.22, .08, .18] }); return still(B); },
  shroom(v) {
    const B = N(), cap = ['#d8382c', '#7a48c8', '#1f9a96'][v], spot = ['#fff1da', '#9ff6ff', '#ffe27a'][v], gill = ['#ffc9a0', '#72e8ff', '#c8ff8a'][v];
    const stem = new THREE.CylinderGeometry(.2, .34, 1, 14, 8), p = stem.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setX(i, p.getX(i) + Math.sin(t * 2.6) * .14); p.setY(i, t * 1.7); } stem.computeVertexNormals();
    B.hard('o', stem, '#efe0c4', { rough: .7, paint: grain(v, 9, .22) }); B.hard('o', new THREE.TorusGeometry(.24, .07, 8, 20), '#e3cfae', { p: [.1, 1.2, 0], r: [90, 0, 0] });
    const top = new THREE.SphereGeometry(1, 30, 14, 0, TAU, 0, 1.65), q = top.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) < .1) { const a = Math.atan2(q.getZ(i), q.getX(i)); q.setY(i, q.getY(i) + .06 * Math.sin(a * 7)); } top.computeVertexNormals();
    B.hard('o', top, cap, { p: [.07, 1.62, 0], s: [1.15, .68, 1.15], rough: .35, paint: grain(v * 7, 2.2, .3) });
    B.hard('o', new THREE.CylinderGeometry(1, .3, 1, 30, 1), gill, { p: [.07, 1.6, 0], s: [1.08, .14, 1.08], glow: v ? .75 : .15, paint(c, x, y, z) { shade(c, .72 + .4 * Math.abs(Math.sin(Math.atan2(z, x - .07) * 22))); } });
    const r = rng(9 + v); for (let i = 0; i < 13; i++) { const a = i * 2.4, t = .15 + r() * 1.05, n = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; B.hard('o', sp(8), spot, { p: [.07 + n[0] * 1.14, 1.62 + n[1] * .675, n[2] * 1.14], r: [Math.sin(a) * t * 57, 0, -Math.cos(a) * t * 57], s: [.11 + r() * .09, .035, .11 + r() * .09], glow: v ? .8 : 0 }); }
    return still(B);
  },
  glowcaps(v) { const B = N(), c = ['#4ae8ff', '#ff6ad8', '#b6ff6a'][v], r = rng(3 + v); for (let i = 0; i < 7; i++) { const x = (r() - .5) * .9, z = (r() - .5) * .9, h = .14 + r() * .34, w = .07 + r() * .12; B.hard('o', cy(.02, .032, 6), '#d9d2ee', { p: [x, h / 2, z], s: [1, h, 1] }); B.hard('o', new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, 1.7), c, { p: [x, h, z], s: [w, w * .8, w], glow: .8 }); } return still(B); },
  rocklet(v) { const B = N(); B.hard('o', boulder(v + 120), ['#8d8b80', '#a39f90', '#77786e'][v], { s: [1, .7, .9], kind: 4, rough: .9, paint: grain(v, 2.4, .3) }); return still(B); },
  stack(v) { // layered rock
    const B = N(), pal = [['#b98550', '#9a6a3e', '#cfa066'], ['#b0533a', '#cf7444', '#8e3e30', '#e0a070'], ['#7e3c34', '#9a4c3a', '#64302e']][v], r = rng(21 + v); let y = 0, x = 0, z = 0;
    for (let i = 0; i < 5 + v; i++) { const h = .55 + r() * .55, w = 1.55 - i * .14 + r() * .3; x += (r() - .5) * .35; z += (r() - .5) * .35; B.hard('o', boulder(i + v * 11), pal[i % pal.length], { p: [x, y + h * .5, z], r: [0, r() * 360, (r() - .5) * 8], s: [w, h * .75, w * .9], kind: 4, rough: .95, paint(c, X, Y, Z) { shade(c, .8 + .35 * noise(X * 1.7 + i, Y * 9 + Z * 1.7)); } }); y += h * .86; }
    return still(B);
  },
  hornRock() { // the Rammer's skull rock
    const B = N(), st = '#a9794c', bone = '#efdcb4';
    B.hard('o', boulder(5, 20), st, { p: [0, 2.2, -1], s: [3.6, 2.8, 3], kind: 4, rough: .95, paint: grain(2, 1.4, .45) }); B.hard('o', boulder(8, 18), '#bd8c5a', { p: [0, 2.3, 1.4], s: [2.3, 1.9, 2.1], kind: 4, rough: .95, paint: grain(6, 1.8, .4) }); B.hard('o', boulder(9), '#8d6340', { p: [0, 1.1, 3.0], s: [1.5, 1.0, 1.2], kind: 4 });
    for (const q of [-1, 1]) { B.hard('o', hornGeo(4.6, .8, -1.5), bone, { p: [q * 2.1, 3.2, .8], r: [18, q < 0 ? 180 : 0, -q * q * 58 * q], rough: .5, paint(c, x, y, z) { shade(c, .85 + .25 * Math.sin((y + Math.abs(x)) * 9)); } });
      B.hard('o', sp(12), '#2a1810', { p: [q * 1.15, 2.8, 3.15], s: [.55, .45, .3] }); B.hard('o', sp(10), '#ffb02a', { p: [q * 1.15, 2.8, 3.4], s: .17, glow: 1 }); }
    B.hard('o', hornGeo(1.8, .5, .35), bone, { p: [0, 2.2, 3.5], r: [52, -90, 0] });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; B.hard('o', boulder(i + 30), '#94683f', { p: [Math.cos(a) * 3.8, .4, Math.sin(a) * 3.4], s: [.9 + (i % 3) * .35, .8, .9], kind: 4 }); }
    return still(B);
  },
  broken() { const B = N(), w = '#8a6644', r = rng(4); for (let i = 0; i < 4; i++) { const h = .5 + r() * .9; B.hard('o', cy(.09, .13, 6), w, { p: [-1.5 + i, h / 2, (r() - .5) * .3], r: [(r() - .5) * 30, 0, (r() - .5) * 36], s: [1, h, 1], kind: 3, paint: grain(i, 9, .6) }); }
    for (let i = 0; i < 4; i++) B.hard('o', bx, '#a17c54', { p: [-1.2 + i * .8, .14 + r() * .3, (r() - .5) * .8], r: [r() * 20, r() * 60 - 30, (r() - .5) * 34], s: [1.2, .09, .09], kind: 3 }); return still(B); },
  tumble() { const B = N(), r = rng(17); for (let i = 0; i < 16; i++) B.hard('o', new THREE.TorusGeometry(.32 + r() * .12, .012, 4, 18, 2 + r() * 4), i % 2 ? '#a5824e' : '#8a6a3c', { r: [r() * 360, r() * 360, r() * 360] }); return still(B); },
  charTree(v) {
    const B = N(), w = '#231c19', r = rng(60 + v), bark = (c, x, y, z) => { shade(c, .6 + .9 * noise(x * 7, y * 2 + z * 7)); if (noise(x * 3 + v, y * 1.4 + z * 3) > .72 && y < 3.6) tint(c, '#ff5a14', .85); };
    const trunk = new THREE.CylinderGeometry(.2, .46, 1, 12, 14), p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5; p.setX(i, p.getX(i) + Math.sin(t * 3 + v) * .2); p.setY(i, t * 4.6); } trunk.computeVertexNormals();
    B.hard('o', trunk, w, { kind: 3, rough: .95, paint: bark }); for (let i = 0; i < 6; i++) { const h = 2 + i * .48, a = i * 2.3 + v, q = a > 0 ? 1 : -1; B.hard('o', hornGeo(1.1 + r() * 1.3, .12, .35), w, { p: [Math.sin(h / 4.6 * 3 + v) * .2, h, 0], r: [0, a * 57.3, -48 - r() * 24], kind: 3, paint: bark }); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26; B.hard('o', hornGeo(1.0, .2, .2), w, { p: [Math.cos(a) * .3, .22, Math.sin(a) * .3], r: [0, -a * 57.3, -98], kind: 3 }); }
    B.hard('o', sp(6), '#ff8a1a', { p: [Math.sin(3 + v) * .2, 4.62, 0], s: [.14, .08, .14], glow: 1 }); return still(B);
  },
  ember() { const B = N(), r = rng(71); B.hard('o', cy(.24, .28, 10), '#1d1614', { p: [0, .25, 0], r: [90, 0, 0], s: [1, 2.1, 1], kind: 3, paint(c, x, y, z) { if (noise(x * 9, z * 4 + y * 9) > .66) tint(c, '#ff6a10', .9); } }); for (let i = 0; i < 14; i++) B.hard('o', boulder(i), i % 4 ? '#3a302c' : '#ff7a1a', { p: [(r() - .5) * 1.7, .06, (r() - .5) * 1.5], s: .07 + r() * .09, glow: i % 4 ? 0 : .9 }); return still(B); },
  skullBig() { const B = N(), w = '#f0e2c0', g2 = grain(3, 1.6, .25);
    B.hard('o', sp(20), w, { p: [0, 1.5, -.5], s: [1.9, 1.55, 2.1], rough: .85, paint: g2 }); B.hard('o', cy(.7, 1.25, 18), w, { p: [0, 1.05, 1.9], r: [96, 0, 0], s: [1, 3, .8], rough: .85, paint: g2 });
    for (const q of [-1, 1]) { B.hard('o', sp(12), '#3a2418', { p: [q * 1.05, 1.95, .85], s: [.55, .5, .5] }); B.hard('o', hornGeo(3.6, .5, 1.1), '#e4cc9c', { p: [q * 1.1, 2.6, -1], r: [-38, q < 0 ? 180 : 0, -40], paint: g2 }); for (let i = 0; i < 6; i++) B.hard('o', co(7), '#fff4da', { p: [q * (.86 - i * .05), .42, .7 + i * .48], r: [180, 0, 0], s: [.14, .55, .14] }); }
    B.hard('o', sp(8), '#3a2418', { p: [0, 1.55, 3.35], s: [.4, .22, .2] }); return still(B); },
  obelisk() { const B = N(); B.hard('o', cy(.55, .95, 4), '#d2a266', { p: [0, 3, 0], r: [0, 45, 0], s: [1, 6, 1], kind: 4, rough: .9, paint(c, x, y, z) { shade(c, .78 + .3 * noise(x * 2, y * 3 + z * 2)); if (Math.abs((y * 1.6) % 1 - .5) < .08) shade(c, .72); } }); B.hard('o', co(4), '#ffcf5a', { p: [0, 6.45, 0], r: [0, 45, 0], s: [.57, .9, .57], rough: .25, glow: .18 });
    for (let i = 0; i < 6; i++) B.hard('o', boulder(i + 50), '#c4925c', { p: [Math.cos(i) * 1.3, .2, Math.sin(i) * 1.3], s: .35 + (i % 3) * .15, kind: 4 }); return still(B); },
  wheel() { const B = N(), w = '#7a5434'; B.hard('o', new THREE.TorusGeometry(.8, .09, 8, 26), w, { p: [0, .62, 0], r: [-12, 0, 0], kind: 3 }); for (let i = 0; i < 6; i++) B.hard('o', bx, w, { p: [0, .62, 0], r: [-12, 0, i * 30], s: [1.55, .07, .05], kind: 3 }); B.hard('o', cy(.14, .14, 10), '#4a3222', { p: [0, .62, 0], r: [78, 0, 0], s: [1, .24, 1] }); for (let i = 0; i < 4; i++) B.hard('o', bx, '#9a7048', { p: [.9 + i * .26, .1, .3 - i * .3], r: [8, i * 47, 6], s: [1.5, .09, .22], kind: 3, paint: grain(i, 5) }); return still(B); },
  arch() { const B = N(), pal = ['#b4533a', '#cd7146', '#96402f']; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI, x = -Math.cos(a) * 6, y = Math.sin(a) * 6.4 + .4; B.hard('o', boulder(i + 70), pal[i % 3], { p: [x, y, Math.sin(i * 1.7) * .25], r: [0, i * 40, i * 11], s: [1.6 - Math.sin(a) * .45, 1.4 - Math.sin(a) * .4, 1.3], kind: 4, rough: .95, paint(c, X, Y, Z) { shade(c, .8 + .32 * noise(X + i, Y * 6 + Z)); } }); }
    for (const q of [-6, 6]) B.hard('o', boulder(80), '#a84c34', { p: [q, .6, 0], s: [2.4, 1.4, 2.2], kind: 4 }); return still(B); },
  hoodoo() { const B = N(); let y = 0; for (let i = 0; i < 4; i++) { const w = 1.05 - i * .2 + (i === 3 ? .55 : 0), h = i === 3 ? .7 : 1.25; B.hard('o', boulder(i + 90), ['#b85a3c', '#d58050', '#a44834', '#c06a44'][i], { p: [Math.sin(i * 2) * .12, y + h * .5, 0], r: [0, i * 70, 0], s: [w, h * .72, w], kind: 4, paint: grain(i, 2, .35) }); y += h * .88; } return still(B); },
  statue() { // a brute carved in stone
    const B = N(), st = '#a8766a', d = '#7a5048', g2 = grain(9, 1.3, .4);
    B.hard('o', cy(3.2, 3.8, 8), d, { p: [0, .6, 0], s: [1, 1.2, 1], kind: 4, paint: g2 }); B.hard('o', boulder(11, 22), st, { p: [0, 3.2, -.4], s: [2.7, 2.2, 2.3], kind: 4, paint: g2 }); B.hard('o', boulder(12, 24), st, { p: [0, 5, .9], s: [1.7, 1.45, 1.6], kind: 4, paint: g2 }); B.hard('o', boulder(13), '#b98a7a', { p: [0, 4.4, 2.2], s: [1.15, .85, .9], kind: 4, paint: g2 });
    for (const q of [-1, 1]) { B.hard('o', cy(.6, .8, 8), st, { p: [q * 2.1, 2, 1.2], r: [-12, 0, q * 8], s: [1, 2.8, 1], kind: 4, paint: g2 }); B.hard('o', boulder(14), d, { p: [q * 2.25, .9, 1.75], s: [.9, .55, 1], kind: 4 }); B.hard('o', hornGeo(3.4, .55, -1.3), '#e8d2ac', { p: [q * 1.1, 5.9, 1.1], r: [8, q < 0 ? 180 : 0, -q * q * 55 * q] }); B.hard('o', sp(10), '#ff6a2a', { p: [q * .62, 5.25, 2.38], s: .17, glow: 1 }); B.hard('o', co(8), '#f2e4c8', { p: [q * .55, 4.0, 2.95], r: [160, 0, 0], s: [.16, .7, .16] }); }
    return still(B);
  },
  totem() { const B = N(); B.hard('o', cy(.13, .18, 8), '#5a3626', { p: [0, 1.4, 0], s: [1, 2.8, 1], kind: 3 }); B.hard('o', sp(12), '#eadbb8', { p: [0, 3, 0], s: [.46, .42, .42] }); for (const q of [-1, 1]) { B.hard('o', sp(8), '#2a1810', { p: [q * .17, 3.05, .36], s: .1 }); B.hard('o', hornGeo(.9, .14, .35), '#e4cc9c', { p: [q * .36, 3.15, 0], r: [0, q < 0 ? 180 : 0, -55] }); }
    B.hard('o', bx, '#b0202e', { p: [.28, 2.2, 0], r: [0, 0, 8], s: [.45, .9, .04], kind: 2, paint: grain(5, 6) }); B.hard('o', bx, '#e8a21c', { p: [-.26, 2.4, 0], r: [0, 0, -10], s: [.34, .6, .04], kind: 2 }); return still(B); },
  reeds() { const B = N(), r = rng(33); for (let i = 0; i < 22; i++) { const x = (r() - .5) * 1.1, z = (r() - .5) * 1.1, h = .6 + r() * .9; B.hard('o', cy(.008, .022, 5), '#6f9a3c', { p: [x, h / 2, z], r: [(r() - .5) * 18, 0, (r() - .5) * 18], s: [1, h, 1] }); if (i % 3 === 0) B.hard('o', cy(.04, .04, 7), '#6a4024', { p: [x, h, z], s: [1, .2, 1] }); } return still(B); },
  lily() { const B = N(); B.hard('o', new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, .4, TAU - .5), '#3f8a40', { s: [.42, .03, .42] }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; B.hard('o', sp(8), '#ff9ac4', { p: [.1 + Math.cos(a) * .08, .07, Math.sin(a) * .08], r: [0, -a * 57.3, 30], s: [.1, .03, .05] }); } B.hard('o', sp(6), '#ffd23a', { p: [.1, .09, 0], s: .04, glow: .3 }); return still(B); },
  pylon() { const B = N(), st = '#cf9a70', dk = '#8a5a48', gold = '#ffc23a', g2 = grain(2, 2.2, .3);
    B.hard('o', bx, dk, { p: [0, .35, 0], s: [2.7, .7, 2.7], kind: 4, paint: g2 }); B.hard('o', cy(1.02, 1.45, 4), st, { p: [0, 3.5, 0], r: [0, 45, 0], s: [1, 5.6, 1], kind: 4, rough: .9, paint(c, x, y, z) { shade(c, .8 + .28 * noise(x * 2, y * 2 + z * 2)); if (Math.abs((y * .9) % 1 - .5) < .05) shade(c, .68); } });
    for (const y of [1.5, 5.4]) B.hard('o', bx, gold, { p: [0, y, 0], s: [2.15 - y * .11, .22, 2.15 - y * .11], rough: .3, glow: .08 }); B.hard('o', bx, dk, { p: [0, 6.5, 0], s: [2.0, .45, 2.0], kind: 4 });
    B.hard('o', sp(16), st, { p: [0, 7.3, 0], s: [.85, .75, .9], kind: 4, paint: g2 }); B.hard('o', cy(.3, .55, 12), st, { p: [0, 7.1, .95], r: [96, 0, 0], s: [1, 1.1, .8], kind: 4 });
    for (const q of [-1, 1]) { B.hard('o', sp(8), '#7cffea', { p: [q * .42, 7.5, .72], s: .14, glow: 1 }); B.hard('o', hornGeo(1.5, .2, .5), gold, { p: [q * .45, 7.8, -.2], r: [-30, q < 0 ? 180 : 0, -28], rough: .3 }); B.hard('o', bx, '#b0202e', { p: [q * .55, 3.9, 1.22], r: [-6, 0, 0], s: [.55, 2.1, .06], kind: 2, paint: grain(4, 4) }); }
    return still(B); },
  column() { const B = N(), st = '#dca873', g2 = grain(6, 2.5, .3); B.hard('o', bx, '#c4905e', { p: [0, .22, 0], s: [1.5, .44, 1.5], kind: 4 }); B.hard('o', new THREE.CylinderGeometry(.55, .62, 1, 18, 6), st, { p: [0, 1.4, 0], s: [1, 2, 1], kind: 4, paint(c, x, y, z) { shade(c, .8 + .2 * Math.abs(Math.sin(Math.atan2(z, x) * 9))); if (y > 2.2) shade(c, .9); } });
    for (let i = 0; i < 4; i++) B.hard('o', boulder(i + 95), st, { p: [Math.cos(i * 1.6) * .3, 2.42, Math.sin(i * 1.6) * .3], s: [.35, .22 + (i % 2) * .2, .35], kind: 4 }); return still(B); },
  drum() { const B = N(); B.hard('o', cy(.6, .6, 18), '#d8a472', { p: [0, .55, 0], r: [90, 12, 0], s: [1, 1.1, 1], kind: 4, paint: grain(8, 3, .35) }); B.hard('o', cy(.56, .56, 18), '#c8946a', { p: [1.3, .2, .6], r: [8, 0, 6], s: [1, .4, 1], kind: 4 }); for (let i = 0; i < 5; i++) B.hard('o', boulder(i + 40), '#c4905e', { p: [-.8 - i * .2, .1, .4 - i * .3], s: .18 + (i % 2) * .1, kind: 4 }); return still(B); },
  tent() { const B = N(), cl = '#8a2c34', tn = '#d8c49a';
    for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(1, 1, 6, 1, true, i * TAU / 6, TAU / 6); g.computeVertexNormals(); B.hard('o', g, i % 2 ? cl : tn, { p: [0, 1.7, 0], s: [2.2, 3.2, 2.2], kind: 2, rough: .9, paint: grain(i, 3, .25) }); }
    B.hard('o', cy(.04, .04, 6), '#4a3020', { p: [0, 3.6, 0], s: [1, .8, 1] }); B.hard('o', bx, '#1a0c10', { p: [0, .75, 1.72], r: [-33, 0, 0], s: [.95, 1.5, .08] }); B.hard('o', bx, '#e8b023', { p: [.35, 3.85, 0], s: [.66, .36, .04], kind: 2 }); return still(B); },
  netrack() { const B = N(), w = '#5c3e2a'; for (const x of [-1.2, 1.2]) B.hard('o', cy(.07, .1, 7), w, { p: [x, 1.1, 0], s: [1, 2.2, 1], kind: 3 }); B.hard('o', bx, w, { p: [0, 2.15, 0], s: [2.6, .1, .1], kind: 3 }); for (let i = -5; i <= 5; i++) B.hard('o', bx, '#cdbb92', { p: [i * .21, 1.35, 0], s: [.022, 1.5, .022] }); for (let j = 0; j < 7; j++) B.hard('o', bx, '#cdbb92', { p: [0, .66 + j * .22, 0], r: [0, 0, j % 2 ? 2 : -2], s: [2.25, .022, .022] }); return still(B); },
  volcano() { const B = N(), g = new THREE.CylinderGeometry(.2, 1, 1, 26, 10, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .16 * noise(a * 5, y * 6) - .08; p.setXYZ(i, x * k, y + .5, z * k); } g.computeVertexNormals();
    B.hard('o', g, '#3a2030', { s: [44, 30, 44], rough: 1, paint(c, x, y, z) { const a = Math.atan2(z, x); if (y > 16 && noise(a * 9, y * .12) > .62) tint(c, '#ff5a18', smooth(16, 29, y)); } }); B.hard('o', new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2), '#ff7a20', { p: [0, 29.2, 0], s: [8.8, 1, 8.8], glow: 1 }); return still(B); },
  peak(v) { const B = N(), g = new THREE.ConeGeometry(1, 1, 9, 5), p = g.attributes.position, c = ['#4c7488', '#5a5a94', '#a06a50'][v]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .5 * noise(x * 3 + v, z * 3 + y * 4) - .25; p.setXYZ(i, x * k, y + .5, z * k); } g.computeVertexNormals();
    B.hard('o', g, c, { rough: 1, paint(col, x, y) { if (v === 0 && y > .66) tint(col, '#eef6ff', .8); } }); return still(B); }
};
const cache = {}; const shape = (n, v = 0) => cache[n + v] ||= M[n](v);

/* ---------- putting it on the trail ---------- */
export function dress(world, height, px, halfW) {
  const sets = new Map(), bulbs = [], smoke = [], fires = [], flocks = [], r = rng(2024), dummy = new THREE.Object3D(), mat = world.mats.solid;
  const chunkOf = s => world.chunks.find(c => s >= c.s0 && s < c.s1) || world.chunks[world.chunks.length - 1];
  const at = (s, u) => new THREE.Vector3(px(s) + u, height(px(s) + u, -s), -s);
  function put(n, s, u, { v = 0, yaw = r() * TAU, sc = 1, y = 0, sy = 1, tilt = 0, shadow = true } = {}) {
    const c = chunkOf(s), key = world.chunks.indexOf(c) + ':' + n + v + (shadow ? '' : 'n'); let set = sets.get(key); if (!set) sets.set(key, set = { c, n, v, shadow, m: [] });
    dummy.position.copy(at(s, u)); dummy.position.y += y; dummy.rotation.set((r() - .5) * tilt, yaw, (r() - .5) * tilt); dummy.scale.set(sc, sc * sy, sc); dummy.updateMatrix(); set.m.push(dummy.matrix.clone());
  }
  const out = (s, q, d) => q * (halfW(s) + d); // beyond the wall on side q
  const facing = q => -q * Math.PI / 2; // turn a front (+z) toward the trail
  // ---- 1: the forest, Gran's place, Christmas morning light
  put('cottage', 14, out(14, 1, 3.4), { yaw: -1.35, sc: 1.12 }); smoke.push(at(14, out(14, 1, 3.4)).add(new THREE.Vector3(.75, 6.4, -1.3)));
  put('xmas', 10.6, -halfW(10.6) - .9, { yaw: .5, sc: 1.05 });
  for (let i = 0; i < 24; i++) { const s = 10.2 + i * .34, u = halfW(14) + 1.15; bulbs.push({ p: at(s, u).add(new THREE.Vector3(0, 3.25 - Math.sin(i / 23 * Math.PI) * .25, 0)), c: ['#ff3b4e', '#ffd23a', '#3fd0ff', '#6dff6a'][i % 4], k: i }); }
  put('sign', 19, -halfW(19) - .4, { yaw: .3 });
  for (let s = 2; s < 58; s += 2.45) for (const q of [-1, 1]) { if ((s > 2 && s < 17) || Math.abs(s - 24) < 3) continue; const u = out(s, q, .75), du = out(s + 1.2, q, .75) - out(s - 1.2, q, .75) + px(s + 1.2) - px(s - 1.2); if (r() < .16) put('broken', s, u + q * .2, { yaw: Math.PI / 2 + Math.atan2(du, -2.4), sc: .8 }); else put('fence', s, u, { yaw: Math.atan2(2.4, du) }); }
  for (let s = 20; s < 60; s += 13) put('lantern', s, out(s, s % 26 < 13 ? 1 : -1, .35), { yaw: s % 26 < 13 ? Math.PI : 0, sc: 1.05 });
  for (const [s, q, d] of [[23, 1, 2.2], [37, -1, 2.6], [44, 1, 1.8], [53, -1, 1.7], [3, 1, 2]]) put('stump', s, out(s, q, d), { sc: .9 + r() * .5 });
  { const s = 38, u = -halfW(38) - 4.2, c = chunkOf(s); // the swing oak
    for (const [n, m, sc] of [['oakT', world.mats.solid, 2.1], ['oak', world.mats.tree, 2.1]]) { const t = new THREE.Mesh(geo(n, 0), m); t.position.copy(at(s, u - 1)); t.scale.setScalar(sc); t.castShadow = t.receiveShadow = true; c.g.add(t); }
    const sw = new THREE.Group(), br = at(s, u + 2.6); br.y += 5.4; sw.position.copy(br); const rope = new THREE.MeshStandardMaterial({ color: '#caa46c', roughness: 1 }); for (const q of [-.28, .28]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 4.3, 5), rope); m.position.set(0, -2.15, q); sw.add(m); }
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(.6, .22, 10, 24), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: .8 })); tyre.position.y = -4.6; tyre.rotation.y = Math.PI / 2; tyre.castShadow = true; sw.add(tyre); const bough = new THREE.Mesh(new THREE.CylinderGeometry(.2, .32, 3.8, 9), new THREE.MeshStandardMaterial({ color: '#6d5a46', roughness: 1 })); bough.rotation.z = Math.PI / 2; bough.position.x = -1.6; sw.add(bough); c.g.add(sw); world.swing = sw; }
  { // a shallow creek with stones; you splash straight across it
    const w = 3.2, L = 44, g = new THREE.PlaneGeometry(L, w, 60, 1), wm = new THREE.Mesh(g, waterMat(windTime)); g.rotateX(-Math.PI / 2); wm.position.set(px(24), height(px(24), -24) + .17, -24); wm.receiveShadow = true; chunkOf(24).g.add(wm); world.creek = { s: 24 };
    for (let i = 0; i < 90; i++) { const u = (r() - .5) * 40, s = 24 + (i % 2 ? 1 : -1) * (w / 2 + r() * .5); put('rocklet', s, u, { v: i % 3, sc: .12 + r() * .2, sy: .6, shadow: false }); } }
  // ---- 2: mushroom hollow
  put('shroom', 72, out(72, 1, 3.2), { v: 0, sc: 3.1 }); put('shroom', 68, out(68, -1, 2.4), { v: 2, sc: 2.2 }); put('shroom', 92, -halfW(92) - 7, { v: 1, sc: 6.4, yaw: .6 }); put('shroom', 96, halfW(96) + 6, { v: 0, sc: 4.6 });
  for (let i = 0; i < 70; i++) { const s = 60 + r() * 45, q = r() < .5 ? -1 : 1, sc = .8 + r() ** 2 * 2.1; put('shroom', s, out(s, q, .8 + sc + r() * 9), { v: (r() * 3) | 0, sc, tilt: .22 }); }
  for (let i = 0; i < 120; i++) { const s = 58 + r() * 49, q = r() < .5 ? -1 : 1; put('glowcaps', s, out(s, q, -.9 + r() * 2.4), { v: (r() * 3) | 0, sc: .7 + r() * .8, shadow: false }); }
  for (let i = 0; i < 46; i++) { const s = 61 + r() * 44, u = (r() < .5 ? -1 : 1) * (4 + r() * Math.max(1, halfW(s) - 5)); put('glowcaps', s, u, { v: (r() * 3) | 0, sc: .4 + r() * .35, shadow: false }); }
  // ---- 3: rammer gulch
  for (let s = 108; s < 148; s += 2.9) for (const q of [-1, 1]) { put('stack', s + r(), out(s, q, 2.2 + r() * 1.4), { v: 0, sc: .9 + r() * .7, sy: .8 + r() * .7 }); if (r() < .5) put('stack', s + r() * 2, out(s, q, 6 + r() * 4), { v: 0, sc: 1.8 + r(), sy: 1.1 }); }
  put('hornRock', 134, -halfW(134) - 5.2, { yaw: .95, sc: 1.2 }); put('hornRock', 118, halfW(118) + 8, { yaw: -1.3, sc: .7 });
  for (const [s, q] of [[111, 1], [121, -1], [127, 1], [142, -1], [144, 1]]) put('broken', s, out(s, q, .7), { yaw: r() * .6 + Math.PI / 2 });
  // ---- 4: Cinder's clearing, burnt
  for (let i = 0; i < 46; i++) { const s = 149 + r() * 46, q = r() < .5 ? -1 : 1; put('charTree', s, out(s, q, 1.3 + r() ** 1.5 * 13), { v: i % 3, sc: .7 + r() * .7, tilt: .2 }); }
  put('charTree', 176, -halfW(176) - 5, { v: 1, sc: 2.6, yaw: 1 }); put('charTree', 180, halfW(180) + 4, { v: 2, sc: 1.9 });
  for (let i = 0; i < 34; i++) { const s = 150 + r() * 44, q = r() < .5 ? -1 : 1, u = out(s, q, -.3 + r() * 2.5); put('ember', s, u, { sc: .8 + r() * .7, shadow: false }); if (i % 4 === 0) smoke.push(at(s, u)); }
  for (let i = 0; i < 14; i++) { const s = 150 + r() * 44, q = r() < .5 ? -1 : 1; put('stump', s, out(s, q, 1 + r() * 4), { sc: .8 + r() * .5 }); }
  // ---- 5: the dunes, where something enormous lies
  put('skullBig', 232, -halfW(232) - 3.6, { yaw: .9, sc: 1.55, y: -.5 }); { const m = world.place('ribs', 244, -halfW(244) - 4.2, { yaw: .25, sc: 1.9 }); m.position.y -= 1.2; }
  for (const [s, q, d, sc] of [[212, 1, 3, 1], [252, 1, 4.5, 1.35], [276, -1, 3, .9]]) put('obelisk', s, out(s, q, d), { sc, tilt: .35, y: -.9 });
  for (const [s, q] of [[206, -1], [222, 1], [262, -1], [282, 1]]) put('wheel', s, out(s, q, 1.1), { sc: 1.1 });
  for (let i = 0; i < 16; i++) { const s = 198 + r() * 88, q = r() < .5 ? -1 : 1; put('tumble', s, out(s, q, -.5 + r() * 3), { y: .35, sc: .8 + r() * .6 }); }
  // ---- 6: red canyon
  for (let s = 290; s < 352; s += 3.1) for (const q of [-1, 1]) { put('stack', s + r(), out(s, q, 3 + r() * 1.6), { v: 1, sc: 1.2 + r() * .8, sy: .9 + r() * .8 }); if (r() < .6) put('stack', s + r() * 3, out(s, q, 8 + r() * 6), { v: 1, sc: 2.6 + r() * 1.6, sy: 1.2 }); }
  put('arch', 322, -halfW(322) - 7.2, { yaw: 1.25, sc: 1.15 }); put('arch', 345, halfW(345) + 8, { yaw: -1.1, sc: .9 });
  for (const [s, q, d] of [[297, 1, 1.4], [311, -1, 1.2], [329, 1, 1.3], [341, -1, 1.6]]) put('hoodoo', s, out(s, q, d), { sc: 1 + r() * .35 });
  // ---- 7: brute pass
  for (let s = 351; s < 418; s += 3.4) for (const q of [-1, 1]) { if (Math.abs(s - 408) < 12) continue; put('stack', s + r(), out(s, q, 3 + r() * 1.5), { v: 2, sc: 1.3 + r() * .9, sy: 1 + r() * .9 }); }
  put('statue', 377, -halfW(377) - 4.6, { yaw: 1.2, sc: 1.05 }); put('statue', 362, halfW(362) + 6, { yaw: -1.45, sc: .75 });
  for (let s = 354; s < 398; s += 7.5) for (const q of [-1, 1]) put('totem', s + q, out(s, q, .7), { yaw: facing(q) + (r() - .5) * .5, sc: .9 + r() * .3 });
  { const cx = 6.2, cs = 408; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * .2, R = 4.5 + r() * .7; if (Math.cos(a) < -.55) continue; put('reeds', cs + Math.sin(a) * R, cx + Math.cos(a) * R, { sc: .8 + r() * .5, shadow: false }); }
    for (let i = 0; i < 9; i++) { const a = r() * TAU, R = 1 + r() * 2.8; put('lily', cs + Math.sin(a) * R, cx + Math.cos(a) * R, { sc: .7 + r() * .5, y: .15, shadow: false }); } }
  // ---- 8: the pillar gate
  for (const s of [424, 460]) for (const q of [-1, 1]) put('pylon', s, out(s, q, 1.9), { yaw: 0, sc: s === 460 ? 1.2 : 1 });
  for (let s = 430; s < 456; s += 4.6) for (const q of [-1, 1]) { const u = out(s, q, 1.7 + r() * .7); if (r() < .65) put('column', s, u, { sc: .95 + r() * .3 }); else put('drum', s, u, { sc: .9 + r() * .3 }); }
  for (let i = 0; i < 24; i++) { const s = 420 + r() * 45, q = r() < .5 ? -1 : 1; put('drum', s, out(s, q, 5 + r() * 9), { sc: .7 + r() }); }
  // ---- 9: the last stand, the Hunter's camp under the mountain
  for (const [s, q, d, sc] of [[470, 1, 4, 1], [478, -1, 5.5, 1.15], [520, 1, 5, 1.2], [526, -1, 6, 1]]) put('tent', s, out(s, q, d), { sc, yaw: facing(q) });
  for (const [s, q, d] of [[474, -1, 2], [484, 1, 3.4], [512, -1, 3], [508, 1, 3.6]]) put('netrack', s, out(s, q, d), { yaw: facing(q) });
  for (let s = 468; s < 482; s += 3) for (const q of [-1, 1]) put('totem', s + q * .7, out(s, q, .7), { yaw: facing(q), sc: .85 });
  put('volcano', 590, -52, { sc: 1, yaw: 0, shadow: false, y: -2 });
  // ---- far hills to close each view
  for (const [a, b, v] of [[-50, 60, 0], [60, 148, 1], [150, 196, 2]]) for (let s = a; s < b; s += 17) for (const q of [-1, 1]) put('peak', s + r() * 8, q * (62 + r() * 26), { v, sc: 15 + r() * 12, sy: .7 + r() * .6, y: -1, shadow: false });
  // bake the groups
  for (const { c, n, v, shadow, m } of sets.values()) { const im = new THREE.InstancedMesh(shape(n, v), mat, m.length); m.forEach((q, i) => im.setMatrixAt(i, q)); im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere(); c.g.add(im); }
  // braziers with living flames
  for (const [s, u] of [[424, -1], [424, 1], [460, -1], [460, 1], [478, -1], [478, 1], [516, -1], [516, 1]]) { const m = world.place('torch', s, u * (halfW(s) + .2), { sc: 1.3 }); world.torches.push(m.position.clone().setY(m.position.y + 2.5)); }
  // twinkle lights
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), bulbs.length), col = new THREE.Color();
  bulbs.forEach((b, i) => { dummy.position.copy(b.p); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1.4, 1); dummy.updateMatrix(); bm.setMatrixAt(i, dummy.matrix); bm.setColorAt(i, col.set(b.c)); }); bm.computeBoundingSphere(); chunkOf(14).g.add(bm);
  // birds wheeling overhead
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.18, .9, 0, .12, 0, 0, .14, 0, 0, -.18, 0, 0, .14, -.9, 0, .12], 3)); wing.computeVertexNormals();
  for (const [s, color, n, R, h, sc] of [[30, '#ffffff', 7, 9, 9, .55], [128, '#3a2a22', 4, 11, 12, .8], [240, '#f4ead2', 5, 12, 11, .6], [322, '#241612', 6, 10, 12, 1.0], [390, '#241612', 4, 9, 11, .9], [500, '#140a10', 9, 16, 12, .7]]) {
    const im = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), n); im.frustumCulled = false; chunkOf(s).g.add(im); flocks.push({ im, s, n, R, h, sc, c: at(s, 0), chunk: chunkOf(s) }); }
  world.life = { bulbs, bm, smoke, flocks, t: 0, n: 0 };
}

/* ---------- small life, every frame ---------- */
const d = new THREE.Object3D(), c0 = new THREE.Color();
export function alive(world, g, dt) {
  const L = world.life; if (!L) return; L.t += dt; L.n++; const T = L.t, f = g.focus, s = -f.z, ch = chapterAt(s), fx = g.fx, calm = world.calm;
  if (s < 60 && L.n % 6 === 0) { L.bulbs.forEach((b, i) => L.bm.setColorAt(i, c0.set(b.c).multiplyScalar(calm ? 1.5 : 1.1 + .7 * Math.max(0, Math.sin(T * 1.7 + b.k * 1.9))))); L.bm.instanceColor.needsUpdate = true; }
  if (world.swing) world.swing.rotation.x = Math.sin(T * 1.25) * .16;
  for (const k of L.flocks) { if (!k.chunk.g.visible) continue; for (let i = 0; i < k.n; i++) { const a = T * (.22 + .02 * (i % 3)) + i / k.n * TAU * .55 + k.s, R = k.R + (i % 3) * 1.4; d.position.set(k.c.x + Math.cos(a) * R, k.c.y + k.h + Math.sin(T * .7 + i) * .7 + (i % 2) * .6, k.c.z + Math.sin(a) * R * .7); d.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a) * .7), 0); const flap = Math.sin(T * 7 + i * 2.1); d.rotation.z = flap * .08; d.scale.set(k.sc * (1 - .42 * Math.abs(flap)), k.sc, k.sc); d.updateMatrix(); k.im.setMatrixAt(i, d.matrix); } k.im.instanceMatrix.needsUpdate = true; }
  for (const p of L.smoke) if (Math.abs(p.z - f.z) < 26 && Math.random() < dt * (p.y > 4 ? 3.2 : 1.3)) fx.p(0, p.x + rand(-.15, .15), p.y + .2, p.z + rand(-.15, .15), { vx: rand(.15, .5), vy: rand(.6, 1.2), vz: rand(-.15, .15), life: rand(2.2, 3.6), s0: .25, s1: rand(.9, 1.5), c: p.y > 4 ? '#e8e4dc' : '#6a5a56', a: .34 });
  const rx = () => f.x + rand(-13, 13), rz = () => f.z + rand(-13, 8), want = n => Math.random() < dt * n;
  if (ch === 1 && want(13)) { const x = rx(), z = rz(); fx.p(1, x, world.heightAt(x, z) + rand(.1, 1.6), z, { vx: rand(-.2, .2), vy: rand(.25, .7), vz: rand(-.2, .2), life: rand(2, 3.5), s0: .09, s1: .02, c: pick(['#5ef2ff', '#ff7ae0', '#c2ff70']), add: 1 }); }
  if ((ch === 3 && want(16)) || (ch === 8 && want(6))) { const x = rx(), z = rz(); fx.p(1, x, world.heightAt(x, z) + rand(0, 1.5), z, { vx: rand(.2, 1), vy: rand(.5, 1.8), vz: rand(-.4, .4), life: rand(1.5, 2.8), s0: .07, s1: .015, c: pick(['#ff8a24', '#ffb04a', '#ff5418']), add: 1 }); }
  if ((ch === 2 || ch === 4 || ch === 5) && want(5)) { const x = f.x - 13 + rand(0, 10), z = rz(); fx.p(0, x, world.heightAt(x, z) + .2, z, { vx: rand(3, 5.5), vy: rand(0, .25), vz: rand(-.3, .3), life: rand(1.6, 2.6), s0: .3, s1: rand(.8, 1.3), c: ch === 5 ? '#e0a070' : '#ecd2a0', a: .22 }); }
  if (ch === 0 && world.creek && Math.abs(s - 24) < 20 && want(8)) { const x = f.x + rand(-12, 12), z = -24 + rand(-1.3, 1.3); fx.p(1, x, world.heightAt(x, z) + .25, z, { life: .5, s0: .08, s1: .01, c: '#eaffff', add: 1 }); }
}

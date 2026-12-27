// The mascots: each game's own character, cut out of its art as the arcade's cast already has it, given legs to walk the floor
// and arms to wave with. They are flat like a paper puppet and always turn to you, flipping round when they change direction.
// Produced by Jack Orville Rose Jr.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skinClone } from 'three/addons/utils/SkeletonUtils.js';

// games with no cut-out in the arcade's cast: a cut-out made for the floors, or the game it was made from
const OWN = { 'plush-hill-beta': 'art/plush-hill-beta.webp' };
const HI = ['Hi!', 'Hello!', 'Welcome!', 'Hey there!', 'Hiya!'];
const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
let last = null;
const GL = new GLTFLoader(), MODELS = new Map();
/** one of the game's own characters, baked from its code into cast3d/; shared by every copy on the floor */
function figure(file) { if (!MODELS.has(file)) MODELS.set(file, GL.loadAsync(new URL('../cast3d/' + file, import.meta.url).href).then(g => ({ scene: g.scene, clips: g.animations || [] })).catch(e => { console.warn('no figure', file, e); return null; })); return MODELS.get(file); }
// a walk clip that moves the body forward is held in place, since the floor moves the figure itself
const STILL = new WeakMap(); function inPlace(c, root = 'hips') { if (STILL.has(c)) return STILL.get(c); const k = c.clone(); for (const tr of k.tracks) if (tr.name === root + '.position') { const v = tr.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } } STILL.set(c, k); return k; }
export const forgetFigures = keep => { for (const k of [...MODELS.keys()]) if (!keep?.includes(k)) MODELS.delete(k); };

/** The game's character as a canvas cropped to it, and where its shoulders and feet are. Null if it has none. */
export async function stickerOf(g, cast, LIB) {
  if (last?.id === g.id) return last.s;
  let s = null; try { s = await find(g, cast, LIB); } catch (e) { console.warn('no mascot for', g.id, e); }
  last = { id: g.id, s }; return s;
}
async function find(g, cast, LIB) {
  if (OWN[g.id]) return cut(await load(new URL('../' + OWN[g.id], import.meta.url).href));
  if (!cast) return badge(g); const ids = [g.mascot, g.id]; let b = g.id; while (/-(4k|beta|remastered|x|2d)$/.test(b)) { b = b.replace(/-(4k|beta|remastered|x|2d)$/, ''); ids.push(b); }
  const id = ids.find(d => d && cast.at.has(d)); if (!id) return badge(g);
  if (cast.big.has(id)) try { return cut(await load(`${LIB}arcade/assets/cast/${id}.webp`)); } catch (e) { }
  const i = cast.at.get(id), n = cast.img.width / cast.cols, c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(cast.img, (i % cast.cols) * n, Math.floor(i / cast.cols) * n, n, n, 0, 0, n, n); return cut(c);
}
/** a game with no cut-out yet: a round badge cut from the middle of its box art, with a white edge like the others */
async function badge(g) {
  if (!g.cover) return null; const i = await new Promise(ok => { const m = new Image(); m.crossOrigin = 'anonymous'; m.onload = () => ok(m); m.onerror = () => ok(null); m.src = g.cover; }); if (!i) return null;
  const n = 300, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), s = Math.min(i.width, i.height) * .8;
  x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 2, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill(); x.save(); x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 14, 0, Math.PI * 2); x.clip(); x.drawImage(i, (i.width - s) / 2, (i.height - s) * .38, s, s, 14, 14, n - 28, n - 28); x.restore();
  try { return cut(c); } catch (e) { return null; }
}
/** crop to what is solid, and find the shoulders (the widest point in the upper half) and the feet (the bottom edge) */
function cut(src) {
  const w = src.width, h = src.height, c0 = document.createElement('canvas'); c0.width = w; c0.height = h; const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(src, 0, 0); const a = x0.getImageData(0, 0, w, h).data;
  const on = (x, y) => a[(y * w + x) * 4 + 3] > 110; let L = w, Rt = -1, T = h, B = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (x < L) L = x; if (x > Rt) Rt = x; if (y < T) T = y; if (y > B) B = y; }
  if (Rt < 0) return null; const bw = Rt - L + 1, bh = B - T + 1, span = y => { let l = -1, r = -1; for (let x = L; x <= Rt; x++) if (on(x, y)) { if (l < 0) l = x; r = x; } return [l - L, r - L]; };
  let sh = [bw * .2, bw * .8], sy = .42; { let best = -1; for (let f = .3; f <= .55; f += .025) { const s = span(Math.round(T + f * bh)); if (s[0] >= 0 && s[1] - s[0] > best) { best = s[1] - s[0]; sh = s; sy = f; } } }
  let ft = [bw * .3, bw * .7]; for (let f = .97; f > .8; f -= .02) { const s = span(Math.round(T + f * bh)); if (s[0] >= 0 && s[1] - s[0] > bw * .12) { ft = s; break; } }
  const c = document.createElement('canvas'); c.width = bw; c.height = bh; c.getContext('2d').drawImage(c0, L, T, bw, bh, 0, 0, bw, bh);
  return { canvas: c, w: bw, h: bh, shoulders: sh.map(v => v / bw), shoulderY: sy, feet: ft.map(v => v / bw) };
}

/** the outline of the solid part of a cut-out, as points in 0..1 (y up), traced round its biggest piece and simplified */
export function outline(c, n = 128) {
  const k = n / Math.max(c.width, c.height), w = Math.max(2, Math.round(c.width * k)), h = Math.max(2, Math.round(c.height * k)), t = document.createElement('canvas'); t.width = w + 2; t.height = h + 2; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 1, 1, w, h);
  const a = x.getImageData(0, 0, w + 2, h + 2).data, W = w + 2, on = (i, j) => i >= 0 && j >= 0 && i < W && j < h + 2 && a[(j * W + i) * 4 + 3] > 110;
  // the biggest piece, by flood fill, so loose specks are left out
  const lab = new Int32Array(W * (h + 2)); let best = 0, bestN = 0, id = 0; for (let j = 0; j < h + 2; j++) for (let i = 0; i < W; i++) if (on(i, j) && !lab[j * W + i]) { id++; let cnt = 0; const st = [[i, j]]; lab[j * W + i] = id; while (st.length) { const [p, q] = st.pop(); cnt++; for (const [dp, dq] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = p + dp, v = q + dq; if (on(u, v) && !lab[v * W + u]) { lab[v * W + u] = id; st.push([u, v]); } } } if (cnt > bestN) { bestN = cnt; best = id; } }
  if (!best) return null; const In = (i, j) => i >= 0 && j >= 0 && i < W && j < h + 2 && lab[j * W + i] === best;
  // walk round the edge with the square-tracing rule (Moore neighbourhood)
  let si = -1, sj = -1; for (let j = 0; j < h + 2 && si < 0; j++) for (let i = 0; i < W; i++) if (In(i, j)) { si = i; sj = j; break; }
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], pts = [[si, sj]]; let ci = si, cj = sj, dir = 7, guard = 0;
  do { let found = false; for (let r = 0; r < 8; r++) { const d = (dir + 6 + r) % 8, u = ci + D[d][0], v = cj + D[d][1]; if (In(u, v)) { ci = u; cj = v; dir = d; found = true; break; } } if (!found) break; pts.push([ci, cj]); } while ((ci !== si || cj !== sj) && ++guard < 20000);
  // simplify (Douglas-Peucker) and turn into 0..1 with y up
  const dp = (P, eps) => { if (P.length < 3) return P; let m = 0, ix = 0; const [x0, y0] = P[0], [x1, y1] = P[P.length - 1], L = Math.hypot(x1 - x0, y1 - y0) || 1; for (let i = 1; i < P.length - 1; i++) { const d = Math.abs((x1 - x0) * (y0 - P[i][1]) - (x0 - P[i][0]) * (y1 - y0)) / L; if (d > m) { m = d; ix = i; } } return m > eps ? [...dp(P.slice(0, ix + 1), eps).slice(0, -1), ...dp(P.slice(ix), eps)] : [P[0], P[P.length - 1]]; };
  const half = Math.floor(pts.length / 2), sim = [...dp(pts.slice(0, half + 1), .7).slice(0, -1), ...dp(pts.slice(half), .7).slice(0, -1)];
  return sim.length >= 3 ? sim.map(([i, j]) => [(i - 1) / w, 1 - (j - 1) / h]) : null;
}

export async function makeMascot({ g, cast, LIB, seed, size = 1.1, keep, cast3d }) {
  const own = cast3d?.[g.id] || cast3d?.[g.mascot] || cast3d?.[g.remasterOf];
  let model = null, fig = null, mixer = null; const acts = {}; if (own?.figures?.length) { fig = own.figures[seed % own.figures.length]; var src = await figure(fig.file); if (src) model = skinClone(src.scene); }
  const s = model ? null : await stickerOf(g, cast, LIB); if (!model && !s) return null;
  let rnd = seed * 9301 + 49297; const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  let Hh = size, Ww, LEG = 0, legs = [], arms = [], solid = true, rig, flip, hop, B = {};
  if (model) { // the game's own character: its bones are posed for walking and waving
    const k = size / (fig.size?.[1] || 1.2); model.scale.setScalar(k); Ww = (fig.size?.[0] || .7) * k; rig = new THREE.Group(); flip = new THREE.Group(); hop = new THREE.Group(); rig.add(flip); flip.add(hop); hop.add(model);
    model.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; } }); for (const [key, name] of Object.entries(own.rig || {})) { const b = model.getObjectByName(name); if (b) B[key] = b; }
    if (own.clips && src.clips.length) { mixer = new THREE.AnimationMixer(model); for (const [key, name] of Object.entries(own.clips)) { const c = THREE.AnimationClip.findByName(src.clips, name); if (c) { acts[key] = mixer.clipAction(inPlace(c, own.root)); acts[key].play(); acts[key].time = R() * c.duration; } } if (!acts.idle && !acts.walk) mixer = null; }
  } else {
    const asp = s.w / s.h; Ww = Hh * asp; if (Ww > 1.75) { Ww = 1.75; Hh = Ww / asp; } if (Hh < .6) { Hh = .6; Ww = Hh * asp; }
    LEG = Math.min(.42, Math.max(.26, .16 * Hh + .14));
    const tex = keep(new THREE.CanvasTexture(s.canvas)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const spine = g.spine || {}, sleeve = new THREE.Color(spine.bg || '#5a4f8a'), shoe = new THREE.Color(spine.ink || '#f6f2ea');
    if (sleeve.getHSL({}).l > .8) sleeve.multiplyScalar(.6);
    const std = o => new THREE.MeshStandardMaterial(o), glove = std({ color: '#fbfaf6', roughness: .6 }), legM = std({ color: '#2b2530', roughness: .6 }), shoeM = std({ color: shoe, roughness: .45 }), arm = std({ color: sleeve, roughness: .6 });
    rig = new THREE.Group(); flip = new THREE.Group(); hop = new THREE.Group(); rig.add(flip); flip.add(hop); hop.position.y = LEG;
    const face = std({ map: tex, roughness: .45, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .16 });
    let body; const line = s.line ||= outline(s.canvas);
    if (line) { // a solid figure, about as thick as a toy, with rounded edges; the art is printed on the front and the back
      const T = Math.min(.22, Math.max(.09, Ww * .14)), sh = new THREE.Shape(line.map(([u, v]) => new THREE.Vector2((u - .5) * Ww, v * Hh))), g = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: true, bevelThickness: T * .3, bevelSize: Math.min(Ww, Hh) * .025, bevelSegments: 3, curveSegments: 4 });
      g.translate(0, 0, -T / 2); const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / Ww + .5, P.getY(i) / Hh); U.needsUpdate = true; g.computeVertexNormals();
      body = new THREE.Mesh(g, face); body.castShadow = true;
    } else body = new THREE.Mesh(new THREE.PlaneGeometry(Ww, Hh).translate(0, Hh / 2, 0), std({ map: tex, alphaTest: .5, side: THREE.DoubleSide, roughness: .6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .2 }));
    hop.add(body); solid = !!line;
    // legs from the bottom edge, arms from the shoulders, both a little behind the cut-out so they come out from behind it
    const fx = s.feet.map(f => (f - .5) * Ww), mid = (fx[0] + fx[1]) / 2, half = Math.max(.075, Math.min(Ww * .3, (fx[1] - fx[0]) * .32));
    legs = [mid - half, mid + half].map(x => { const l = new THREE.Group(); l.position.set(x, LEG + .05, 0); flip.add(l); const m = new THREE.Mesh(new THREE.CylinderGeometry(.042, .038, LEG + .05).translate(0, -(LEG + .05) / 2, 0), legM); const f = new THREE.Mesh(new THREE.SphereGeometry(.08, 18, 12), shoeM); f.scale.set(1.45, .7, 1.05); f.position.set(0, -(LEG + .05) + .03, .045); l.add(m, f); return l; });
    const shY = LEG + (1 - s.shoulderY) * Hh; arms = s.shoulders.map((f, k) => { const a = new THREE.Group(), x = (f - .5) * Ww; a.position.set(x + (k ? -.05 : .05), shY, 0); flip.add(a); const len = Math.min(.42, .2 + Hh * .16); const m = new THREE.Mesh(new THREE.CylinderGeometry(.034, .03, len).translate(0, -len / 2, 0), arm); const hnd = new THREE.Mesh(new THREE.SphereGeometry(.07, 18, 12), glove); hnd.scale.set(1, .9, .8); hnd.position.y = -len - .04; const cuff = new THREE.Mesh(new THREE.TorusGeometry(.045, .016, 8, 18), glove); cuff.rotation.x = Math.PI / 2; cuff.position.y = -len + .01; a.add(m, hnd, cuff); return a; });
  }
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .006; blob.scale.set(Math.max(.4, Ww * .55), Math.max(.3, Ww * .3), 1); rig.add(blob);
  // a speech bubble for hello
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 200; const bt = keep(new THREE.CanvasTexture(bc)); bt.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, opacity: 0, depthWrite: false })); bubble.scale.set(1.05, .41, 1); bubble.position.y = LEG + Hh + .34; rig.add(bubble);
  const words = w => { const x = bc.getContext('2d'); x.clearRect(0, 0, 512, 200); x.fillStyle = '#fbfaf6'; x.strokeStyle = '#17161a'; x.lineWidth = 8; x.beginPath(); x.roundRect(14, 14, 484, 136, 60); x.moveTo(230, 150); x.lineTo(256, 190); x.lineTo(286, 150); x.fill(); x.stroke(); x.fillStyle = '#fbfaf6'; x.fillRect(236, 142, 44, 12); x.fillStyle = '#17161a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 78; do { x.font = `800 ${px}px Archivo, system-ui, sans-serif`; px -= 4; } while (x.measureText(w).width > 430); x.fillText(w, 256, 84); bt.needsUpdate = true; };
  for (const o of [...legs, ...arms]) o.traverse(q => { if (q.isMesh) q.castShadow = solid; }); if (!solid && !model) hop.children[0].castShadow = false;

  const name = `The ${g.title} mascot`, me_ = { x: 0, z: 0, tx: 0, tz: 0, state: 'idle', t: .5 + R() * 2, cool: R() * 3, ph: R() * 6, walkK: 0, waveK: 0, speed: .62 + R() * .3, face: 1, faceK: 1, said: 0 };
  const ex = { kind: 'Mascot', title: name, line: `Out walking the ${g.title} floor and waving at visitors. Click one to say hello.`, x: 0, z: 0, stand: [0, 0], r: 1.9, pri: -.2 };
  const M = { rig, ex, hello, frame, place }; ex.mascot = M; rig.userData.ex = ex;
  function free(x, z, H, pad = .55) { if (x < H.box[0] + .7 || x > H.box[1] - .7 || z < H.box[2] + .7 || z > H.box[3] - 1) return false; for (const b of H.solids) if (x > b[0] - pad && x < b[1] + pad && z > b[2] - pad && z < b[3] + pad) return false; return true; }
  function clear(x0, z0, x1, z1, H) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .3); for (let i = 1; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, H, .45)) return false; return true; }
  function target(H) { for (let i = 0; i < 30; i++) { const x = H.box[0] + 1 + R() * (H.box[1] - H.box[0] - 2), z = H.box[2] + 1 + R() * (H.box[3] - H.box[2] - 2.6); if (Math.hypot(x - me_.x, z - me_.z) > 2.2 && free(x, z, H) && clear(me_.x, me_.z, x, z, H)) { me_.tx = x; me_.tz = z; return true; } } return false; }
  function place(H, i) { const S = [[-3.6, 5.6], [4.2, -1.2], [-9.6, -6.6], [9.8, 6.2]]; let [x, z] = S[i % S.length]; for (let k = 0; !free(x, z, H) && k < 40; k++) { x = -10 + R() * 20; z = -7 + R() * 14; } me_.x = x; me_.z = z; rig.position.set(x, 0, z); }
  function hello(force) { if (me_.state === 'wave' || (!force && me_.cool > 0)) return; me_.state = 'wave'; me_.t = 2.8; me_.cool = 8 + R() * 6; words(force && me_.said ? HI[(me_.said++) % HI.length] : me_.said++ ? HI[Math.floor(R() * HI.length)] : `Welcome to ${g.title.length > 18 ? 'my floor' : g.title}!`); M.chirp = true; }
  function pose(w, ph, t, dt) {
    if (mixer) { // the game's own idle and walk, blended, with the wave on top
      if (acts.idle) acts.idle.setEffectiveWeight(acts.walk ? 1 - w : 1); if (acts.walk) { acts.walk.setEffectiveWeight(acts.idle ? w : 1); acts.walk.timeScale = me_.speed / (own.pace || .8); } mixer.update(dt || 0);
      const WV = own.wave || {}, wk = me_.waveK; if (wk > .001) for (const [key, v] of Object.entries(WV)) { const b = B[key]; if (!b) continue; const wig = key === 'armR' ? Math.sin(t * 10) * .35 : key === 'foreR' ? Math.sin(t * 10 + 1) * .3 : 0; b.rotation.set(b.rotation.x + v[0] * wk, b.rotation.y + v[1] * wk, b.rotation.z + (v[2] + wig) * wk); } return; } // rest pose, plus a stride, plus a wave of the right arm, all as the game's own rig takes them
    const R0 = own.rest || {}, WV = own.wave || {}, SW = own.swing || { leg: [1, 0, 0, .7], arm: [1, 0, 0, .6] }, wk = me_.waveK, e = [0, 0, 0];
    for (const [key, b] of Object.entries(B)) { const r = R0[key] || [0, 0, 0]; e[0] = r[0]; e[1] = r[1]; e[2] = r[2]; const sd = /L$/.test(key) ? 1 : -1, sw = /^leg/.test(key) ? SW.leg : /^arm/.test(key) ? SW.arm : null;
      if (sw) { const a = Math.sin(ph) * sw[3] * w * sd * (/^arm/.test(key) ? -1 : 1); e[0] += sw[0] * a; e[1] += sw[1] * a; e[2] += sw[2] * a; }
      if (WV[key]) { const v = WV[key], wig = key === 'armR' ? Math.sin(t * 10) * .35 : key === 'foreR' ? Math.sin(t * 10 + 1) * .3 : 0; for (let i = 0; i < 3; i++) e[i] += (v[i] + (i === 2 ? wig : 0) - e[i]) * wk; }
      b.rotation.set(e[0], e[1], e[2]); }
  }
  function frame(dt, t, you, H, cam, chirp) {
    const dx = you.x - me_.x, dz = you.z - me_.z, dYou = Math.hypot(dx, dz); me_.cool -= dt;
    if (M.chirp) { M.chirp = false; chirp?.(.85 + Hh * .2); }
    // they wave when you come near and they can see you
    if (me_.state !== 'wave' && dYou < 4.4 && me_.cool <= 0) { const fwd = [-Math.sin(you.yaw), -Math.cos(you.yaw)], see = -(dx * fwd[0] + dz * fwd[1]) / (dYou || 1); if (see > .3) hello(); }
    let vx = 0, vz = 0;
    if (me_.state === 'wave') { me_.t -= dt; if (me_.t <= 0) { me_.state = 'idle'; me_.t = .6 + R(); } }
    else if (me_.state === 'idle') { me_.t -= dt; if (me_.t <= 0) me_.state = target(H) ? 'walk' : 'idle', me_.t = 1; }
    else { const ax = me_.tx - me_.x, az = me_.tz - me_.z, d = Math.hypot(ax, az); if (d < .15) { me_.state = 'idle'; me_.t = 1 + R() * 3; } else { vx = ax / d * me_.speed; vz = az / d * me_.speed;
        for (const o of H.mascots) if (o !== M) { const ox = me_.x - o.rig.position.x, oz = me_.z - o.rig.position.z, od = Math.hypot(ox, oz); if (od < 1.1 && od > .001) { vx += ox / od * .7; vz += oz / od * .7; } }
        if (dYou < 1.1) { vx -= dx / dYou * .8; vz -= dz / dYou * .8; }
        const nx = me_.x + vx * dt, nz = me_.z + vz * dt; if (free(nx, nz, H, .4)) { me_.x = nx; me_.z = nz; } else { me_.state = 'idle'; me_.t = .3; } } }
    const walking = me_.state === 'walk' ? 1 : 0, waving = me_.state === 'wave' ? 1 : 0; me_.walkK += (walking - me_.walkK) * (1 - Math.exp(-dt * 6)); me_.waveK += (waving - me_.waveK) * (1 - Math.exp(-dt * 7)); me_.ph += dt * me_.speed * 8.5 * me_.walkK;
    rig.position.set(me_.x, 0, me_.z); const toYou = Math.atan2(cam.position.x - me_.x, cam.position.z - me_.z);
    if (solid) { const sp = Math.hypot(vx, vz), want = waving || (sp < .05 && dYou < 5) ? toYou : sp > .05 ? Math.atan2(vx, vz) : me_.yaw ?? toYou; me_.yaw ??= want; const d = Math.atan2(Math.sin(want - me_.yaw), Math.cos(want - me_.yaw)); me_.yaw += d * (1 - Math.exp(-dt * 5)); rig.rotation.y = me_.yaw; } else rig.rotation.y = toYou; const ry = rig.rotation.y;
    // flip like a paper puppet when walking the other way across your view, and face you to wave
    const side = vx * Math.cos(ry) - vz * Math.sin(ry); if (waving) me_.face = 1; else if (Math.abs(side) > .12) me_.face = side > 0 ? 1 : -1; me_.faceK += (me_.face - me_.faceK) * (1 - Math.exp(-dt * 9)); flip.scale.x = solid ? 1 : Math.abs(me_.faceK) < .06 ? .06 * Math.sign(me_.faceK || 1) : me_.faceK;
    const w = me_.walkK, ph = me_.ph, hopUp = waving ? Math.max(0, Math.sin(t * 7)) * .05 : 0; hop.position.y = LEG + Math.abs(Math.sin(ph)) * .05 * w + hopUp; hop.rotation.z = Math.sin(ph) * .07 * w + Math.sin(t * 1.7 + seed) * .015;
    if (model) pose(w, ph, t, dt); else legs.forEach((l, k) => { const s2 = Math.sin(ph + k * Math.PI); if (solid) { l.rotation.x = s2 * .55 * w; l.rotation.z = 0; } else l.rotation.z = s2 * .32 * w; l.position.y = LEG + .05 + Math.max(0, s2) * .05 * w; });
    if (!model) { arms[0].rotation.z = -(.42 + (solid ? 0 : .2 * Math.sin(ph) * w)) - .05 * Math.sin(t * 1.3 + seed); if (solid) arms[0].rotation.x = -Math.sin(ph) * .5 * w; arms[1].rotation.x = solid ? Math.sin(ph) * .5 * w * (1 - me_.waveK) : 0; }
    if (!model) { const rest = .42 - (solid ? 0 : .2 * Math.sin(ph) * w), up = 2.55 + .42 * Math.sin(t * 10); arms[1].rotation.z = rest + (up - rest) * me_.waveK; }
    bubble.material.opacity = Math.min(1, me_.waveK * 1.4); bubble.visible = bubble.material.opacity > .02;
    ex.x = me_.x; ex.z = me_.z; const k = Math.max(dYou, .01); ex.stand = [me_.x + dx / k * 1.7, me_.z + dz / k * 1.7];
  }
  return M;
}

// One game's floor: a hall given over to it, with its art on the walls, its keepsakes in glass cases and a machine to play it on.
// Units are metres. You come out of the lift on the south wall, looking north at the big poster.
// Produced by Jack Orville Rose Jr.
import * as THREE from 'three';
import { stickerOf } from './mascot.js';
import { decorate, paletteOf } from './decor.js';

const W = 13, D = 9, H = 7, TAU = Math.PI * 2;
const TL = new THREE.TextureLoader(); TL.setCrossOrigin('anonymous');
const C = c => new THREE.Color(c), lum = c => { const k = C(c); return .2126 * k.r + .7152 * k.g + .0722 * k.b; };
const timeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
const strip = s => String(s ?? '').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();

export class Museum {
  constructor(o) {
    Object.assign(this, o); this.group = new THREE.Group(); this.bin = []; this.ex = []; this.pick = []; this.solids = []; this.mascots = []; this.anim = []; this.box = [-W, W, -D, D]; this.waits = [];
    const sp = this.g.spine || {}; let bg = sp.bg || '#5a4f8a', ink = sp.ink || '#f6f2ea'; if (Math.abs(lum(bg) - lum(ink)) < .25) ink = lum(bg) > .45 ? '#141218' : '#f6f2ea';
    this.bg = bg; this.ink = ink; this.fam = 'Archivo';
    const b = C(bg); this.wall = new THREE.Color('#ece6dc').lerp(b, .22); this.trim = new THREE.Color('#231d2a').lerp(b, .35); this.felt = b.clone().multiplyScalar(.75); this.fogColor = new THREE.Color('#0b0910').lerp(b, .12);
  }
  keep(o) { this.bin.push(o); return o; }
  // ---------------------------------------------------------------- textures
  pic(url, label) {
    const t = this.keep(new THREE.Texture()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.aspect = 0;
    const p = new Promise(ok => { if (!url) { this.fill(t, label); ok(t); return; } TL.load(url, x => { t.image = x.image; t.userData.aspect = x.image.width / x.image.height; t.needsUpdate = true; x.dispose(); ok(t); }, undefined, () => { this.fill(t, label); ok(t); }); });
    t.userData.ready = p; this.waits.push(p); return t;
  }
  fill(t, label) { const c = this.paint(1024, 640, (x, w, h) => { x.fillStyle = this.bg; x.fillRect(0, 0, w, h); x.fillStyle = this.ink; this.font(x, label || this.g.title, w * .84, 110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label || this.g.title, w / 2, h / 2); }, true); t.image = c; t.userData.aspect = 1.6; t.needsUpdate = true; }
  paint(w, h, draw, raw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); if (raw) return c; const t = this.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  font(x, s, maxW, px, weight = 800, fam = this.fam) { do { x.font = `${weight} ${px}px "${fam}", Archivo, system-ui, sans-serif`; px *= .94; } while (x.measureText(s).width > maxW && px > 8); return px / .94; }
  lines(x, s, maxW) { const out = []; for (const para of String(s).split('\n')) { let l = ''; for (const w of para.split(/\s+/)) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t; } out.push(l); } return out; }
  // ---------------------------------------------------------------- materials and parts
  std(o) { return new THREE.MeshStandardMaterial(o); }
  mesh(geo, mat, x = 0, y = 0, z = 0, parent = this.group) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
  boxm(w, h, d, mat, x, y, z, parent) { const m = this.mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent); m.castShadow = m.receiveShadow = !this.low; return m; }
  exhibit(obj, e) { e.x ??= obj.position.x; e.z ??= obj.position.z; obj.userData.ex = e; this.ex.push(e); this.pick.push(obj); return e; }
  pickables() { return [...this.pick, ...this.mascots.map(m => m.rig)]; }
  /** a picture in a frame, sized to the picture once it arrives. The frame faces +z of its group. */
  framed(tex, maxW, maxH, o = {}) {
    const g = new THREE.Group(), lip = o.lip ?? .07, mat = this.std({ map: tex, roughness: .55 }), pic = this.mesh(new THREE.PlaneGeometry(1, 1), mat, 0, 0, .035, g);
    const fr = this.std({ color: o.color || '#1a1620', roughness: .35, metalness: o.metal ?? .2 }), brass = this.std({ color: '#d6ae5c', roughness: .3, metalness: 1 });
    const back = this.boxm(1, 1, .05, fr, 0, 0, 0, g), inner = this.boxm(1, 1, .02, brass, 0, 0, .022, g);
    const size = a => { a = a || 1.6; let w = maxW, h = w / a; if (h > maxH) { h = maxH; w = h * a; } pic.scale.set(w, h, 1); back.scale.set(w + lip * 2, h + lip * 2, 1); inner.scale.set(w + .03, h + .03, 1); g.userData.w = w + lip * 2; g.userData.h = h + lip * 2; o.onSize?.(w, h); };
    size(tex.userData.aspect || o.aspect); tex.userData.ready?.then(() => size(tex.userData.aspect)); if (o.glow) { mat.emissive = C('#ffffff'); mat.emissiveMap = tex; mat.emissiveIntensity = o.glow; } return g;
  }
  plaque(w, h, title, sub) {
    const t = this.paint(512, Math.round(512 * h / w), (x, cw, ch) => { const gr = x.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, '#f0d488'); gr.addColorStop(.5, '#c9a04e'); gr.addColorStop(1, '#e8c46a'); x.fillStyle = gr; x.fillRect(0, 0, cw, ch); x.strokeStyle = '#7a5a20'; x.lineWidth = 4; x.strokeRect(8, 8, cw - 16, ch - 16); x.fillStyle = '#3a2808'; x.textAlign = 'center'; x.textBaseline = 'middle'; const p = this.font(x, title, cw * .86, ch * (sub ? .34 : .44), 800, 'Archivo'); x.fillText(title, cw / 2, sub ? ch * .38 : ch / 2); if (sub) { this.font(x, sub, cw * .86, Math.min(p * .7, ch * .22), 600, 'Archivo'); x.fillText(sub, cw / 2, ch * .72); } });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .012), [0, 0, 0, 0, 1, 0].map(i => i ? this.std({ map: t, roughness: .35, metalness: .85 }) : this.std({ color: '#b89040', roughness: .35, metalness: 1 }))); return m;
  }
  /** a board of text in the game's colours, for the walls */
  board(w, h, head, body, o = {}) {
    const px = 1024, ph = Math.round(px * h / w);
    return this.paint(px, ph, (x, cw, ch) => {
      x.fillStyle = this.bg; x.fillRect(0, 0, cw, ch); x.strokeStyle = this.ink; x.globalAlpha = .9; x.lineWidth = 10; x.strokeRect(26, 26, cw - 52, ch - 52); x.lineWidth = 3; x.strokeRect(46, 46, cw - 92, ch - 92); x.globalAlpha = 1; x.fillStyle = this.ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      const hp = this.font(x, head, cw * .78, 92); x.fillText(head, cw / 2, 96 + hp * .8); let y = 140 + hp; x.fillRect(cw * .3, y - 26, cw * .4, 5);
      if (o.rows) { const rows = o.rows.slice(0, o.max || 12), rh = Math.min(84, (ch - y - 90) / rows.length); x.textBaseline = 'middle'; rows.forEach((r, i) => { const ry = y + 20 + rh * (i + .5); x.textAlign = 'left'; this.font(x, r[0], cw * .42, rh * .44, 700, 'Archivo'); x.fillText(r[0], 96, ry); x.textAlign = 'right'; this.font(x, r[1] || '', cw * .40, rh * .44, 800, 'Archivo'); x.fillText(r[1] || '', cw - 96, ry); x.globalAlpha = .25; x.fillRect(96, ry + rh / 2 - 2, cw - 192, 2); x.globalAlpha = 1; }); return; }
      if (o.list) { const l = o.list.slice(0, o.max || 9), rh = Math.min(96, (ch - y - 80) / l.length); x.textBaseline = 'middle'; l.forEach((s, i) => { const ry = y + 24 + rh * (i + .5); x.textAlign = 'left'; x.beginPath(); x.arc(110, ry, 11, 0, TAU); x.fill(); this.font(x, s, cw - 260, rh * .46, 700, 'Archivo'); x.fillText(s, 140, ry); }); return; }
      const fs = o.size || 40; x.font = `500 ${fs}px Archivo, system-ui, sans-serif`; x.textAlign = 'left'; let ls = this.lines(x, body, cw - 200); const room = Math.floor((ch - y - 80) / (fs * 1.4)); if (ls.length > room) { ls = ls.slice(0, room); ls[room - 1] = ls[room - 1].replace(/\s*\S*$/, ' …'); } ls.forEach((l, i) => x.fillText(l, 100, y + 30 + i * fs * 1.4));
    });
  }

  // ---------------------------------------------------------------- the floor
  async build(say) {
    const g = this.g, root = this.group, LIB = this.LIB;
    if (g.spine?.font) { try { const f = new FontFace('Floor' + this.n, `url("${g.spine.font}")`); await timeout(f.load(), 3000); if (f.status === 'loaded') { document.fonts.add(f); this.fontFace = f; this.fam = 'Floor' + this.n; } } catch (e) { } }
    say?.('Hanging the posters');
    const wood = this.keep(TL.load(LIB + 'arcade/assets/wood_c.webp')), plaster = this.keep(TL.load(LIB + 'arcade/assets/plaster_c.webp'));
    for (const t of [wood, plaster]) { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
    wood.repeat.set(2 * W / 2.4, 2 * D / 2.4); plaster.repeat.set(2 * W / 3.4, H / 3.4);
    // the room
    const fl = this.mesh(new THREE.PlaneGeometry(2 * W, 2 * D), this.std({ map: wood, color: '#c9b8a6', roughness: .42, metalness: 0 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    const wm = this.std({ map: plaster, color: this.wall, roughness: .92 }), dark = this.std({ color: this.trim, roughness: .5 });
    for (const [x, z, ry, len] of [[0, -D, 0, 2 * W], [0, D, Math.PI, 2 * W], [-W, 0, Math.PI / 2, 2 * D], [W, 0, -Math.PI / 2, 2 * D]]) {
      const m = this.mesh(new THREE.PlaneGeometry(len, H), wm, x, H / 2, z); m.rotation.y = ry; m.receiveShadow = true;
      const n = [Math.sin(ry), Math.cos(ry)], wain = this.boxm(len, 1.05, .06, dark, x + n[0] * .03, .525, z + n[1] * .03); wain.rotation.y = ry;
      const cap = this.boxm(len, .05, .1, this.std({ color: '#d6ae5c', roughness: .3, metalness: 1 }), x + n[0] * .05, 1.07, z + n[1] * .05); cap.rotation.y = ry;
      const cove = this.mesh(new THREE.BoxGeometry(len, .06, .06), new THREE.MeshBasicMaterial({ color: C(this.bg).multiplyScalar(2.6) }), x + n[0] * .1, H - .25, z + n[1] * .1); cove.rotation.y = ry;
    }
    const ceil = this.mesh(new THREE.PlaneGeometry(2 * W, 2 * D), this.std({ color: '#17141c', roughness: .9 }), 0, H, 0); ceil.rotation.x = Math.PI / 2;
    { const pan = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2, .55), new THREE.MeshBasicMaterial({ color: C('#fff1dc').multiplyScalar(1.6) }), 15), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); let i = 0; for (const x of [-8, 0, 8]) for (const z of [-6.4, -3.2, 0, 3.2, 6.4]) pan.setMatrixAt(i++, m4.compose(new THREE.Vector3(x, H - .01, z), q, new THREE.Vector3(1, 1, 1))); root.add(pan); }
    // light
    root.add(new THREE.HemisphereLight('#fff4e8', this.trim, .9));
    const sun = new THREE.DirectionalLight('#fff2e0', 1.5); sun.position.set(5, 14, 7); sun.target.position.set(0, 0, 0); root.add(sun, sun.target);
    if (!this.low) { sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; }
    const spot = (x, y, z, tx, ty, tz, i, a) => { const s = new THREE.SpotLight('#fff0dc', i, 22, a, .65, 1.4); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); root.add(s, s.target); return s; };
    spot(0, H - .3, -3.2, 0, 4, -D, 70, .62); spot(0, H - .3, .4, 0, 1.2, .4, 45, .34); spot(-W + 4, H - .3, 0, -W, 2.4, 0, 30, .9); spot(W - 4, H - .3, 0, W, 2.4, 0, 30, .9);
    this.environment();

    // ---------------------------------------------------------------- north wall: the big poster and the title
    const hero = this.pic(g.hero || g.cover, g.title), hf = this.framed(hero, 9.2, 4.0, { lip: .14 }); hf.position.set(0, 3.95, -D + .04); root.add(hf);
    const band = this.paint(2048, 168, (x, w, h) => { x.fillStyle = this.bg; x.fillRect(0, 0, w, h); x.fillStyle = this.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; this.font(x, g.title, w * .9, 120); x.fillText(g.title, w / 2, h * .54); });
    const bm = this.mesh(new THREE.PlaneGeometry(10.6, .87), this.std({ map: band, roughness: .5, emissive: '#ffffff', emissiveMap: band, emissiveIntensity: .35 }), 0, 6.42, -D + .05);
    this.exhibit(hf, { kind: 'Poster', title: g.title, line: g.tagline, x: 0, z: -5.6, stand: [0, -3.4], pitch: .16, r: 3.4 }); this.pick.push(bm); bm.userData.ex = hf.userData.ex;

    // the machine you can play it on, in front of the poster
    this.cabinet(0, -7.72);

    // ---------------------------------------------------------------- side walls: screenshots, and the game's words where it has no more
    say?.('Framing the screenshots');
    const shots = (g.shots || []).slice(0, 8), words = [...new Set([...(g.tags || []), ...(g.genres || []), ...(g.features || [])])];
    const slots = []; for (const s of [-1, 1]) for (const z of [-6.3, -2.1, 2.1, 6.3]) slots.push([s, s < 0 ? z : -z]);
    slots.forEach(([s, z], i) => {
      const x = s * (W - .04), ry = -s * Math.PI / 2, gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = ry; root.add(gr);
      const sh = shots[i]; let f, e;
      if (sh) { f = this.framed(this.pic(sh[0], sh[1]), 3.4, 2.15); f.position.y = 2.6; const cap = strip(sh[1]) || `Picture ${i + 1}`, p = this.plaque(1.25, .3, cap, g.title); p.position.set(0, 1.25, .04); gr.add(p); e = { kind: 'Screenshot', title: cap, line: `A picture from ${g.title}.` }; }
      else { const wd = words[i - shots.length] || g.title, t = this.paint(820, 1100, (x, w, h) => { x.fillStyle = this.bg; x.fillRect(0, 0, w, h); x.fillStyle = this.ink; x.globalAlpha = .12; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(w * .5, h * .42, 60 + k * 52, 0, TAU); x.lineWidth = 14; x.strokeStyle = this.ink; x.stroke(); } x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = (this.font(x, wd, w * .8, 150), this.lines(x, wd, w * .8)).slice(0, 4); ls.forEach((l, k) => x.fillText(l, w / 2, h * .42 + (k - (ls.length - 1) / 2) * 150)); this.font(x, g.title, w * .8, 56); x.fillText(g.title, w / 2, h * .86); }); t.userData.aspect = 820 / 1100; f = this.framed(t, 2, 2.7); f.position.y = 2.55; e = { kind: 'Poster', title: wd, line: `One of the things ${g.title} is about.` }; }
      gr.add(f); f.updateMatrixWorld(); const nx = -s; this.exhibit(f, { ...e, x: x + nx * 1.1, z, stand: [x + nx * 3.1, z], r: 2.7, pitch: .02 });
    });
    // benches down the middle of each side
    for (const s of [-1, 1]) { const b = new THREE.Group(), seat = this.std({ color: '#6b4a2e', roughness: .55 }), leg = this.std({ color: '#1b1820', roughness: .4, metalness: .6 }); this.boxm(.5, .08, 2, seat, 0, .46, 0, b); for (const z of [-.85, .85]) this.boxm(.42, .44, .06, leg, 0, .22, z, b); b.position.set(s * 9.2, 0, 0); root.add(b); this.solids.push([s * 9.2 - .3, s * 9.2 + .3, -1.05, 1.05]); }

    // ---------------------------------------------------------------- south wall: the lift, the box art, how to play, the story, the back of the box
    say?.('Polishing the lift');
    this.lift();
    const south = (x, tex, mw, mh, e, y = 2.7) => { const f = this.framed(tex, mw, mh); f.position.set(x, y, D - .04); f.rotation.y = Math.PI; root.add(f); this.exhibit(f, { ...e, x, z: D - 1.2, stand: [x, D - 3.2], r: 2.6, pitch: .02 }); return f; };
    south(-5.4, this.pic(g.cover, g.title), 2.3, 3.45, { kind: 'Box art', title: g.title, line: `The front of the box. ${g.tagline || ''}` });
    const how = (g.controls || []).filter(c => c[2] || c[1]).map(c => [strip(c[0]), strip(c[2] || c[1])]);
    if (how.length) { const t = this.board(2.6, 3.2, 'How to play', '', { rows: how, max: 11 }); t.userData.aspect = 2.6 / 3.2; south(5.4, t, 2.6, 3.2, { kind: 'How to play', title: 'The controls', line: how.slice(0, 4).map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' }); }
    else { const t = this.board(2.6, 3.2, 'Play it with', '', { list: g.input || ['Keyboard and mouse'] }); t.userData.aspect = 2.6 / 3.2; south(5.4, t, 2.6, 3.2, { kind: 'How to play', title: 'Play it with', line: (g.input || []).join(', ') }); }
    const about = [].concat(g.about || []).map(strip).join('\n\n') || g.tagline || '';
    { const t = this.board(2.5, 3.2, 'The story', about, { size: 38 }); t.userData.aspect = 2.5 / 3.2; south(-10.2, t, 2.5, 3.2, { kind: 'The story', title: g.title, line: [].concat(g.about || [])[0] || g.tagline }); }
    const feats = (g.features || []).map(strip); { const l = feats.length ? feats : (g.keywords || []).slice(0, 8); const t = this.board(2.5, 3.2, feats.length ? 'On the box' : 'Look out for', '', { list: l, max: 8 }); t.userData.aspect = 2.5 / 3.2; south(10.2, t, 2.5, 3.2, { kind: 'The back of the box', title: feats.length ? 'What is inside' : 'Look out for', line: l.slice(0, 6).join(', ') + '.' }); }

    // ---------------------------------------------------------------- the middle: the boxed game under glass, roped off on a rug
    say?.('Unpacking the keepsakes');
    this.rug(); this.centrepiece();
    // ---------------------------------------------------------------- four glass cases of keepsakes
    const sticker = await timeout(stickerOf(g, this.cast, LIB), 4000);
    this.vitrine(-6.9, -3.3, 1, 'trophy', sticker); this.vitrine(6.9, -3.3, -1, 'book', sticker); this.vitrine(-6.9, 3.5, 1, 'figure', sticker); this.vitrine(6.9, 3.5, -1, 'pins', sticker);
    // ---------------------------------------------------------------- bunting with the game's tags
    this.bunting(-4.8, [...(g.tags || []), ...(g.genres || [])]); this.bunting(2.6, [...(g.categories || []), ...(g.keywords || []).slice(0, 8)]);
    // dress the floor in the game's own look, then take the poster's colours once it has come in
    say?.('Decorating'); decorate(this); hero.userData.ready.then(t => { if (t.image && !t.image.getContext) this.recolour?.(paletteOf(t.image)); });
    await timeout(Promise.all(this.waits), 5000);
  }

  environment() {
    const s = new THREE.Scene(), b = new THREE.Mesh(new THREE.BoxGeometry(2 * W, H, 2 * D), new THREE.MeshBasicMaterial({ color: this.wall.clone().multiplyScalar(.55), side: THREE.BackSide })); b.position.y = H / 2; s.add(b);
    const panel = (x, y, z, w, h, c, k, rx = Math.PI / 2, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
    for (const x of [-8, 0, 8]) for (const z of [-6, 0, 6]) panel(x, H - .05, z, 3, 1, '#fff1dc', 9);
    panel(0, 4, -D + .1, 9, 4, this.bg, 1.4, 0); panel(-W + .1, 3, 0, 14, 3, this.bg, .9, 0, Math.PI / 2); panel(W - .1, 3, 0, 14, 3, this.bg, .9, 0, -Math.PI / 2);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), new THREE.MeshBasicMaterial({ color: '#4a3a2c' })); fl.rotation.x = -Math.PI / 2; fl.position.y = .01; s.add(fl);
    this.envRT = this.pmrem.fromScene(s, .02, .1, 60); this.env = this.envRT.texture; s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  }

  cabinet(x, z) {
    const g = this.g, cab = new THREE.Group(); cab.position.set(x, 0, z); this.group.add(cab);
    const paint = this.std({ color: this.bg, roughness: .35, metalness: .1 }), black = this.std({ color: '#0e0d12', roughness: .4 }), chrome = this.std({ color: '#dfe4ea', roughness: .15, metalness: 1 });
    const side = this.paint(512, 1024, (c, w, h) => { c.fillStyle = this.bg; c.fillRect(0, 0, w, h); c.fillStyle = this.ink; c.globalAlpha = .9; for (let i = 0; i < 5; i++) { c.fillRect(0, h * .2 + i * 70, w, 26); } c.globalAlpha = 1; c.save(); c.translate(w * .5, h * .72); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, g.title, h * .5, 120); c.fillText(g.title, 0, 0); c.restore(); });
    const sm = this.std({ map: side, roughness: .4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(.84, 1.9, .8), [sm, sm, paint, paint, black, paint]); body.position.y = .95; body.castShadow = body.receiveShadow = !this.low; cab.add(body);
    const scr = this.pic(g.cover || g.hero, g.title), screen = this.mesh(new THREE.PlaneGeometry(.62, .5), this.std({ map: scr, emissive: '#ffffff', emissiveMap: scr, emissiveIntensity: .85, roughness: .15 }), 0, 1.42, .32, cab); screen.rotation.x = -.18;
    scr.userData.ready.then(() => { const a = scr.userData.aspect || 1.24, sc = .62 / .5; if (a < sc) { scr.repeat.set(1, a / sc); scr.offset.set(0, (1 - a / sc) / 2); } else { scr.repeat.set(sc / a, 1); scr.offset.set((1 - sc / a) / 2, 0); } });
    const glass = this.mesh(new THREE.PlaneGeometry(.66, .54), this.std({ color: '#ffffff', transparent: true, opacity: .08, roughness: .02, metalness: 0, envMapIntensity: 2 }), 0, 1.42, .34, cab); glass.rotation.x = -.18;
    const mq = this.paint(1024, 256, (c, w, h) => { c.fillStyle = this.bg; c.fillRect(0, 0, w, h); c.fillStyle = this.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, g.title, w * .9, 150); c.fillText(g.title, w / 2, h / 2); });
    this.mesh(new THREE.BoxGeometry(.84, .22, .2), [black, black, black, black, this.std({ map: mq, emissive: '#ffffff', emissiveMap: mq, emissiveIntensity: 1.1 }), black], 0, 1.86, .3, cab);
    const deck = this.boxm(.84, .1, .34, black, 0, 1.02, .52, cab); deck.rotation.x = .25;
    const ball = this.std({ color: '#e8483a', roughness: .25 }); this.mesh(new THREE.CylinderGeometry(.012, .012, .12), chrome, -.2, 1.13, .52, cab); this.mesh(new THREE.SphereGeometry(.035, 20, 14), ball, -.2, 1.2, .52, cab);
    ['#ffd84a', '#35e0d0', '#ff6fd0', '#58e06a'].forEach((c, i) => { const b = this.mesh(new THREE.CylinderGeometry(.03, .03, .03, 20), this.std({ color: c, emissive: c, emissiveIntensity: .5, roughness: .3 }), .04 + (i % 2) * .09 + (i > 1 ? .05 : 0), 1.1, .5 + (i > 1 ? .07 : 0), cab); b.rotation.x = .25; });
    const coin = this.paint(256, 256, (c, w, h) => { c.fillStyle = '#16141a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff5a3c'; c.fillRect(100, 60, 56, 70); c.fillStyle = '#ffd84a'; c.textAlign = 'center'; c.font = '800 30px Archivo, sans-serif'; c.fillText('INSERT', w / 2, 175); c.fillText('COIN', w / 2, 210); });
    this.mesh(new THREE.PlaneGeometry(.26, .26), this.std({ map: coin, emissive: '#ffffff', emissiveMap: coin, emissiveIntensity: .4 }), 0, .55, .401, cab);
    this.solids.push([x - .55, x + .55, z - .5, z + .6]);
    this.exhibit(cab, { kind: 'Arcade machine', title: 'Play ' + g.title, line: g.tagline, x, z: z + .5, stand: [x, z + 1.32], act: 'Play', do: 'play', pri: .6, r: 2.3, pitch: -.22 });
    this.anim.push(t => { screen.material.emissiveIntensity = .78 + .08 * Math.sin(t * 7.3) * Math.sin(t * 2.1); });
  }

  lift() {
    const g = new THREE.Group(); g.position.set(0, 0, D); g.rotation.y = Math.PI; this.group.add(g);
    const steel = this.std({ color: '#b9bec6', roughness: .22, metalness: 1 }), brass = this.std({ color: '#d6ae5c', roughness: .28, metalness: 1 });
    this.boxm(.22, 3.4, .16, brass, -1.31, 1.7, .08, g); this.boxm(.22, 3.4, .16, brass, 1.31, 1.7, .08, g); this.boxm(2.84, .26, .16, brass, 0, 3.47, .08, g);
    const car = this.mesh(new THREE.PlaneGeometry(2.4, 3.3), new THREE.MeshBasicMaterial({ color: C('#ffe2b0').multiplyScalar(1.3) }), 0, 1.65, -.02, g);
    this.doorL = this.boxm(1.2, 3.3, .05, steel, -.6, 1.65, .05, g); this.doorR = this.boxm(1.2, 3.3, .05, steel, .6, 1.65, .05, g); this.doorK = 1; this.doorT = 1;
    const dial = this.paint(512, 200, (c, w, h) => { c.fillStyle = '#0d0b10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb23a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 128px Archivo, sans-serif'; c.fillText(String(this.n), w / 2, h * .55); c.font = '800 60px Archivo, sans-serif'; if (this.n < this.of) c.fillText('▲', 52, h * .5); c.fillText('▼', w - 52, h * .5); });
    this.mesh(new THREE.PlaneGeometry(1.1, .43), this.std({ map: dial, emissive: '#ffffff', emissiveMap: dial, emissiveIntensity: 1.4, roughness: .3 }), 0, 3.95, .03, g);
    const nm = this.paint(1024, 120, (c, w, h) => { c.fillStyle = '#d6ae5c'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2808'; c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, `Floor ${this.n} · ${this.g.title}`, w * .9, 70, 800, 'Archivo'); c.fillText(`Floor ${this.n} · ${this.g.title}`, w / 2, h * .54); });
    this.mesh(new THREE.PlaneGeometry(2.84, .33), this.std({ map: nm, roughness: .3, metalness: .8 }), 0, 4.42, .03, g);
    const pad = this.paint(256, 420, (c, w, h) => { c.fillStyle = '#c9ccd2'; c.fillRect(0, 0, w, h); for (const [y, s, on] of [[130, '▲', this.n < this.of], [290, '▼', true]]) { c.beginPath(); c.arc(w / 2, y, 64, 0, TAU); c.fillStyle = on ? '#2a2630' : '#8a8c92'; c.fill(); c.fillStyle = on ? '#ffd84a' : '#bfc1c6'; c.font = '800 70px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, y + 4); } });
    const pm = this.mesh(new THREE.PlaneGeometry(.22, .36), this.std({ map: pad, roughness: .3, metalness: .6, emissive: '#ffffff', emissiveMap: pad, emissiveIntensity: .25 }), 1.75, 1.25, .02, g);
    const e = { kind: 'Lift', title: `Floor ${this.n} of ${this.of}`, line: this.n > 1 ? 'Ride a floor up or down with ▲ and ▼, or pick any game by name. G is the arcade hall.' : 'Ride up with ▲, or pick any game by name. ▼ goes down to the arcade hall.', x: 0, z: D - .9, stand: [0, D - 2.4], act: 'Pick a floor', do: 'lift', r: 2.4, pitch: .02 };
    this.exhibit(car, e); this.pick.push(this.doorL, this.doorR, pm); this.doorL.userData.ex = this.doorR.userData.ex = pm.userData.ex = e;
  }
  /** 1 opens, 0 closes */
  doors(k, now) { this.doorT = k; if (now) this.doorK = k; }

  rug() {
    const t = this.paint(2048, 1580, (c, w, h) => { c.fillStyle = this.bg; c.fillRect(0, 0, w, h); c.strokeStyle = this.ink; c.lineWidth = 26; c.strokeRect(60, 60, w - 120, h - 120); c.lineWidth = 8; c.strokeRect(120, 120, w - 240, h - 240); c.globalAlpha = .1; c.fillStyle = this.ink; for (let y = 160; y < h - 160; y += 64) for (let x = 160 + (y / 64 % 2) * 32; x < w - 160; x += 64) { c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); } c.globalAlpha = 1; c.fillStyle = this.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, this.g.title, w * .78, 130); c.fillText(this.g.title, w / 2, h - 230); c.font = `800 64px Archivo, sans-serif`; c.fillText(`FLOOR ${this.n}`, w / 2, 230); });
    const m = this.mesh(new THREE.PlaneGeometry(7.4, 5.7), this.std({ map: t, roughness: .95 }), 0, .006, .4); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  }

  centrepiece() {
    const g = this.g, root = this.group, c = new THREE.Group(); c.position.set(0, 0, .4); root.add(c);
    const lac = this.std({ color: '#141118', roughness: .25, metalness: .1 }), brass = this.std({ color: '#d6ae5c', roughness: .28, metalness: 1 });
    this.boxm(1.2, 1, 1.2, lac, 0, .5, 0, c); this.boxm(1.26, .05, 1.26, brass, 0, 1.02, 0, c); this.boxm(1.26, .06, 1.26, brass, 0, .03, 0, c);
    const pl = this.plaque(.7, .16, g.title, `Version ${g.version || '1.0'}`); pl.position.set(0, .7, .605); c.add(pl);
    const glass = this.mesh(new THREE.BoxGeometry(1.06, 1.24, 1.06), this.std({ color: '#ffffff', transparent: true, opacity: .1, roughness: .02, envMapIntensity: 2.2, depthWrite: false }), 0, 1.67, 0, c); glass.renderOrder = 2;
    this.mesh(new THREE.BoxGeometry(1.08, .04, 1.08), brass, 0, 2.31, 0, c);
    // the box itself: cover on the front, the title down the spine, the blurb on the back
    const cov = this.pic(g.cover, g.title), sp = this.paint(160, 1024, (x, w, h) => { x.fillStyle = this.bg; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(Math.PI / 2); x.fillStyle = this.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; this.font(x, g.title, h * .86, 92); x.fillText(g.title, 0, 6); x.restore(); });
    const back = this.paint(720, 1024, (x, w, h) => { x.fillStyle = this.bg; x.fillRect(0, 0, w, h); x.fillStyle = this.ink; x.textAlign = 'left'; this.font(x, g.title, w * .84, 64); x.fillText(g.title, 56, 110); x.font = '500 30px Archivo, sans-serif'; this.lines(x, g.tagline || '', w - 112).slice(0, 4).forEach((l, i) => x.fillText(l, 56, 170 + i * 42)); x.font = '700 30px Archivo, sans-serif'; (g.features || g.tags || []).slice(0, 8).forEach((f, i) => { x.fillText('• ' + strip(f), 56, 400 + i * 50); }); x.globalAlpha = .6; x.font = '500 22px Archivo, sans-serif'; x.fillText(`${(g.input || []).join(' · ')}`, 56, h - 60); });
    const plainM = this.std({ color: this.bg, roughness: .4 }), bx = new THREE.Mesh(new THREE.BoxGeometry(.6, .86, .12), [plainM, this.std({ map: sp, roughness: .4 }), plainM, plainM, this.std({ map: cov, roughness: .35 }), this.std({ map: back, roughness: .4 })]);
    bx.position.set(0, 1.62, 0); bx.castShadow = !this.low; c.add(bx); cov.userData.ready.then(() => { const a = cov.userData.aspect || .7; bx.scale.set(Math.min(1.3, Math.max(.7, a / .7)), 1, 1); });
    this.anim.push((t, dt) => { bx.rotation.y += dt * .35; bx.position.y = 1.62 + Math.sin(t * 1.1) * .015; });
    // velvet ropes round it
    const post = this.std({ color: '#d6ae5c', roughness: .25, metalness: 1 }), velvet = this.std({ color: '#7a0f1e', roughness: .85 }), P = [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]];
    for (const [px, pz] of P) { this.mesh(new THREE.CylinderGeometry(.035, .035, .95, 14), post, px, .475, pz, c); this.mesh(new THREE.SphereGeometry(.06, 16, 12), post, px, .98, pz, c); this.mesh(new THREE.CylinderGeometry(.16, .18, .04, 24), post, px, .02, pz, c); }
    for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[(i + 1) % 4]], cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], .92, a[1]), new THREE.Vector3((a[0] + b[0]) / 2, .62, (a[1] + b[1]) / 2), new THREE.Vector3(b[0], .92, b[1])); this.mesh(new THREE.TubeGeometry(cv, 24, .022, 8), velvet, 0, 0, 0, c); }
    this.solids.push([-2.05, 2.05, .4 - 2.05, .4 + 2.05]);
    this.exhibit(c, { kind: 'The boxed game', title: g.title, line: [g.version && `Version ${g.version}`, (g.genres || g.categories || []).slice(0, 2).join(' and '), g.added && `In the library since ${new Date(g.added + 'T12:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`].filter(Boolean).join('. ') + '.', x: 0, z: .4, stand: [0, 3.35], act: 'Play', do: 'play', r: 3.4, pitch: -.16 });
  }

  /** a glass case of keepsakes. s is the side the case faces: 1 faces +x */
  vitrine(x, z, s, what, sticker) {
    const g = this.g, v = new THREE.Group(); v.position.set(x, 0, z); v.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; this.group.add(v);
    const wood = this.std({ color: '#2a1d16', roughness: .45 }), brass = this.std({ color: '#d6ae5c', roughness: .28, metalness: 1 }), felt = this.std({ color: this.felt, roughness: 1 });
    this.boxm(1.9, .92, .95, wood, 0, .46, 0, v); this.boxm(1.94, .04, .99, brass, 0, .94, 0, v); this.mesh(new THREE.PlaneGeometry(1.84, .9), felt, 0, .962, 0, v).rotation.x = -Math.PI / 2;
    const gl = this.mesh(new THREE.BoxGeometry(1.86, .78, .91), this.std({ color: '#ffffff', transparent: true, opacity: .09, roughness: .02, envMapIntensity: 2.2, depthWrite: false }), 0, 1.35, 0, v); gl.renderOrder = 2;
    for (const [px, pz] of [[-.93, -.455], [.93, -.455], [-.93, .455], [.93, .455]]) this.mesh(new THREE.BoxGeometry(.025, .78, .025), brass, px, 1.35, pz, v);
    this.boxm(1.9, .04, .95, wood, 0, 1.76, 0, v); this.mesh(new THREE.PlaneGeometry(1.7, .05), new THREE.MeshBasicMaterial({ color: C('#fff3dc').multiplyScalar(2.2) }), 0, 1.735, 0, v).rotation.x = Math.PI / 2;
    const light = new THREE.PointLight('#fff0dc', 2.2, 2.4, 1.6); light.position.set(0, 1.62, 0); v.add(light);
    const inside = new THREE.Group(); inside.position.y = .965; v.add(inside); let e;
    if (what === 'trophy') {
      const gold = this.std({ color: '#f0c050', roughness: .18, metalness: 1 }), prof = [[0, 0], [.16, 0], [.16, .05], [.06, .08], [.045, .2], [.06, .24], [.17, .36], [.2, .52], [.21, .58], [.19, .58], [.17, .44], [.06, .3], [0, .3]].map(p => new THREE.Vector2(p[0], p[1]));
      const cup = this.mesh(new THREE.LatheGeometry(prof, 48), gold, 0, .1, 0, inside); cup.castShadow = !this.low; this.boxm(.3, .1, .3, this.std({ color: '#121014', roughness: .3 }), 0, .05, 0, inside);
      for (const sx of [-1, 1]) { const h = this.mesh(new THREE.TorusGeometry(.085, .016, 10, 24, Math.PI), gold, sx * .2, .56, 0, inside); h.rotation.z = sx * -Math.PI / 2; }
      const pl = this.plaque(.26, .07, 'Hall of fame', g.title); pl.position.set(0, .05, .152); inside.add(pl);
      g.tags?.slice(0, 2).forEach((tag, i) => { const m = new THREE.Group(); m.position.set(i ? .55 : -.55, .02, .1); m.rotation.x = -Math.PI / 2 + .25; inside.add(m); const md = this.paint(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(1, '#c08a28'); c.fillStyle = gr; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, TAU); c.fill(); c.fillStyle = '#5a3a08'; c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, tag, w * .72, 44, 800, 'Archivo'); c.fillText(tag, w / 2, h / 2); }); this.mesh(new THREE.CylinderGeometry(.11, .11, .015, 40), [this.std({ color: '#c08a28', metalness: 1, roughness: .3 }), this.std({ map: md, metalness: .9, roughness: .3 }), gold], 0, 0, 0, m).rotation.x = Math.PI / 2; const rib = this.mesh(new THREE.PlaneGeometry(.12, .26), this.std({ color: i ? this.ink : this.bg, roughness: .8, side: 2 }), 0, .2, -.005, m); });
      e = { kind: 'Trophy', title: `${g.title}: hall of fame`, line: `A gold cup for ${g.title}, with medals for ${(g.tags || []).slice(0, 2).join(' and ') || 'the game'}.` };
    } else if (what === 'book') {
      const book = this.manual();
      for (const [k, sx] of [[0, -1], [1, 1]]) { const p = this.mesh(new THREE.PlaneGeometry(.42, .58), this.std({ map: book.pages[k], roughness: .9, side: 2 }), sx * .214, .2, .02, inside); p.rotation.set(-Math.PI / 2 + .62, sx * -.1, 0, 'YXZ'); }
      const cvr = this.std({ color: book.cover, roughness: .6 }); const bk = this.mesh(new THREE.BoxGeometry(.9, .012, .6), cvr, 0, .19, .0, inside); bk.rotation.x = .62 - Math.PI / 2 + Math.PI / 2; bk.position.z = -.01; bk.rotation.x = .62; this.boxm(.5, .36, .04, this.std({ color: '#121014', roughness: .3 }), 0, .14, -.2, inside).rotation.x = -.4;
      e = { kind: 'Instruction book', title: `${g.title}: the instruction book`, line: book.first || `The book that came in the box.` };
      book.ready?.then(() => { e.line = book.first || e.line; });
    } else if (what === 'figure') {
      const base = this.mesh(new THREE.CylinderGeometry(.2, .23, .08, 40), this.std({ color: '#121014', roughness: .25 }), 0, .04, 0, inside); this.mesh(new THREE.TorusGeometry(.215, .008, 8, 48), this.std({ color: '#d6ae5c', metalness: 1, roughness: .25 }), 0, .08, 0, inside).rotation.x = Math.PI / 2;
      if (sticker) { const t = this.keep(new THREE.CanvasTexture(sticker.canvas)); t.colorSpace = THREE.SRGBColorSpace; const a = sticker.canvas.width / sticker.canvas.height, h = Math.min(.62, .62 / Math.max(1, a * .8)), fig = this.mesh(new THREE.PlaneGeometry(h * a, h).translate(0, h / 2, 0), this.std({ map: t, alphaTest: .5, side: 2, roughness: .4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .15 }), 0, .085, 0, inside); this.anim.push((tt, dt) => { fig.rotation.y += dt * .5; }); }
      const pl = this.plaque(.3, .07, 'Collector\'s figure', g.title); pl.position.set(0, .03, .24); pl.rotation.x = -.6; inside.add(pl);
      for (const [px, a] of [[-.6, .2], [.6, -.25]]) { const cv = this.pic(g.cover, g.title), card = this.mesh(new THREE.PlaneGeometry(.22, .3), this.std({ map: cv, roughness: .5 }), px, .14, -.05, inside); card.rotation.set(-.25, a, 0); }
      e = { kind: 'Collector\'s figure', title: `The ${g.title} figure`, line: `A little statue of the ${g.title} mascot on a turntable, with two trading cards.` };
    } else {
      const words = [...new Set([...(g.keywords || []), ...(g.tags || [])])].slice(0, 8);
      words.forEach((wd, i) => { const big = i % 3 === 0, r = big ? .085 : .07, col = i % 2 ? this.ink : this.bg, txt = i % 2 ? this.bg : this.ink; const t = this.paint(256, 256, (c, w, h) => { c.fillStyle = col; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 2, 0, TAU); c.fill(); c.strokeStyle = txt; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 22, 0, TAU); c.stroke(); c.fillStyle = txt; c.textAlign = 'center'; c.textBaseline = 'middle'; const ls = (this.font(c, wd, w * .66, 58, 800), this.lines(c, wd, w * .66)).slice(0, 2); ls.forEach((l, k) => c.fillText(l, w / 2, h / 2 + (k - (ls.length - 1) / 2) * 50)); });
        const pin = this.mesh(new THREE.CylinderGeometry(r, r, .018, 40), [this.std({ color: '#d0d4da', metalness: 1, roughness: .25 }), this.std({ map: t, roughness: .2, metalness: .1 }), this.std({ color: '#d0d4da', metalness: 1, roughness: .3 })], -.75 + (i % 4) * .22, .012, -.22 + Math.floor(i / 4) * .26, inside); });
      const cv = this.pic(g.cover || g.hero, g.title), disc = this.mesh(new THREE.RingGeometry(.03, .26, 64), this.std({ map: cv, roughness: .15, metalness: .3, side: 2 }), .52, .2, -.02, inside); disc.rotation.set(-1.0, 0, 0);
      this.mesh(new THREE.RingGeometry(.26, .262, 64), this.std({ color: '#dfe4ea', metalness: 1, roughness: .1, side: 2 }), .52, .2, -.021, inside).rotation.set(-1.0, 0, 0);
      const st = this.boxm(.16, .16, .03, this.std({ color: '#121014', roughness: .3 }), .52, .08, -.14, inside); st.rotation.x = -.5;
      e = { kind: 'Pins and the disc', title: `${g.title} pin badges`, line: `Pins for ${words.slice(0, 5).join(', ')}, and the game disc.` };
    }
    const lab = this.plaque(.5, .12, e.kind, g.title); lab.position.set(0, .7, .478); v.add(lab);
    this.solids.push([x - .55, x + .55, z - 1.02, z + 1.02]);
    this.exhibit(v, { ...e, x: x + s * .6, z, stand: [x + s * 1.75, z], r: 2.4, pitch: -.42 });
  }

  /** two pages of the instruction book, from the library's own copy of it */
  manual() {
    const g = this.g, out = { cover: this.bg, first: '' }; let band = '#efe8d6', ink = '#1c1814', deep = this.bg, logo = g.title, paras = [], heads = [];
    const draw = () => out.pages.forEach((t, k) => { const c = t.image, x = c.getContext('2d'), w = c.width, h = c.height; x.fillStyle = band; x.fillRect(0, 0, w, h); x.globalAlpha = .07; x.fillStyle = '#000'; x.fillRect(k ? 0 : w - 18, 0, 18, h); x.globalAlpha = 1; x.fillStyle = ink; x.textAlign = 'left';
      if (!k) { x.fillStyle = deep; x.fillRect(0, 0, w, 150); x.fillStyle = band; x.textAlign = 'center'; x.textBaseline = 'middle'; this.font(x, logo, w * .84, 64); x.fillText(logo, w / 2, 78); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = ink; }
      let y = k ? 80 : 210; const blocks = k ? paras.slice(2) : paras.slice(0, 2), hd = k ? heads.slice(1) : heads.slice(0, 1);
      if (hd[0]) { x.fillStyle = deep; this.font(x, hd[0], w - 100, 40, 800); x.fillText(hd[0], 50, y); y += 56; x.fillStyle = ink; }
      x.font = '500 25px Archivo, sans-serif'; for (const p of blocks) { for (const l of this.lines(x, p, w - 100)) { if (y > h - 60) break; x.fillText(l, 50, y); y += 34; } y += 18; } x.globalAlpha = .5; x.font = '600 20px Archivo, sans-serif'; x.textAlign = 'center'; x.fillText(String(k + 1), w / 2, h - 28); x.globalAlpha = 1; t.needsUpdate = true; });
    out.pages = [0, 1].map(() => this.paint(560, 776, () => { }));
    paras = [].concat(g.about || [g.tagline || '']).map(strip); draw();
    if (g.manual) out.ready = timeout(fetch(g.manual).then(r => r.ok ? r.text() : '').then(s => {
      if (!s) return; const P = [], Hd = []; let cur = '';
      for (const raw of s.split('\n')) { const l = raw.trim(), m = l.match(/^(logo|band|frame|deep|code|icon|save|fig)\s+(.*)$/); if (m) { if (m[1] === 'logo') logo = m[2].replace(/\s*\/\s*/g, ' '); if (m[1] === 'band') band = m[2]; if (m[1] === 'deep') deep = m[2]; if (m[1] === 'frame') out.cover = m[2]; continue; }
        if (/^(=|#)/.test(l)) { if (cur) P.push(cur), cur = ''; Hd.push(strip(l.replace(/^=\s*\w+\s+|^#+\s*/, ''))); continue; } if (!l || /^[|$]/.test(l)) { if (cur) P.push(cur), cur = ''; continue; } cur += (cur ? ' ' : '') + strip(l); }
      if (cur) P.push(cur); if (P.length) { paras = P; heads = Hd; out.first = P[0]; } if (lum(band) < .35) ink = '#f3eee4'; draw(); }).catch(() => { }), 5000);
    return out;
  }

  bunting(z, words) {
    words = [...new Set(words.map(strip).filter(Boolean))].slice(0, 9); if (!words.length) return; const n = words.length, x0 = -11, x1 = 11, y = 5.95, sag = .5, root = this.group;
    const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y, z), new THREE.Vector3(0, y - sag * 2, z), new THREE.Vector3(x1, y, z)); this.mesh(new THREE.TubeGeometry(cv, 40, .008, 5), this.std({ color: '#e9e2d2', roughness: .8 }));
    const tri = new THREE.Shape([new THREE.Vector2(-.36, 0), new THREE.Vector2(.36, 0), new THREE.Vector2(0, -1.05)]), geo = new THREE.ShapeGeometry(tri); { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + .36) / .72, 1 + p.getY(i) / 1.05); }
    words.forEach((wd, i) => { const u = (i + 1) / (n + 1), p = cv.getPoint(u), col = i % 2 ? this.ink : this.bg, txt = i % 2 ? this.bg : this.ink;
      const t = this.paint(256, 384, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .36); c.rotate(Math.PI / 2); c.fillStyle = txt; c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(c, wd, h * .5, 50, 800); c.fillText(wd, 0, 0); c.restore(); });
      const f = this.mesh(geo, this.std({ map: t, side: 2, roughness: .9 }), p.x, p.y, p.z, root); const ph = i * 1.7 + z; this.anim.push(tt => { f.rotation.x = Math.sin(tt * 1.3 + ph) * .1; }); });
  }

  /** every frame: the turning box, the swaying bunting, the lift doors */
  frame(dt, t) {
    for (const a of this.anim) a(t, dt);
    if (this.doorL) { this.doorK += (this.doorT - this.doorK) * (1 - Math.exp(-dt * 3.2)); const o = this.doorK * 1.16; this.doorL.position.x = -.6 - o; this.doorR.position.x = .6 + o; }
  }
  dispose() {
    this.group.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) if (m?.dispose) m.dispose(); });
    for (const t of this.bin) t.dispose?.(); this.envRT?.dispose(); if (this.fontFace) document.fonts.delete(this.fontFace); this.mascots = []; this.anim = [];
  }
}

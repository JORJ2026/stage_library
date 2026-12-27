// The floors: a lift through the library with a floor for every game. Each floor is that game's own museum, with its posters,
// screenshots, boxed copy, instruction book, trophy, pins and a machine to play it on, and its characters walking about.
// Produced by Jack Orville Rose Jr.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeMascot, forgetFigures } from './mascot.js';
import { order, kindOf } from './list.js';
import { Museum } from './museum.js';

const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const Q = new URLSearchParams(location.search), LIB = new URL('../library/', location.href).href;
// The games' own pages are on jorj1989f.github.io. Anywhere else (a test copy of this site) their art is still fetched from there.
const PAGES = 'https://jorj1989f.github.io/', rebase = u => { if (typeof u !== 'string' || !u) return u; const a = new URL(u, LIB).href, m = a.match(/\/(JORJ1989F\d+\/.*)$/i); return m && !a.startsWith(PAGES) ? PAGES + m[1] : a; };
const PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 700;
const plain = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// the same record of play time as the shelf and the arcade
const KEY = 'game-library'; let log = {}; try { log = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { } const save = () => { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { } }, rec = id => log[id] || (log[id] = { secs: 0, runs: 0, last: 0, fav: false });
const say = (t, f) => { $('load-line').textContent = t; $('load-bar').style.transform = `scaleX(${f})`; };

// ------------------------------------------------------------------ the list of floors
let floors = [], cast = null, cast3d = {};
async function lists() {
  let j; try { j = await (await fetch('games.json')).json(); } catch (e) { j = await (await fetch(LIB + 'games.json')).json(); }
  const fix = g => { for (const k of ['path', 'cover', 'hero']) g[k] = rebase(g[k]); if (g.manual) g.manual = rebase(g.manual); if (g.spine?.font) g.spine = { ...g.spine, font: rebase(g.spine.font) }; g.shots = (g.shots || []).map(s => [rebase(s[0]), s[1]]); return g; };
  let extra = []; try { extra = (await (await fetch('extra.json')).json()).games.map(g => ({ ...g, path: new URL(g.path, location.href).href, cover: new URL(g.cover, location.href).href, hero: new URL(g.hero, location.href).href, shots: g.shots.map(s => [new URL(s[0], location.href).href, s[1]]) })); } catch (e) { console.warn('no extra floors', e); }
  floors = order(j.games.filter(g => kindOf(g) === 'game').map(fix), extra.map(fix));
  try { cast3d = await (await fetch('cast3d/index.json')).json(); } catch (e) { cast3d = {}; }
  try { const c = await (await fetch(LIB + 'arcade/assets/cast.json')).json(); const img = new Image(); img.decoding = 'async'; img.src = LIB + 'arcade/assets/cast.webp'; await img.decode(); cast = { ...c, img, at: new Map(c.ids.map((d, i) => [d, i])), big: new Set(Object.values(c.life || {}).flat()) }; } catch (e) { console.warn('no cast', e); }
}

// ------------------------------------------------------------------ renderer
const canvas = $('view'); let R, scene, camera, composer, bloom, pmrem;
function boot() {
  try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.25; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(62, 1, .05, 90); pmrem = new THREE.PMREMGenerator(R);
  if (!PHONE && Q.get('q') !== 'low') { const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(R, rt); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .32, .5, .92)); composer.addPass(new OutputPass()); }
  resize(); addEventListener('resize', resize); return true;
}
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, PHONE ? 1.5 : 2); R.setPixelRatio(pr); R.setSize(w, h, false); composer?.setPixelRatio(pr); composer?.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }

// ------------------------------------------------------------------ sound: a lift bell, and a chirp when someone waves
let AC = null, soundOn = localStorage.getItem('floors-sound') === '1';
function tone(f, t0, d, v, type = 'sine', f2) { if (!AC || !soundOn) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .05); }
const ding = () => { tone(1318.5, 0, 1.4, .16); tone(1046.5, .32, 1.8, .14); }, chirp = p => { tone(520 * p, 0, .22, .07, 'triangle', 900 * p); tone(760 * p, .14, .26, .06, 'triangle', 1180 * p); };
function sound(on) { if (on !== undefined) { soundOn = on; localStorage.setItem('floors-sound', on ? '1' : '0'); } if (soundOn && !AC) try { AC = new AudioContext(); } catch (e) { } AC?.resume?.(); $('b-sound').textContent = soundOn ? 'Sound off' : 'Sound on'; }

// ------------------------------------------------------------------ you
const me = { x: 0, z: 7, yaw: 0, pitch: -.04, h: 1.62, bob: 0 }, keys = {}; let stick = null, glide = null, near = null, here = null, at = 0, busy = false, live = null, ready = false;
const axes = () => { let x = 0, y = 0, t = 0, p = 0; if (keys.w || keys.arrowup) y += 1; if (keys.s || keys.arrowdown) y -= 1; if (keys.d) x += 1; if (keys.a) x -= 1; if (keys.arrowleft || keys.q) t += 1; if (keys.arrowright) t -= 1; const g = [...(navigator.getGamepads?.() || [])].find(q => q && q.connected); if (g) { const dz = v => Math.abs(v) < .16 ? 0 : v; x += dz(g.axes[0] || 0); y -= dz(g.axes[1] || 0); t -= dz(g.axes[2] || 0) * 1.25; p -= dz(g.axes[3] || 0); } if (stick) { x += stick.x; y -= stick.y; } return { x: clamp(x, -1, 1), y: clamp(y, -1, 1), t, p, run: keys.shift || g?.buttons[10]?.pressed }; };
function blocked(x, z, r = .28) { const H = here; if (!H) return false; if (x < H.box[0] + r || x > H.box[1] - r || z < H.box[2] + r || z > H.box[3] - r) return true; for (const s of H.solids) if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r) return true; return false; }
function walk(dt) {
  const a = axes(); if (a.x || a.y || a.t || a.p) glide = glide?.then ? glide : null;
  if (glide) { const g = glide, k = 1 - Math.exp(-dt * 4.2); me.x += (g.x - me.x) * k; me.z += (g.z - me.z) * k; let dy = ((g.yaw - me.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; me.yaw += dy * k; me.pitch += ((g.pitch ?? -.05) - me.pitch) * k; if (Math.hypot(g.x - me.x, g.z - me.z) < .03 && Math.abs(dy) < .01) { glide = null; g.then?.(); } return; }
  me.yaw += a.t * dt * 1.9; me.pitch = clamp(me.pitch + a.p * dt * 1.4, -.9, .7);
  const sp = (a.run ? 3.6 : 2.1) * dt, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), dx = (fx * a.y + -fz * a.x) * sp, dz = (fz * a.y + fx * a.x) * sp;
  if (dx || dz) { if (!blocked(me.x + dx, me.z)) me.x += dx; if (!blocked(me.x, me.z + dz)) me.z += dz; me.bob += Math.hypot(dx, dz) * 5.2; $('hint').classList.add('gone'); }
}
function look() { camera.position.set(me.x, me.h + Math.sin(me.bob) * .025, me.z); camera.rotation.set(me.pitch, me.yaw, 0, 'YXZ'); }
const goTo = (t, then) => { glide = { ...t, then }; };
const faceOf = e => ({ x: e.stand[0], z: e.stand[1], yaw: Math.atan2(-(e.x - e.stand[0]), -(e.z - e.stand[1])), pitch: e.pitch ?? -.06 });

// ------------------------------------------------------------------ what you are near
function card(e) {
  if (e === near) return; near = e; const c = $('card'); c.hidden = !e; $('stick').style.setProperty('--up', '0px'); if (!e) return;
  $('c-kind').textContent = e.kind; $('c-title').textContent = e.title; $('c-line').textContent = e.line || ''; const p = $('c-play'); p.hidden = !e.act; if (e.act) p.firstElementChild.textContent = e.act;
  if (innerWidth < 820) $('stick').style.setProperty('--up', c.offsetHeight + 8 + 'px');
}
function nearest() {
  if (!here || glide) return near; const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw); let best = null, bd = 1e9;
  for (const e of [...here.ex, ...here.mascots.map(m => m.ex)]) { const dx = e.x - me.x, dz = e.z - me.z, d = Math.hypot(dx, dz), r = e.r || 2.6; if (d > r) continue; const dot = (dx * fx + dz * fz) / (d || 1); if (dot < .55 && d > .9) continue; const s = d - dot * 1.2 - (e.pri || 0); if (s < bd) { bd = s; best = e; } }
  return best;
}
function act(e) {
  if (!e?.act) return; sound();
  if (e.do === 'play') play(here.g); else if (e.do === 'lift') openLift(); else if (e.do === 'up') step(1); else if (e.do === 'down') step(-1);
}

// ------------------------------------------------------------------ playing a game from its floor
let tick = 0, backTo = null;
function play(g) {
  if (live) return; backTo = { ...me }; $('fade').classList.add('on');
  setTimeout(() => { const f = document.createElement('iframe'); f.allow = 'gamepad; fullscreen; autoplay'; f.title = g.title; f.src = g.path + (g.path.includes('?') ? '&' : '?') + 'library'; f.addEventListener('load', () => { $('wait').hidden = true; f.focus(); }); $('wait').hidden = false; $('wait').textContent = 'Starting ' + g.title; $('stage').prepend(f); $('stage').hidden = false; $('leave').hidden = g.exit === 'own'; document.title = g.title; live = { f, id: g.id, t: Date.now() }; rec(g.id).runs++; rec(g.id).last = Date.now(); save(); clearInterval(tick); tick = setInterval(count, 5000); }, 240);
}
function count() { if (!live) return; const n = Date.now(); if (!document.hidden) rec(live.id).secs += Math.min(10, (n - live.t) / 1000); live.t = n; rec(live.id).last = n; save(); }
function leave() { if (!live) return; count(); clearInterval(tick); live.f.remove(); live = null; $('stage').hidden = true; document.title = "J@ck's Projects: the floors"; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); for (const k in keys) keys[k] = false; if (backTo) Object.assign(me, backTo); glide = null; $('fade').classList.remove('on'); last = performance.now(); canvas.focus(); }
$('leave').addEventListener('click', leave); addEventListener('pagehide', count); addEventListener('message', e => { if (!live || e.source !== live.f.contentWindow || !e.data) return; if (e.data.type === 'library:exit') leave(); });

// ------------------------------------------------------------------ the lift
const toHall = () => { try { const s = sessionStorage.getItem('floors-from'); if (s) sessionStorage.setItem('arcade-spot', s); } catch (e) { } $('fade').classList.add('on'); setTimeout(() => { location.href = '../library/arcade.html' + location.search; }, 260); };
async function go(n, how = 'lift') {
  if (n === 0 && how !== 'first') { toHall(); return; } n = clamp(n, 1, floors.length); if (busy || (here && here.n === n)) return; busy = true; card(null); glide = null;
  const g = floors[n - 1]; $('f-no').textContent = n; $('f-name').textContent = g.title; history.replaceState(null, '', location.pathname + location.search + '#' + encodeURIComponent(g.id));
  if (here) { here.doors(0); await new Promise(r => setTimeout(r, 380)); $('fade').classList.add('on'); await new Promise(r => setTimeout(r, 260)); here.dispose(); scene.remove(here.group); here = null; forgetFigures(); }
  const m = new Museum({ R, pmrem, g, n, of: floors.length, cast, LIB, low: PHONE });
  await m.build(t => ready ? 0 : say(t, .55 + .4 * Math.random()));
  m.mascots = []; const many = PHONE ? 2 : 3; for (let i = 0; i < many; i++) { const k = await makeMascot({ g, cast, cast3d, LIB, seed: n * 7 + i, size: [1.18, .92, 1.36][i], keep: o => m.keep(o) }); if (!k) break; k.place(m, i); m.group.add(k.rig); m.mascots.push(k); }
  scene.add(m.group); scene.environment = m.env; scene.background = m.fogColor; scene.fog = new THREE.Fog(m.fogColor, ...(m.fogRange || [18, 46])); here = m; at = n;
  Object.assign(me, { x: 0, z: m.box[3] - 1.3, yaw: 0, pitch: -.04 }); look(); m.doors(0, true); R.compile(scene, camera);
  $('fade').classList.remove('on'); setTimeout(() => { m.doors(1); ding(); }, how === 'first' ? 500 : 180);
  const a = $('arrive'); a.firstElementChild.textContent = `Floor ${n} of ${floors.length}`; a.lastElementChild.textContent = g.title; a.classList.add('on'); clearTimeout(go.t); go.t = setTimeout(() => a.classList.remove('on'), 2600);
  for (const b of $('floors').querySelectorAll('button')) b.toggleAttribute('aria-current', +b.value === n); document.body.classList.remove('choosing');
  busy = false;
}
const step = d => go(clamp(at + d, 0, floors.length));
const lift = $('lift');
function openLift() { lift.hidden = false; $('q').value = ''; list(); setTimeout(() => { $('q').focus(); $('floors').querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); }, 30); }
const closeLift = () => { if (!here && !busy) { toHall(); return; } lift.hidden = true; canvas.focus(); };
function list() {
  const q = plain($('q').value), hit = floors.filter(g => !q || plain(g.title + ' ' + (g.tags || []).join(' ') + ' ' + g.floor).includes(q));
  const hall = !q || 'arcade hall ground floor g 0 lobby'.includes(q) ? '<button value="0"><i>G</i><span><b>The arcade hall</b><small>Ground floor, with a machine for every game</small></span></button>' : '';
  $('floors').innerHTML = hall + (hit.length ? hit.map(g => `<button value="${g.floor}"${g.floor === at ? ' aria-current="true"' : ''}><i>${g.floor}</i><img loading="lazy" alt="" src="${esc(g.cover)}"><span><b>${esc(g.title)}</b><small>${esc((g.categories || [])[0] || (g.genres || [])[0] || '')}${g.remadeAs ? ' · original' : g.remasterOf ? ' · remaster' : ''}</small></span></button>`).join('') : hall ? '' : '<p>No floor has that name.</p>');
}
$('q').addEventListener('input', list); $('q').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeLift(); if (e.key === 'Enter') { const b = $('floors').querySelector('button'); if (b) { lift.hidden = true; go(+b.value); } } });
$('floors').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { lift.hidden = true; go(+b.value); } });
$('lift-close').addEventListener('click', closeLift); $('b-lift').addEventListener('click', () => { sound(); openLift(); });
$('f-up').addEventListener('click', () => { sound(); step(1); }); $('f-down').addEventListener('click', () => { sound(); step(-1); });
$('b-sound').addEventListener('click', () => sound(!soundOn)); $('c-play').addEventListener('click', () => act(near));
for (const a of document.querySelectorAll('#views a[data-to]')) a.href += location.search;
addEventListener('hashchange', () => { const g = floors.find(f => f.id === decodeURIComponent(location.hash.slice(1))); if (g && ready) go(g.floor); });

// ------------------------------------------------------------------ keys, mouse, touch
addEventListener('keydown', e => {
  if (live || !ready) return; const k = e.key.toLowerCase(); if (!lift.hidden) { if (k === 'escape') closeLift(); return; }
  if (/^(arrow|w$|a$|s$|d$|q$|shift| $)/.test(k)) { if (k.startsWith('arrow') || k === ' ') e.preventDefault(); keys[k] = true; $('hint').classList.add('gone'); }
  if (e.repeat) return; if ((k === 'e' || k === 'enter') && near && !e.target.closest?.('a,button')) { e.preventDefault(); act(near); }
  if (k === 'f' || k === 'l' || k === '/') { e.preventDefault(); openLift(); } if (k === 'pageup' || k === ']') { e.preventDefault(); step(1); } if (k === 'pagedown' || k === '[') { e.preventDefault(); step(-1); } sound();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
canvas.addEventListener('pointerdown', e => { sound(); down = { px: e.clientX, py: e.clientY, far: 0 }; canvas.setPointerCapture(e.pointerId); if (!lift.hidden) closeLift(); });
canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.px, dy = e.clientY - down.py; down.far += Math.abs(dx) + Math.abs(dy); if (down.far > 6) { me.yaw += dx * .0042; me.pitch = clamp(me.pitch + dy * .0034, -.9, .7); glide = glide?.then ? glide : null; $('hint').classList.add('gone'); } down.px = e.clientX; down.py = e.clientY; });
canvas.addEventListener('pointerup', e => { const d = down; down = null; if (!d || d.far > 8 || !here || busy) return; ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(here.pickables(), true).find(h => h.distance < 30); let o = hit?.object; while (o && !o.userData.ex) o = o.parent; const x = o?.userData.ex; if (!x) return; if (x.mascot) { x.mascot.hello(true); return; } if (x === near && x.act) { act(x); return; } goTo(faceOf(x), () => card(x)); });
canvas.addEventListener('pointercancel', () => down = null);
{ const el = $('stick'), k = el.firstElementChild; let id = null; const mv = e => { const b = el.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / 46, y = (e.clientY - b.top - b.height / 2) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick = { x: Math.abs(x) < .14 ? 0 : x, y: Math.abs(y) < .14 ? 0 : y }; k.style.transform = `translate(${x * 40}px,${y * 40}px)`; }, up = e => { if (e.pointerId !== id) return; id = null; stick = null; k.style.transform = ''; }; el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); glide = null; $('hint').classList.add('gone'); sound(); mv(e); }); el.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }

// ------------------------------------------------------------------ every frame
let last = performance.now();
function loop(t) {
  requestAnimationFrame(loop); if (live || !here) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000); last = t;
  walk(dt); look(); here.frame(dt, t / 1000, me); for (const m of here.mascots) m.frame(dt, t / 1000, me, here, camera, chirp);
  card(nearest()); if (composer) composer.render(dt); else R.render(scene, camera);
}
window.floorsDebug = { me, go, get here() { return here; }, get floors() { return floors; } };

// ------------------------------------------------------------------ start
(async () => {
  if (!boot()) { document.body.insertAdjacentHTML('beforeend', '<div id="nogl"><h1>This browser has no 3D graphics</h1><p>The floors need WebGL. The <a href="../library/steam.html">Steam view</a> and the <a href="../library/index.html">shelf</a> have every game.</p></div>'); $('load').remove(); return; }
  say('Reading the floor guide', .15); await lists(); say('Calling the lift', .4); sound();
  // straight to a game's floor when the link names one; otherwise you choose where the lift goes first
  const want = decodeURIComponent(location.hash.slice(1)) || Q.get('floor'), g = floors.find(f => f.id === want); list();
  if (g) await go(g.floor, 'first'); else { ready = true; document.body.classList.add('ready', 'choosing'); openLift(); for (;;) { await new Promise(r => setTimeout(r, 120)); if (here) break; } }
  $('hint').textContent = matchMedia('(pointer:coarse)').matches ? 'Move with the stick and drag to look round. Tap anything on show to walk up to it. ▲ and ▼ ride the lift.' : 'Walk with W A S D or the arrow keys and drag to look round. Click anything on show to walk up to it. ▲ ▼ or Page Up and Page Down ride the lift, F picks a floor.';
  $('hint').hidden = false; setTimeout(() => $('hint').classList.add('gone'), 9000); ready = true; document.body.classList.add('ready'); last = performance.now(); if (!Q.has('hold')) requestAnimationFrame(loop);
})();

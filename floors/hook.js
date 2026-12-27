// Added to the arcade by make.py: a lift at each end of the hall that goes up to the floors, and a button on a machine's card
// that takes you to that game's floor. Produced by Jack Orville Rose Jr.
import * as THREE from 'three';
import { order } from './js/list.js';

const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const FLOORS = new URL('./index.html', import.meta.url).href;
let floors = [];
try { const j = await (await fetch('games.json')).json(); let x = []; try { x = (await (await fetch(new URL('./extra.json', import.meta.url))).json()).games; } catch (e) { } floors = order(j.games, x); } catch (e) { console.warn('floors: no list', e); }
const ids = new Map(floors.map(g => [g.id, g]));

// ------------------------------------------------------------------ "Its floor" on a machine's card
{ const more = $('c-more'); if (more) { const a = document.createElement('a'); a.className = 'b'; a.textContent = 'Its floor'; a.hidden = true; more.before(a);
  const set = () => { const id = decodeURIComponent(new URL(more.href, location.href).hash.slice(1)), g = ids.get(id); a.hidden = !g; if (g) { a.href = FLOORS + location.search + '#' + encodeURIComponent(id); a.textContent = `Its floor (${g.floor})`; } };
  a.addEventListener('click', () => keepSpot()); new MutationObserver(set).observe(more, { attributes: true, attributeFilter: ['href'] }); set(); } }

// ------------------------------------------------------------------ the panel you get at the lift doors
document.head.insertAdjacentHTML('beforeend', `<style>
#lift-call{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:12px;align-items:center;background:var(--card,#1d1a26);border-radius:6px;padding:12px 14px 12px 18px;width:min(560px,calc(100vw - 24px))}
#lift-call div{flex:1}#lift-call b{display:block;font-size:20px;line-height:1.15;font-stretch:112%}#lift-call small{color:var(--mute,#b9b3c4);font-size:15px}
#lift-call button,#lift-pick .b2{min-height:52px;padding:0 22px;border:0;border-radius:4px;background:#ffb23a;color:#1b1206;font-weight:800;font-size:17px;white-space:nowrap}
#lift-pick{position:fixed;inset:0 0 0 auto;width:min(420px,100vw);background:#14121b;display:flex;flex-direction:column;gap:12px;padding:max(14px,env(safe-area-inset-top)) 14px 0;z-index:5}
#lift-pick .fh{display:flex;gap:8px}#lift-q{flex:1;height:48px;border:0;border-radius:4px;background:var(--card2,#2c2838);padding:0 14px;-webkit-user-select:text;user-select:text}
#lift-pick h2{margin:2px 4px 0;font-size:22px}#lift-list{overflow-y:auto;flex:1;display:grid;align-content:start;gap:2px;padding:3px 3px 20px}
#lift-list button{display:flex;gap:12px;align-items:center;text-align:left;border:0;border-radius:4px;background:none;padding:6px 8px;min-height:60px}#lift-list button:hover,#lift-list button:focus{background:var(--card,#1d1a26)}
#lift-list i{font:normal 800 18px/1 Archivo,sans-serif;color:#e8c46a;width:40px;text-align:right;flex:none}#lift-list img{width:36px;height:52px;object-fit:cover;border-radius:3px;flex:none;background:#2c2838}#lift-list b{display:block;line-height:1.2}#lift-list small{color:var(--mute,#b9b3c4);font-size:14px}
#lift-call{z-index:3}</style>`);
document.body.insertAdjacentHTML('beforeend', `<section id="lift-call" hidden aria-live="polite"><div><b>The lift to the floors</b><small>A floor for every game: ${floors.length} of them</small></div><button id="lift-go">Ride the lift <kbd style="font:inherit;opacity:.7;margin-left:6px">E</kbd></button></section>
<aside id="lift-pick" hidden aria-label="Pick a floor"><div class="fh"><input id="lift-q" type="search" placeholder="Search every floor" aria-label="Search every floor" autocomplete="off"><button id="lift-x" class="b">Close</button></div><h2>Which floor?</h2><div id="lift-list"></div></aside>`);
const pick = $('lift-pick'), call = $('lift-call');
function list() { const q = plain($('lift-q').value), hit = floors.filter(g => !q || plain(g.title + ' ' + g.floor).includes(q)); $('lift-list').innerHTML = hit.map(g => `<button value="${esc(g.id)}"><i>${g.floor}</i><img loading="lazy" alt="" src="${esc(new URL(g.cover, new URL('../library/', FLOORS)).href)}"><span><b>${esc(g.title)}</b><small>${esc((g.categories || g.genres || [])[0] || '')}</small></span></button>`).join('') || '<p>No floor has that name.</p>'; }
const open = () => { pick.hidden = false; $('lift-q').value = ''; list(); setTimeout(() => $('lift-q').focus(), 30); }, shut = () => { pick.hidden = true; $('view')?.focus(); };
let A = null; const keepSpot = () => { const me = A?.me; if (me) try { sessionStorage.setItem('floors-from', JSON.stringify({ x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch, h: 1.62 })); } catch (e) { } };
const ride = id => { keepSpot(); $('fade')?.classList.add('on'); setTimeout(() => { location.href = FLOORS + location.search + '#' + encodeURIComponent(id); }, 240); };
$('lift-go').addEventListener('click', open); $('lift-x').addEventListener('click', shut); $('lift-q').addEventListener('input', list);
$('lift-q').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Enter') { const b = $('lift-list').querySelector('button'); if (b) ride(b.value); } });
$('lift-list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ride(b.value); });

// ------------------------------------------------------------------ the lifts themselves, built into the hall once it is open
while (!(A = window.__arcade)?.E || !document.body.classList.contains('ready')) await new Promise(r => setTimeout(r, 200));
const E = A.E, me = A.me, lifts = [];
// find the two end walls of the middle aisle by feeling for them
const wallAt = dir => { let z = 1.7; for (let i = 0; i < 4000; i++, z += dir * .05) if (A.hit(0, z, 0)) return z; return null; };
const zNear = wallAt(1), zFar = wallAt(-1);
function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const steel = new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: .2, metalness: 1, emissive: '#3a3f48', emissiveIntensity: .35 }), brass = new THREE.MeshStandardMaterial({ color: '#e0b860', roughness: .25, metalness: 1, emissive: '#5a4012', emissiveIntensity: .6 });
const sign = paint(1024, 256, (c, w, h) => { c.fillStyle = '#0d0b10'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffb23a'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#ffb23a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 120px Archivo, system-ui, sans-serif'; c.fillText('▲  FLOORS', w / 2, h * .42); c.font = '700 46px Archivo, system-ui, sans-serif'; c.fillText(`a floor for every game · 1 to ${floors.length}`, w / 2, h * .8); });
const pad = paint(256, 256, (c, w, h) => { c.fillStyle = '#c9ccd2'; c.fillRect(0, 0, w, h); c.beginPath(); c.arc(w / 2, h / 2, 80, 0, Math.PI * 2); c.fillStyle = '#2a2630'; c.fill(); c.fillStyle = '#ffd84a'; c.font = '800 90px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▲', w / 2, h / 2 + 6); });
for (const [z, dir] of [[zNear, -1], [zFar, 1]]) { if (z === null) continue;
  const g = new THREE.Group(); g.position.set(0, 0, z + dir * .02); g.rotation.y = dir > 0 ? 0 : Math.PI; E.scene.add(g); // the group's +z faces into the hall
  const box = (w, h, d, m, x, y, zz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, zz); g.add(o); return o; };
  box(.24, 3.3, .2, brass, -1.32, 1.65, .1); box(.24, 3.3, .2, brass, 1.32, 1.65, .1); box(2.88, .26, .2, brass, 0, 3.42, .1);
  const car = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffdba0').multiplyScalar(1.5) })); car.position.set(0, 1.6, .005); g.add(car);
  const L = box(1.2, 3.2, .05, steel, -.6, 1.6, .04), R = box(1.2, 3.2, .05, steel, .6, 1.6, .04);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshBasicMaterial({ map: sign, color: new THREE.Color(1.6, 1.6, 1.6) })); s.position.set(0, 3.95, .03); g.add(s);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.24, .24), new THREE.MeshStandardMaterial({ map: pad, emissive: '#ffffff', emissiveMap: pad, emissiveIntensity: .5, roughness: .3 })); p.position.set(1.78, 1.25, .02); g.add(p);
  const glow = new THREE.PointLight('#ffcf8a', 5, 6, 1.6); glow.position.set(0, 2.2, .9); g.add(glow);
  lifts.push({ g, L, R, k: 0, z, front: z + dir * 1.15, dir, pickables: [L, R, car, s, p] });
}
// doors open as you walk up; at the doors the panel offers the ride
const ray = new THREE.Raycaster(); let last = performance.now(), at = null;
(function tick(now) { requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000); last = now; let best = null;
  for (const l of lifts) { const d = Math.hypot(me.x, me.z - l.z), want = d < 3.6 ? 1 : 0; l.k += (want - l.k) * (1 - Math.exp(-dt * 3)); const o = l.k * 1.15; l.L.position.x = -.6 - o; l.R.position.x = .6 + o;
    const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), dz = l.z - me.z, facing = (fz * dz + fx * -me.x) / (Math.hypot(me.x, dz) || 1); if (d < 2.6 && Math.abs(me.x) < 1.8 && facing > .4) best = l; }
  if (best !== at) { at = best; call.hidden = !at || A.live; } if (A.live && !call.hidden) call.hidden = true;
})(performance.now());
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!pick.hidden) { if (k === 'escape') { e.stopImmediatePropagation(); shut(); } return; } if (at && !A.live && (k === 'e' || k === 'enter') && !e.target.closest?.('input,a,button')) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true);
$('view')?.addEventListener('pointerup', e => { if (A.live || !pick.hidden) return; ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), E.camera); for (const l of lifts) { const h = ray.intersectObjects(l.pickables)[0]; if (h && h.distance < 40) { if (Math.hypot(me.x, me.z - l.z) < 2.8) open(); else walkTo(l); return; } } });
// the arcade keeps its own walking to itself, so step through a fade to the lift doors
function walkTo(l) { const f = $('fade'); f?.classList.add('on'); setTimeout(() => { Object.assign(me, { x: 0, z: l.front, yaw: l.dir > 0 ? 0 : Math.PI, pitch: .02 }); f?.classList.remove('on'); open(); }, 230); }

/* Plush Valley Beta: makes the graphics settings happen, at once and while playing. Produced by Jack Orville Rose Jr. */
import { THREE, U, Q, eachTex } from './kit.js';
import { G } from './land.js';
import { setShells } from './plush.js';
export const OPT = window.PVOPT;
const AP = {
  res: () => OPT.again(), dyn: () => OPT.again(), aa: ({ post }) => { post.msaa = Math.min(OPT.val('aa'), post.r.capabilities.maxSamples || 4); OPT.again(); },
  aniso({ post }) { const r = post.r, e = r.extensions.get('EXT_texture_filter_anisotropic'); if (!e) return; const n = Math.min(OPT.val('aniso'), r.capabilities.getMaxAnisotropy()), gl = r.getContext(); Q.aniso = n; const one = (t, k) => { if (!t) return; t.anisotropy = n; const w = r.properties.get(t).__webglTexture; if (w) { r.state.bindTexture(k, w); gl.texParameterf(k, e.TEXTURE_MAX_ANISOTROPY_EXT, n); r.state.unbindTexture(); } }; eachTex(t => one(t, gl.TEXTURE_2D)); one(G.gA.value, gl.TEXTURE_2D_ARRAY); one(G.gN.value, gl.TEXTURE_2D_ARRAY); },
  fur: () => setShells(OPT.val('fur')), far: () => { Q.live.far = OPT.num('far'); },
  grass: ({ V }) => { const g = V.grass.geometry; g.instanceCount = Math.round(g.userData.base * OPT.num('grass') * bias()); }, bloomers: ({ V }) => { for (const m of [V.blooms, V.litter]) m.geometry.instanceCount = Math.round(m.geometry.userData.base * OPT.num('bloomers')); },
  shadow({ V, post }) { const n = OPT.val('shadow'), s = V.sky.sun; s.castShadow = n > 0; const z = Math.min(n || 1024, post.r.capabilities.maxTextureSize); if (s.shadow.mapSize.x !== z) { s.shadow.mapSize.set(z, z); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } } }, soft: ({ V }) => { V.sky.sun.shadow.radius = OPT.val('soft') && OPT.val('shadow') ? 3.2 : 2.2; },
  ao: ({ post }) => { post.on.ao = OPT.val('ao') > 0; }, refl({ V }) { const m = V.wm; if (!m.defines || m.defines.RAYS === undefined) return; const n = Math.max(1, OPT.val('refl')); if (m.defines.RAYS !== n) { m.defines.RAYS = n; m.needsUpdate = true; } },
  bloom: ({ post }) => { post.g.bloom.value = .052 * OPT.num('bloom'); }, rays: ({ post }) => { post.on.rays = OPT.val('rays') > 0; post.rayK = OPT.num('rays'); }, glow: ({ post }) => { post.on.glow = OPT.val('glow') > 0; post.glowK = OPT.num('glow'); },
  sky: ({ V }) => { V.fall.k = OPT.num('sky'); }, bright: ({ post }) => { post.g.uB.value = OPT.num('bright'); }, contrast: ({ post }) => { post.g.uC.value = OPT.num('contrast'); }, color: ({ post }) => { post.g.uS.value = OPT.num('color'); },
  sharp: ({ post }) => { post.g.sharp.value = .40 * OPT.num('sharp'); }, grain: ({ post }) => { post.g.grain.value = .034 * OPT.num('grain'); }, cb: ({ post }) => { post.g.cb.value = OPT.val('cb'); },
  hivis() { const P = window.Pop, on = OPT.val('hivis'); U.uHi.value = on; if (!P) return; P.look.line = on ? 4.2 : P.look.line0; P.look.rim = on ? 3.4 : P.look.rim0; if (on) P.lines = 1; }, view: ({ V }) => { V.view = OPT.val('view'); }
};
/* Auto may thin the meadow a little on a slow machine. It only does so between places. */
const bias = () => { const A = OPT.api; return A && A.auto ? 1 + Math.min(0, A.bias) * .4 : 1; };
OPT.frame = () => { const L = OPT.live(); if (!L.V) return; if (OPT.first) { OPT.first = false; for (const k in AP) OPT.dirty.add(k); } if (!OPT.dirty.size) return; for (const k of [...OPT.dirty]) { OPT.dirty.delete(k); if (AP[k]) try { AP[k](L); } catch (e) { console.warn('setting', k, e); } } };

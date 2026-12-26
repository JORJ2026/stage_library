/* The stitched title. A sewing table seen from above with a hoop in the middle: the needle sews round it while the game
   loads, each game has its own sewn picture, and choosing one takes you in through the hoop. The pictures are in art/sew/.
   Produced by Jack Orville Rose Jr */
(() => {
  'use strict';
  const RI = 3.06, DISC = 6.75, $ = id => document.getElementById(id), el = $('hoop'), A = $('hp-a'), B = $('hp-b'), over = $('hp-over'), ring = $('hp-ring'), sign = $('hp-sign'), ndl = $('hp-ndl'), say = $('hp-say'), world = $('c');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, wait = ms => new Promise(r => setTimeout(r, ms)), frames = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); });
  let calm = false; try { const q = matchMedia('(prefers-reduced-motion: reduce)'); calm = q.matches; q.addEventListener('change', e => { calm = e.matches; }); } catch (e) { }
  const TEST = /[?&]test(&|$)/.test(location.search) && !/[?&]hoop/.test(location.search), pics = {};
  const pic = s => pics[s] || (pics[s] = new Promise(ok => { const i = new Image(); i.onload = () => ok(1); i.onerror = () => { delete pics[s]; ok(0); }; i.src = s; }));
  let u = 1, P = 1, lens = 0, show = 1, want = 0, sewn = 0, busy = false, src = '';
  const size = () => {
    const vw = innerWidth, vh = innerHeight, tall = vw / vh < .8, W = tall ? 9 : 16, H = tall ? 16 : 9; u = Math.max(vw / W, vh / H);
    const s = 'art/sew/' + (tall ? 'tall' : Math.max(vw, vh) * Math.min(2, devicePixelRatio || 1) > 1800 ? 'table-4k' : 'table') + '.webp'; if (s !== src) { src = s; pic(s).then(() => { A.src = B.src = s; el.classList.add('on'); }); }
    for (const q of [A, B]) { q.style.width = W * u + 'px'; q.style.height = H * u + 'px'; } over.style.width = over.style.height = DISC * u + 'px';
    const r = RI * u; A.style.webkitMaskImage = A.style.maskImage = `radial-gradient(circle at center,transparent ${r - 1}px,#000 ${r + 1}px)`; B.style.clipPath = `circle(${r + 2}px at center)`; document.documentElement.style.setProperty('--hr', 3.5 * u + 'px'); draw();
  };
  // P: 0 = in the world, 1 = the hoop lies on the table. lens: how much of the world still shows in it
  function draw() {
    const idle = P <= 0 && !busy; el.style.visibility = idle ? 'hidden' : 'visible'; if (idle) { world.style.transform = ''; return; }
    const R1 = RI * u, R0 = Math.hypot(innerWidth, innerHeight) / 2 * 1.04, e = calm ? 1 : io(P), R = Math.exp(Math.log(R0) + (Math.log(R1) - Math.log(R0)) * e), k = R / R1, t = `translate(-50%,-50%) scale(${k.toFixed(5)})`;
    A.style.transform = B.style.transform = over.style.transform = t; A.style.opacity = calm ? 1 - lens : 1; B.style.opacity = 1 - lens; sign.style.opacity = show; ring.style.opacity = ndl.style.opacity = Math.max(show, 1 - lens);
    world.style.transform = calm || lens <= 0 ? '' : `scale(${(1 + (Math.min(1, R1 * 2.25 / Math.min(innerWidth, innerHeight)) - 1) * e).toFixed(5)})`;
  }
  const run = (ms, f) => new Promise(ok => { const t0 = performance.now(); const go = t => { const q = clamp((t - t0) / ms); f(q); draw(); if (q < 1) requestAnimationFrame(go); else ok(); }; requestAnimationFrame(go); });
  const setSign = async n => { const s = 'art/sew/' + n + '.webp'; if (!await pic(s)) return; sign.src = s; try { await sign.decode(); } catch (e) { } };
  const stitch = () => { ring.style.webkitMaskImage = ring.style.maskImage = 'none'; el.classList.add('go'); };
  // while the game itself loads, the needle sews the ring
  const spin = () => { if (!el.classList.contains('boot')) return; sewn += (want - sewn) * .1; if (want === 1 && sewn > .99) sewn = 1; const a = sewn * 360; ring.style.webkitMaskImage = ring.style.maskImage = sewn >= 1 ? 'none' : `conic-gradient(#000 ${a}deg,transparent ${a + .5}deg)`; ndl.style.transform = `rotate(${a}deg)`; if (sewn < 1) requestAnimationFrame(spin); };
  const Hoop = window.Hoop = {
    off: TEST,
    get busy() { return busy; }, get up() { return P > .3; },
    progress(k, t) { want = Math.max(want, clamp(k)); if (t) say.textContent = t; },
    // the first page: the logo, and a line asking for a press
    async splash(t) { want = 1; say.textContent = t; el.classList.add('ask'); await new Promise(ok => { const l = ['keydown', 'pointerup']; const f = e => { if (e.type === 'keydown') e.preventDefault(); e.stopPropagation(); l.forEach(q => removeEventListener(q, f, true)); clearInterval(pad); ok(); }; l.forEach(q => addEventListener(q, f, true)); let was = true; const pad = setInterval(() => { try { const on = [...navigator.getGamepads()].some(p => p && p.buttons.some(b => b.pressed)); if (on && !was) f({ type: 'pad', stopPropagation() { } }); was = on; } catch (e) { } }, 40); }); el.classList.remove('boot', 'ask'); ring.style.webkitMaskImage = ring.style.maskImage = 'none'; },
    // the hoop stays on the table and a picture is sewn in it
    async table(n) { el.classList.remove('boot'); el.classList.add('title'); P = 1; lens = 0; busy = false; stitch(); const id = this.n = (this.n || 0) + 1; if (show > 0 && sign.src.indexOf('/' + n + '.webp') < 0) await run(90, q => { show = 1 - q; }); if (id !== this.n) return; await setSign(n); if (id !== this.n) return; await run(160, q => { show = q; }); },
    // go somewhere. work() loads it and ready() says when it can be shown
    async cut(n, work, ready) {
      if (TEST || busy) { work(); return; } busy = true; el.classList.remove('title', 'boot'); el.classList.add('cut'); say.textContent = '';
      try {
        if (P < .5) { show = 0; lens = 1; stitch(); setSign(n); await run(calm ? 160 : 430, q => { P = q; }); P = 1; await run(140, q => { lens = 1 - q; }); await setSign(n); await run(150, q => { show = q; }); } else if (sign.src.indexOf('/' + n + '.webp') < 0) { await run(100, q => { show = 1 - q; }); await setSign(n); await run(150, q => { show = q; }); }
        await frames(2); const t0 = performance.now(); work(); await frames(2); while (performance.now() - t0 < 9000 && ready && !ready()) await wait(40); const left = 650 - (performance.now() - t0); if (left > 0) await wait(left);
        await run(120, q => { show = 1 - q; }); await run(170, q => { lens = q; }); await run(calm ? 160 : 460, q => { P = 1 - q; });
      } finally { P = 0; lens = 1; show = 1; busy = false; el.classList.remove('cut', 'go'); draw(); }
    },
    // put it away at once, for screens that need the 3D view behind them
    drop() { this.n = (this.n || 0) + 1; el.classList.remove('title', 'go'); P = 0; lens = 1; show = 1; draw(); },
    preload(l) { (async () => { for (const n of l) await pic('art/sew/' + n + '.webp'); })(); }
  };
  if (TEST) { P = 0; el.remove(); return; }
  // if the game cannot start, say why instead of leaving the needle still
  const gl = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } };
  const fail = m => { if (!el.classList.contains('boot') || el.classList.contains('ask') || want > .1) return; say.textContent = gl() ? 'The game could not start. Reload the page to try again.' : 'This browser has no 3D graphics (WebGL 2) switched on, and the game needs them.'; };
  addEventListener('error', e => { if (e.target === window || e.target?.tagName === 'SCRIPT') fail(); }, true); addEventListener('unhandledrejection', fail);
  addEventListener('resize', size); size(); requestAnimationFrame(spin);
})();

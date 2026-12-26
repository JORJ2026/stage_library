/* Plush Valley Beta: the first page. Five cloth samples on the sewing table, one for each graphics level. Nothing large is fetched until one is picked.
   Produced by Jack Orville Rose Jr. */
(function () {
  'use strict';
  const O = window.PVOPT, disk = window.PVDISK, $ = id => document.getElementById(id), page = window.LoadPage;
  /* measured: megabytes fetched from the choice to the title screen */
  const MB = window.PVSIZES || {};
  const CARDS = [
    { id: 'low', name: 'Quick', look: 'Chunky stitches, simple light. Opens fastest.', on: 'Any phone, tablet or older laptop', n: 13 },
    { id: 'medium', name: 'Medium', look: 'Soft fur, sun rays and clear water.', on: 'Most laptops and newer tablets', n: 21 },
    { id: 'high', name: 'High', look: 'Thick fur, long soft shadows, deep meadows.', on: 'Computers with a graphics card', n: 34 },
    { id: 'ultra', name: '4K Ultra', look: 'Every hair, leaf and reflection.', on: 'Strong gaming computers and 4K screens', n: 58 },
    { id: 'auto', name: 'Auto', look: 'Picks a level and trims it if things slow down.', on: 'When you are not sure', n: 0 }
  ];
  /* ---------- what is this device? ---------- */
  const dev = { gl2: false, max: 0, gpu: '', soft: false };
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false }); if (g) { dev.gl2 = true; dev.max = g.getParameter(g.MAX_TEXTURE_SIZE); const e = g.getExtension('WEBGL_debug_renderer_info'); dev.gpu = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; dev.soft = /SwiftShader|llvmpipe|Basic Render|Software/i.test(dev.gpu); const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } } catch (e) { /* no 3D */ }
  const mob = O.touch || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 4, weak = /Intel|UHD|Iris|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d/i.test(dev.gpu) && !/Arc/i.test(dev.gpu), strong = /RTX|RX [67]\d\d\d|RX 9\d|Arc|M[1-9] (Pro|Max|Ultra)/i.test(dev.gpu), apple = /Apple/i.test(dev.gpu) && !mob, px = Math.max(innerWidth, innerHeight) * (devicePixelRatio || 1);
  let best = !dev.gl2 || dev.soft || dev.max < 4096 ? 'low' : mob ? (mem >= 6 && cores >= 6 && !O.phone ? 'medium' : 'low') : strong ? (px > 2600 ? 'ultra' : 'high') : weak || mem < 8 ? 'medium' : apple ? 'high' : 'high';
  const why = id => { if (!dev.gl2) return id === 'low' || id === 'auto' ? '' : 'Needs WebGL 2, which this browser does not have'; if ((id === 'high' || id === 'ultra') && dev.max < 8192) return 'This device cannot hold pictures that large'; if (id === 'ultra' && mob) return 'Too much for a phone or tablet'; return ''; };
  /* ---------- did the last start work? ---------- */
  const stuck = disk.get('plushbeta-starting'), last = disk.get('plushbeta-level'), lostGl = disk.get('plushbeta-lost'); let note = '';
  if (lostGl) { note = 'The graphics stopped last time, so Quick is picked for you. Your farm is safe.'; best = 'low'; } else if (stuck) { note = 'The last start did not finish, so Quick is picked for you.'; best = 'low'; } disk.del('plushbeta-lost'); disk.del('plushbeta-starting');
  const q = new URLSearchParams(location.search), forced = q.get('gfx');

  /* ---------- the samples: one turnip in cross-stitch, finer and finer ---------- */
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), H = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function turnip(x, y) { // colour at 0..1, 0..1, or null for bare cloth
    const dx = (x - .5) / .29, dy = (y - .61) / .25, r = Math.hypot(dx, dy * (dy > 0 ? .92 : 1.08)); if (r < 1 && !(y > .84)) { const t = Math.min(1, Math.max(0, (y - .40) / .30)), l = 1 - Math.max(0, dx * .55 + dy * .42) * .5 + Math.max(0, -dx - dy) * .10, c = mixc([168, 72, 160], [250, 240, 246], t * t * (3 - 2 * t)); return c.map(v => Math.min(255, v * l)); }
    if (Math.abs(x - .5 - Math.sin(y * 16) * .015) < .028 * (1 - (y - .84) / .12) + .004 && y > .8 && y < .96) return [226, 200, 216];
    for (const [a, len, w] of [[-.62, .34, .085], [0, .40, .095], [.62, .34, .085]]) { const X = x - .5, Y = .40 - y, u = (X * Math.sin(a) + Y * Math.cos(a)) / len, v = X * Math.cos(a) - Y * Math.sin(a); if (u > 0 && u < 1) { const ww = w * Math.sin(Math.min(1, u * 1.08) * Math.PI) ** .7; if (Math.abs(v) < ww) { const rib = Math.abs(v) < .010 ? 1.28 : 1, l = (.78 + .34 * u) * rib * (v < 0 ? 1.08 : .92); return [84 * l, 158 * l, 66 * l]; } } }
    return null;
  }
  function sew(cv, n) {
    const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth * d | 0, Ht = cv.clientHeight * d | 0; if (!W || !Ht) return; cv.width = W; cv.height = Ht; const g = cv.getContext('2d'), auto = !n; const S = Math.min(W, Ht), ox = (W - S) / 2, oy = (Ht - S) / 2;
    const cell = (i, j, s, m) => { const x = (i + .5) / m, y = (j + .5) / m, c = turnip(x, y); if (!c) return; const X = ox + x * S, Y = oy + y * S, r = s * .5, k = .90 + H(i, j) * .2, css = f => 'rgb(' + c.map(v => Math.max(0, Math.min(255, v * f * k)) | 0).join() + ')'; g.lineCap = 'round'; g.lineWidth = s * .42; if (s > 2.6 * d) { g.strokeStyle = 'rgba(50,20,30,.30)'; g.beginPath(); g.moveTo(X - r + s * .08, Y - r + s * .16); g.lineTo(X + r + s * .08, Y + r + s * .16); g.stroke(); } g.strokeStyle = css(.80); g.beginPath(); g.moveTo(X - r, Y - r); g.lineTo(X + r, Y + r); g.stroke(); g.strokeStyle = css(1.06); g.beginPath(); g.moveTo(X + r, Y - r); g.lineTo(X - r, Y + r); g.stroke(); };
    if (auto) { for (const [m, a, b] of [[13, 0, .34], [28, .34, .67], [58, .67, 1.01]]) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const x = (i + .5) / m; if (x >= a && x < b) cell(i, j, S / m, m); } }
    else for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) cell(i, j, S / n, n);
  }

  /* ---------- the page ---------- */
  let at = 0, ask = O.val('ask') ? 1 : 0, open = false, input = O.touch ? 'touch' : 'kb', ctx = null;
  const row = () => [...document.querySelectorAll('#pick .sw')];
  function build() {
    const p = document.createElement('div'); p.id = 'pick'; p.innerHTML = `<div class="hd"><b>Graphics</b><span>${note || 'Pick a sample. You can change it later in Settings.'}</span></div><div class="row" role="radiogroup" aria-label="Graphics level">${CARDS.map((c, i) => { const no = why(c.id), mb = MB[c.id === 'auto' ? best : c.id]; return `<button class="sw s${i}${no ? ' no' : ''}" data-i="${i}" role="radio" aria-checked="false"${no ? ' aria-disabled="true"' : ''}><i class="pin"></i>${c.id === (note ? 'low' : best) ? '<em>Recommended</em>' : ''}<canvas></canvas><b>${c.name}</b><span>${no || c.look}</span><small>${no ? '' : c.on}${!no && mb ? '<u>' + mb + ' MB</u>' : ''}</small></button>`; }).join('')}</div><div class="ft"><button class="ask" id="pick-ask" aria-pressed="false"><i></i><span>Don't ask again</span></button><div class="how" id="pick-how"></div></div>`;
    document.body.appendChild(p); document.documentElement.classList.add('picking'); open = true;
    const want = note ? 'low' : (last && !why(last) ? last : best); at = Math.max(0, CARDS.findIndex(c => c.id === want));
    row().forEach((b, i) => { b.addEventListener('click', e => { e.preventDefault(); if (input !== 'touch') input = 'mouse'; go(i); }); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { input = 'mouse'; focus(i); } }); }); $('pick-ask').addEventListener('click', () => { focus(9); flip(); });
    paint(); focus(at); addEventListener('resize', paint); addEventListener('keydown', key, true); addEventListener('pointerdown', e => { input = e.pointerType === 'touch' ? 'touch' : 'mouse'; hint(); }, true); requestAnimationFrame(pads);
  }
  const paint = () => { if (!open) return; document.querySelectorAll('#pick canvas').forEach((c, i) => sew(c, CARDS[i].n)); };
  const hint = () => { const k = { kb: '<kbd>&larr;</kbd><kbd>&rarr;</kbd> Move <kbd>Enter</kbd> Start', pad: '<kbd class="o">&#10010;</kbd> Move <kbd class="o">A</kbd> Start', mouse: 'Click a sample to start', touch: 'Tap a sample to start' }[input]; const e = $('pick-how'); if (e && e.dataset.k !== input) { e.dataset.k = input; e.innerHTML = k; } };
  function focus(i) { at = i; row().forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', k === i ? 'true' : 'false'); }); const a = $('pick-ask'); a.classList.toggle('on', i === 9); a.classList.toggle('yes', !ask); a.setAttribute('aria-pressed', !ask ? 'true' : 'false'); const el = i === 9 ? a : row()[i]; if (el && el.scrollIntoView && matchMedia('(orientation:portrait)').matches) el.scrollIntoView({ block: 'nearest' }); hint(); tick(); }
  const flip = () => { ask = ask ? 0 : 1; O.set('ask', ask); focus(at); };
  let lastRow = 0; const move = (dx, dy) => { if (dy > 0 && at !== 9 && !matchMedia('(orientation:portrait)').matches) { lastRow = at; return focus(9); } if (at === 9) { if (dy < 0 || dx) focus(matchMedia('(orientation:portrait)').matches ? 4 : lastRow); return; } const d = dx || dy; if (matchMedia('(orientation:portrait)').matches && at === 4 && d > 0) return focus(9); focus((at + d + CARDS.length) % CARDS.length); };
  function key(e) { if (!open || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; input = 'kb'; let used = true; if (k === 'ArrowLeft' || k === 'KeyA') move(-1, 0); else if (k === 'ArrowRight' || k === 'KeyD') move(1, 0); else if (k === 'ArrowUp' || k === 'KeyW') move(0, -1); else if (k === 'ArrowDown' || k === 'KeyS') move(0, 1); else if ((k === 'Enter' || k === 'NumpadEnter' || k === 'Space') && !e.repeat) at === 9 ? flip() : go(at); else if (/^Digit[1-5]$/.test(k)) focus(+k[5] - 1); else used = false; hint(); if (used) { e.preventDefault(); e.stopImmediatePropagation(); } }
  /* a controller: the press that wakes it does not choose */
  const seen = {}; let hold = 0; function pads(t) { if (!open) return; requestAnimationFrame(pads); let L = []; try { L = [...navigator.getGamepads()].filter(Boolean); } catch (e) { return; } for (const g of L) { const s = seen[g.index] || (seen[g.index] = { ready: false, a: true, b: true }), dn = i => !!(g.buttons[i] && g.buttons[i].pressed), any = g.buttons.some(b => b.pressed); if (!s.ready) { if (!any) s.ready = true; continue; } const ax = g.axes[0] || 0, ay = g.axes[1] || 0, x = dn(14) || ax < -.6 ? -1 : dn(15) || ax > .6 ? 1 : 0, y = dn(12) || ay < -.6 ? -1 : dn(13) || ay > .6 ? 1 : 0; if (x || y) { if (input !== 'pad') { input = 'pad'; hint(); } if (!s.dir || t > hold) { hold = t + (s.dir ? 130 : 380); s.dir = 1; move(x, y); } } else s.dir = 0; const a = dn(0) || dn(9); if (a && !s.a) { input = 'pad'; s.a = a; if (at === 9) flip(); else { go(at); return; } } s.a = a; } }
  /* sound begins with the very press that picks a level */
  function wake() { if (ctx) return; try { const A = window.AudioContext || window.webkitAudioContext; if (A) { ctx = window.PVAUDIO = new A(); if (ctx.resume) ctx.resume().catch(() => { }); } } catch (e) { /* silent */ } }
  function tick(f = 880) { if (!ctx || ctx.state !== 'running') return; const v = O.val('mute') ? 0 : O.num('master') * O.num('menu') * .05; if (!v) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + .08); }
  function go(i) { const c = CARDS[i]; if (!c || !open) return; if (why(c.id)) { focus(i); const b = row()[i]; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } wake(); setTimeout(() => tick(1320), 30); focus(i); open = false; removeEventListener('keydown', key, true); const p = $('pick'); p.classList.add('gone'); document.documentElement.classList.remove('picking'); setTimeout(() => p.remove(), 420); load(c.id, true); }

  /* ---------- fetching the valley ---------- */
  const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.body.appendChild(s); });
  const twice = async f => { try { return await f(); } catch (e) { await new Promise(r => setTimeout(r, 1200)); return f(); } };
  const lines = ['Unpacking the valley', 'Rolling out the grass', 'Planting the trees', 'Brushing the fur', 'Lighting the lamps'];
  async function load(id, asked) {
    disk.set('plushbeta-level', id); disk.set('plushbeta-starting', '1'); window.PVGFX = { tier: id === 'auto' ? best : id, auto: id === 'auto', device: dev }; if (window.Pop) { Pop.look.line0 = Pop.look.line; Pop.look.rim0 = Pop.look.rim; }
    const back = $('lp-back'); if (back && asked) { back.hidden = false; back.onclick = e => { e.stopPropagation(); disk.del('plushbeta-starting'); location.reload(); }; }
    let shown = 0, total = 78; page.say(lines[0]); const code = twice(() => import('../gfx/main.js')); const game = fetch('game.js').then(r => r.blob()).catch(() => null); /* warms the cache while the pictures come in */
    try { await code; await PV3D.start($('gl'), (d, n) => { const k = n ? d / Math.max(n, total) : 0; shown = Math.max(shown, k); page.progress(Math.min(.96, shown)); page.say(lines[Math.min(lines.length - 1, Math.floor(shown * lines.length))]); }); PV3D.started = true; }
    catch (e) { console.warn('3D is not available here:', e); if (window.PV3D) PV3D.failed = e; page.say(dev.gl2 ? 'The 3D view could not start, so the original drawings will be used' : 'This browser has no WebGL 2, so the original drawings will be used'); await new Promise(r => setTimeout(r, 1800)); }
    await game; await twice(() => add('game.js')); for (const f of window.PVPARTS || []) await twice(() => add(f)); await add('mobile-mode.js'); if (back) back.hidden = true;
  }
  window.PVSTART = { dev, best, CARDS, choose: () => { disk.set('plushbeta-pick', '1'); location.reload(); }, ready: () => disk.del('plushbeta-starting') };
  const force = disk.get('plushbeta-pick'); disk.del('plushbeta-pick');
  if (forced) load(['low', 'medium', 'high', 'ultra', 'auto'].includes(forced) ? forced : 'high'); else if (!ask && last && !force && !note && !why(last)) load(last); else build();
})();

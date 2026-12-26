/* GameKit: the pause menu every game here shares. Produced by Jack Orville Rose Jr.
   <script src="../shared/gamekit.js" data-game="my-game"></script>   First script in <head>, before anything else.

   What it gives a game without touching the game's own code:
   - A pause menu that really stops the game: animation frames, timers, the clock, Web Audio, music and video.
   - Sound settings and graphics settings that work on whatever the game plays and draws.
   - A PIN pad. 1019 opens every level. What that means for each game is in unlocks.js.
   - Thumb controls with one layout for iPhone and another for iPad, for games that listen to the keyboard.
   - Controller settings, and a menu that works with a controller.

   Attributes, all optional:
   data-game    the game's folder name
   data-kind    "app" leaves the clock alone (music tools, editors)
   data-esc     "1" lets Esc and the Start button open this menu (games with no pause menu of their own)
   data-move    "arrows", "wasd" or "sides" (left and right arrows only): what the thumb stick presses
   data-btn     "Jump:Space,Use:KeyE": what the thumb buttons press
   data-touch   "kit" shows the thumb controls by themselves on phones and tablets
   data-hide    the game's own touch controls (a CSS selector), put away while the thumb controls are showing
   data-pad     "Space,KeyE,KeyR,KeyF": the keys that A, B, X and Y press, for games with no controller support
   data-levels  "open" (nothing was ever locked) or "story" (no list of levels): what the PIN page says
   data-step    the longest jump in time one frame may make, in milliseconds (250)
   data-look    default graphics settings for this game, such as "gamma:12,glow:10"

   Open it: the small button on the edge of the screen, F1 or ` on a keyboard, or hold Start on a controller. */
(() => {
  'use strict';
  if (window.GameKit) return;
  const D = (document.currentScript && document.currentScript.dataset) || {}, here = document.currentScript ? document.currentScript.src : location.href;
  const ID = D.game || (location.pathname.match(/\/games\/([^/]+)/) || [])[1] || 'game', APP = D.kind === 'app', PIN = '1019';
  let LS = null; try { LS = window.localStorage; } catch (e) { } // kept from the start: some games put their own in its place later
  const store = { get(k) { try { return LS.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? LS.removeItem(k) : LS.setItem(k, v); } catch (e) { } } };
  const parse = s => { try { return JSON.parse(s) || {}; } catch (e) { return {}; } };
  let boss = null; try { if (parent !== window && parent.GameKit && parent.GameKit.join) boss = parent.GameKit; } catch (e) { }

  /* ---------- settings ---------- */
  const pct = v => v + '%', db = v => (v > 0 ? '+' : '') + v + ' dB', hz = v => v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + ' kHz' : v + ' Hz', signed = v => (v > 0 ? '+' : '') + v;
  const S = (k, name, min, max, step, def, fmt, note) => ({ k, name, min, max, step, def, fmt: fmt || pct, note, t: 's' }), T = (k, name, def, note) => ({ k, name, def, note, t: 't' }), C = (k, name, opts, def, note) => ({ k, name, opts, def, note, t: 'c' });
  const SOUND = [
    S('master', 'Master volume', 0, 150, 5, 100), T('mute', 'Mute everything', false),
    S('fx', 'Game sound', 0, 150, 5, 100, pct, 'Effects, voices and music the game makes itself'), S('music', 'Recorded music', 0, 100, 5, 100, pct, 'Music and sound played from files'),
    C('speaker', 'Listening on', [['any', 'Anything'], ['phones', 'Headphones'], ['phone', 'Phone speaker'], ['laptop', 'Laptop'], ['tv', 'TV']], 'any'),
    S('bass', 'Bass', -12, 12, 1, 0, db), S('body', 'Low middle', -12, 12, 1, 0, db), S('mid', 'Middle', -12, 12, 1, 0, db, 'Voices sit here'), S('treble', 'Treble', -12, 12, 1, 0, db), S('air', 'Sparkle', -12, 12, 1, 0, db),
    S('lowcut', 'Cut rumble below', 20, 400, 20, 20, v => v <= 20 ? 'Off' : hz(v)), S('highcut', 'Cut hiss above', 2000, 20000, 500, 20000, v => v >= 20000 ? 'Off' : hz(v)),
    S('width', 'Stereo width', 0, 200, 10, 100), S('balance', 'Balance', -100, 100, 10, 0, v => v ? Math.abs(v) + '% ' + (v < 0 ? 'left' : 'right') : 'Centre'), T('mono', 'Mono', false, 'Both ears hear everything'),
    S('reverb', 'Reverb', 0, 100, 5, 0), C('room', 'Room', [['small', 'Small'], ['hall', 'Hall'], ['cave', 'Cave']], 'hall', 'What the reverb sounds like'), S('echo', 'Echo', 0, 100, 5, 0), S('tube', 'Tube warmth', 0, 100, 5, 0),
    T('night', 'Night mode', false, 'Quiet parts up, loud parts down'), T('guard', 'Loud sound guard', false, 'Stops sudden peaks'), T('away', 'Mute when I leave the tab', false), T('silent', 'Play when the iPhone is on silent', false), T('clicks', 'Menu sounds', true)
  ];
  const LOOKS = { game: {}, vivid: { sat: 125, contrast: 108, glow: 12 }, soft: { contrast: 92, gamma: 14, glow: 18, warm: 10 }, cinema: { contrast: 108, sat: 92, vignette: 35, grain: 14, shape: '21:9' }, night: { bright: 82, warm: 38, gamma: 10 }, tube: { scan: 40, vignette: 30, glow: 22, sat: 112 } };
  const LOOK = [
    C('look', 'Look', [['game', 'As made'], ['vivid', 'Vivid'], ['soft', 'Soft'], ['cinema', 'Cinema'], ['night', 'Night'], ['tube', 'Old tube TV']], 'game', 'Sets several of the settings below at once'),
    S('scale', 'Picture detail', 40, 200, 10, 100, pct, 'Lower is faster. Some games need a restart'), C('fps', 'Frame rate limit', [[0, 'None'], [30, '30'], [45, '45'], [60, '60'], [90, '90'], [120, '120']], 0), T('auto', 'Lower the picture when it gets slow', false), T('meter', 'Show the frame rate', false),
    S('bright', 'Brightness', 40, 160, 2, 100), S('gamma', 'Shadow detail', -60, 60, 2, 0, signed, 'Lifts or deepens dark places'), S('contrast', 'Contrast', 60, 150, 2, 100), S('sat', 'Colour strength', 0, 200, 5, 100), S('hue', 'Colour shift', -180, 180, 5, 0, v => signed(v) + '°'), S('warm', 'Warmth', -60, 60, 2, 0, signed, 'Cooler or warmer light'),
    S('glow', 'Glow', 0, 60, 2, 0, pct, 'Light spills from bright things'), S('glowsize', 'Glow size', 4, 40, 2, 14, v => v + ' px'), S('sharp', 'Sharpen edges', 0, 100, 5, 0), S('vignette', 'Dark corners', 0, 100, 5, 0), S('grain', 'Film grain', 0, 60, 2, 0), S('scan', 'Scanlines', 0, 80, 5, 0),
    C('shape', 'Picture shape', [['full', 'Full'], ['21:9', '21:9'], ['16:9', '16:9'], ['4:3', '4:3']], 'full'), C('pixel', 'Pixels', [['auto', 'As made'], ['smooth', 'Smooth'], ['crisp', 'Crisp']], 'auto'), C('vision', 'Colour vision', [['off', 'Standard'], ['protan', 'Red-weak'], ['deutan', 'Green-weak'], ['tritan', 'Blue-weak']], 'off'),
    T('still', 'Less motion', false, 'Restart to apply everywhere'), C('aa', 'Smooth edges', [['auto', 'As made'], ['on', 'On'], ['off', 'Off']], 'auto', 'Restart to apply. 3D games only'), C('aniso', 'Ground texture detail', [['auto', 'As made'], ['max', 'Highest'], ['off', 'Lowest']], 'auto', 'Restart to apply. 3D games only'), C('gpu', 'Graphics chip', [['auto', 'As made'], ['high', 'Fastest'], ['low', 'Save battery']], 'auto', 'Restart to apply. 3D games only')
  ];
  const HANDS = [
    C('touch', 'Thumb controls', [['auto', D.touch === 'kit' ? 'Automatic' : 'The game’s own'], ['iphone', 'iPhone layout'], ['ipad', 'iPad layout'], ['off', 'Off']], 'auto', 'iPhone sits low in the corners. iPad sits higher, at the sides'),
    S('tsize', 'Thumb control size', 70, 150, 5, 100, pct, 'On an iPad they start out bigger and higher up'), S('talpha', 'Thumb control visibility', 20, 100, 5, 70), T('lefty', 'Swap thumb sides', false), S('buzz', 'Vibration', 0, 100, 10, 100),
    S('dead', 'Stick dead zone', 0, 50, 5, 0, v => v ? v + '%' : 'As made', 'Raise it if a stick drifts'), S('aim', 'Stick speed', 40, 160, 10, 100), T('inverty', 'Flip right stick up and down', false), T('swapab', 'Swap A with B, and X with Y', false, 'For Nintendo controllers'),
    C('tab', 'Menu button', [['right', 'Right edge'], ['left', 'Left edge'], ['hide', 'Hidden']], 'right', 'Hidden still leaves F1, ` and holding Start')
  ];
  const ALL = [...SOUND, ...LOOK, ...HANDS], DEF = {}; for (const s of ALL) DEF[s.k] = s.def;
  const made = {}; for (const p of (D.look || '').split(',')) { const [k, v] = p.split(':'); if (k && v !== undefined) made[k.trim()] = isNaN(+v) ? v : +v; }
  const KEY = 'gamekit:' + ID; let set;
  const load = () => { set = Object.assign({}, DEF, made, parse(store.get('gamekit:all')), parse(store.get(KEY))); for (const s of ALL) if (s.t === 's' && !(set[s.k] >= s.min && set[s.k] <= s.max)) set[s.k] = s.def; }; load();
  const KEEP = ['look', 'scale', 'fps', 'auto', 'meter', 'aa', 'aniso', 'gpu', 'pixel', 'vision', 'still'];
  const give = (k, v) => { set[k] = v; if (k !== 'look') return; for (const q of LOOK) if (!KEEP.includes(q.k)) set[q.k] = q.k in made && v === 'game' ? made[q.k] : q.def; Object.assign(set, LOOKS[v]); };
  const save = () => { const o = {}, base = Object.assign({}, DEF, made, parse(store.get('gamekit:all'))); for (const k in DEF) if (set[k] !== base[k]) o[k] = set[k]; store.set(KEY, Object.keys(o).length ? JSON.stringify(o) : null); };

  /* ---------- PIN: put the levels open before the game reads its save ---------- */
  const pinned = () => store.get('gamekit:pin:' + ID) === '1';
  const unlockTools = { get: k => { const v = store.get(k); try { return v == null ? null : JSON.parse(v); } catch (e) { return v; } }, raw: store.get, set(k, v) { const bk = 'gamekit:before:' + ID, b = parse(store.get(bk)); if (!(k in b)) { b[k] = store.get(k); store.set(bk, JSON.stringify(b)); } store.set(k, typeof v === 'string' ? v : JSON.stringify(v)); }, patch(k, f, fresh) { const v = this.get(k), o = v && typeof v === 'object' ? v : fresh; if (o === undefined) return; const r = f(o); this.set(k, r === undefined ? o : r); }, range: (n, a = 0) => Array.from({ length: n }, (_, i) => i + a), keys(re) { const o = []; try { for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (re.test(k)) o.push(k); } } catch (e) { } return o; } };
  const applyUnlock = () => { const u = (window.GameKitUnlocks || {})[ID]; if (typeof u === 'function') try { u(unlockTools); } catch (e) { console.warn('GameKit unlock:', e); } const go = store.get('gamekit:goto:' + ID), L = (window.GameKitLevels || {})[ID]; if (go !== null && L) { store.set('gamekit:goto:' + ID, null); try { L.set(unlockTools, +go); } catch (e) { console.warn('GameKit level:', e); } } };
  window.GK_ALL = pinned();
  if (window.GK_ALL) { window.__gkUnlock = applyUnlock; if (document.readyState === 'loading') document.write('<script src="' + new URL('unlocks.js', here).href + '"><\/script><script>__gkUnlock()<\/script>'); }

  /* ---------- time: one queue for animation frames, so the game can be stopped, capped and kept from jumping ---------- */
  const raf0 = window.requestAnimationFrame.bind(window), now0 = performance.now.bind(performance), st0 = window.setTimeout.bind(window), si0 = window.setInterval.bind(window), ct0 = window.clearTimeout.bind(window), ci0 = window.clearInterval.bind(window);
  let q = [], rid = 1e6, running = false, frozen = false, frozeAt = 0, off = 0, lastV = 0, lastDraw = 0, batch = null; const STEP = +D.step || 250;
  const vnow = () => { const v = (frozen ? frozeAt : now0()) - off; return lastV = v > lastV ? v : lastV; };
  try { performance.now = vnow; } catch (e) { }
  const pump = () => { if (!running && !frozen && q.length) { running = true; raf0(flush); } };
  function flush(ts) {
    running = false; if (frozen) return;
    if (set.fps && ts - lastDraw < 1000 / set.fps - 2) return pump();
    const gap = ts - lastDraw; lastDraw = ts; tally(gap);
    let v = ts - off; if (!APP && lastV && v - lastV > STEP) { off += v - lastV - STEP; v = lastV + STEP; } // after a hitch the game moves on by a small step, so nothing jumps through a wall
    if (v > lastV) lastV = v; else v = lastV;
    batch = q; q = []; for (const j of batch) if (!j.off) try { j.f(v); } catch (e) { (window.reportError || console.error)(e); } batch = null;
  }
  window.requestAnimationFrame = f => { if (typeof f !== 'function') return raf0(f); q.push({ i: ++rid, f }); pump(); return rid; };
  window.cancelAnimationFrame = i => { for (const L of [q, batch || []]) for (const j of L) if (j.i === i) j.off = true; q = q.filter(j => !j.off); };
  const parked = new Map();
  window.setTimeout = function (f, ms, ...a) { if (typeof f !== 'function') return st0(f, ms, ...a); const id = st0(() => { if (frozen) parked.set(id, () => f(...a)); else f(...a); }, ms); return id; };
  window.setInterval = function (f, ms, ...a) { if (typeof f !== 'function') return si0(f, ms, ...a); return si0(() => { if (!frozen) f(...a); }, ms); };
  window.clearTimeout = id => { parked.delete(id); ct0(id); }; window.clearInterval = id => { parked.delete(id); ci0(id); };

  /* ---------- sound ---------- */
  const nets = [], conn0 = window.AudioNode && AudioNode.prototype.connect, disc0 = window.AudioNode && AudioNode.prototype.disconnect, AC = window.AudioContext || window.webkitAudioContext;
  const SPK = { any: [0, 0, 0, 0, 0], phones: [2, -1, 0, 1, 1], phone: [-8, 2, 3, 1, 0], laptop: [-3, 1, 2, 2, 1], tv: [2, 0, 3, 1, 0] };
  const ROOMS = { small: [.7, 4], hall: [2.2, 2.6], cave: [3.6, 1.8] };
  function impulse(ctx, room) { const [s, p] = ROOMS[room] || ROOMS.hall, n = Math.floor(ctx.sampleRate * s), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, p); } return b; }
  function net(ctx) { let n = nets.find(x => x.ctx === ctx); if (n) return n; const g = () => ctx.createGain(); n = { ctx, in: g(), out: g(), own: [] }; nets.push(n); wire(n); return n; }
  const level = () => set.mute || (set.away && document.hidden) ? 0 : set.master / 100;
  function wire(n) {
    const c = n.ctx, all = [n.in, n.out, ...n.own]; for (const x of all) try { disc0.call(x); } catch (e) { } n.own = [];
    const mk = x => { n.own.push(x); return x; }, to = (a, b) => { conn0.call(a, b); return b; }; let h = n.in;
    const bq = (type, f, gain, Q) => { const b = mk(c.createBiquadFilter()); b.type = type; b.frequency.value = Math.min(f, c.sampleRate / 2.1); if (gain != null) b.gain.value = gain; if (Q) b.Q.value = Q; h = to(h, b); };
    const sp = SPK[set.speaker] || SPK.any, eq = [set.bass + sp[0], set.body + sp[1], set.mid + sp[2], set.treble + sp[3], set.air + sp[4]];
    if (set.lowcut > 20) bq('highpass', set.lowcut); if (set.highcut < 20000) bq('lowpass', set.highcut);
    if (eq[0]) bq('lowshelf', 120, eq[0]); if (eq[1]) bq('peaking', 350, eq[1], .9); if (eq[2]) bq('peaking', 1400, eq[2], .9); if (eq[3]) bq('highshelf', 5000, eq[3]); if (eq[4]) bq('highshelf', 11000, eq[4]);
    if (set.tube) { const w = mk(c.createWaveShaper()), k = 1 + set.tube / 25, a = new Float32Array(1025), m = Math.tanh(k); for (let i = 0; i < 1025; i++) a[i] = Math.tanh(k * (i / 512 - 1)) / m; w.curve = a; h = to(h, w); const t = mk(c.createGain()); t.gain.value = 1 / (1 + set.tube / 90); h = to(h, t); }
    const wide = set.mono ? 0 : set.width / 100;
    if (wide !== 1) { // each side keeps its own sound and gives or takes some of the other's
      const up = mk(c.createGain()), sl = mk(c.createChannelSplitter(2)), mg = mk(c.createChannelMerger(2)), same = (1 + wide) / 2, other = (1 - wide) / 2; up.channelCount = 2; up.channelCountMode = 'explicit'; to(h, up); to(up, sl);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const g = mk(c.createGain()); g.gain.value = i === j ? same : other; conn0.call(sl, g, i); conn0.call(g, mg, 0, j); } h = mg;
    }
    if (set.balance && c.createStereoPanner) { const p = mk(c.createStereoPanner()); p.pan.value = set.balance / 100; h = to(h, p); }
    const dry = h, sum = set.reverb || set.echo ? mk(c.createGain()) : null;
    if (sum) { to(dry, sum); h = sum; }
    if (set.reverb) { const v = mk(c.createConvolver()), g = mk(c.createGain()); v.buffer = impulse(c, set.room); g.gain.value = set.reverb / 100 * .9; to(to(to(dry, v), g), sum); }
    if (set.echo) { const d = mk(c.createDelay(1)), f = mk(c.createGain()), g = mk(c.createGain()); d.delayTime.value = .27; f.gain.value = .18 + set.echo / 100 * .4; g.gain.value = set.echo / 100 * .7; to(dry, d); to(to(d, f), d); to(to(d, g), sum); }
    if (set.night) { const k = mk(c.createDynamicsCompressor()), g = mk(c.createGain()); k.threshold.value = -34; k.ratio.value = 6; k.attack.value = .005; k.release.value = .25; g.gain.value = 1.35; h = to(to(h, k), g); }
    if (set.guard) { const k = mk(c.createDynamicsCompressor()); k.threshold.value = -8; k.knee.value = 2; k.ratio.value = 20; k.attack.value = .001; k.release.value = .1; h = to(h, k); }
    to(h, n.out); conn0.call(n.out, c.destination); n.out.gain.value = level() * set.fx / 100;
  }
  if (conn0 && AC) {
    const live = d => d instanceof AudioDestinationNode && !(window.OfflineAudioContext && d.context instanceof OfflineAudioContext);
    AudioNode.prototype.connect = function (d, ...a) { if (d && live(d)) { try { conn0.call(this, net(d.context).in, a[0] || 0); return d; } catch (e) { } } return conn0.call(this, d, ...a); };
    AudioNode.prototype.disconnect = function (d, ...a) { if (d instanceof AudioNode && live(d)) { const n = nets.find(x => x.ctx === d.context); if (n) try { return disc0.call(this, n.in, ...a); } catch (e) { } } return d === undefined ? disc0.call(this) : disc0.call(this, d, ...a); };
    const res0 = AC.prototype.resume; AC.prototype.resume = function () { if (frozen) { const n = nets.find(x => x.ctx === this); if (n) n.woke = true; return Promise.resolve(); } return res0.call(this); }; AC.prototype.__resume = res0;
  }
  // music and video elements
  const P = window.HTMLMediaElement && HTMLMediaElement.prototype, els = new Set(), own = new WeakMap(), vol = P && Object.getOwnPropertyDescriptor(P, 'volume'), mut = P && Object.getOwnPropertyDescriptor(P, 'muted');
  const know = el => { if (!own.has(el)) { own.set(el, { v: vol.get.call(el), m: mut.get.call(el) }); els.add(new WeakRef(el)); } return own.get(el); };
  const loud = el => { const o = know(el), k = level() * set.music / 100; vol.set.call(el, Math.max(0, Math.min(1, o.v * k))); const m = o.m || k === 0; if (mut.get.call(el) !== m) mut.set.call(el, m); };
  if (P && vol && mut && window.WeakRef) {
    Object.defineProperty(P, 'volume', { configurable: true, enumerable: true, get() { return own.has(this) ? own.get(this).v : vol.get.call(this); }, set(v) { v = +v; if (!(v >= 0 && v <= 1)) return vol.set.call(this, v); know(this).v = v; loud(this); } });
    Object.defineProperty(P, 'muted', { configurable: true, enumerable: true, get() { return own.has(this) ? own.get(this).m : mut.get.call(this); }, set(v) { know(this).m = !!v; loud(this); } });
    const play0 = P.play; P.play = function () { loud(this); return play0.call(this); };
  }
  const eachEl = f => { for (const r of els) { const e = r.deref(); if (e) f(e); else els.delete(r); } };
  let wireT; const applySound = soft => { for (const n of nets) try { if (soft) n.out.gain.value = level() * set.fx / 100; else wire(n); } catch (e) { } eachEl(loud); try { if (navigator.audioSession) navigator.audioSession.type = set.silent ? 'playback' : 'auto'; } catch (e) { } };
  document.addEventListener('visibilitychange', () => { if (set.away) applySound(true); if (!document.hidden) wake(); });
  const wake = () => { if (!frozen) for (const n of nets) if (n.ctx.state === 'interrupted' || (n.ctx.state === 'suspended' && n.ran)) n.ctx.__resume.call(n.ctx).catch(() => { }); }; // iPhones stop the sound after a call or a locked screen
  for (const t of ['pointerup', 'touchend', 'keydown']) window.addEventListener(t, () => { for (const n of nets) { if (n.ctx.state === 'running') n.ran = true; } wake(); }, { capture: true, passive: true });

  /* ---------- picture ---------- */
  const dpr0 = (() => { let o = window, d; while (o && !(d = Object.getOwnPropertyDescriptor(o, 'devicePixelRatio'))) o = Object.getPrototypeOf(o); return d && d.get ? () => d.get.call(window) : () => 1; })(); let auto = 1;
  try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => { const k = set.scale / 100 * auto; return k === 1 ? dpr0() : Math.max(.3, dpr0() * k); }, set() { } }); } catch (e) { }
  if (set.still && window.matchMedia) { const mm0 = window.matchMedia.bind(window); window.matchMedia = s => { const m = mm0(s); if (/prefers-reduced-motion:\s*reduce/.test(s)) try { Object.defineProperty(m, 'matches', { get: () => true }); } catch (e) { } return m; }; }
  if (set.aa !== 'auto' || set.gpu !== 'auto') for (const K of [window.HTMLCanvasElement, window.OffscreenCanvas]) if (K) { const g0 = K.prototype.getContext; K.prototype.getContext = function (t, o) { if (/^(webgl2?|experimental-webgl)$/.test(t)) { o = Object.assign({}, o); if (set.aa !== 'auto') o.antialias = set.aa === 'on'; if (set.gpu !== 'auto') o.powerPreference = set.gpu === 'high' ? 'high-performance' : 'low-power'; } return g0.call(this, t, o); }; }
  if (set.aniso !== 'auto') for (const K of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (K) { const gp = K.prototype.getParameter, tp = K.prototype.texParameterf, ti = K.prototype.texParameteri, MAXA = 0x84FF, ANI = 0x84FE, want = g => set.aniso === 'off' ? 1 : gp.call(g, MAXA) || 1; K.prototype.texParameterf = function (a, b, v) { return tp.call(this, a, b, b === ANI ? want(this) : v); }; if (set.aniso === 'max') K.prototype.texParameteri = function (a, b, v) { ti.call(this, a, b, v); if (b === 0x2801 && v >= 0x2700 && this.getExtension('EXT_texture_filter_anisotropic')) tp.call(this, a, ANI, want(this)); }; }
  const root = document.documentElement, layers = {};
  const layer = (n, css) => { let e = layers[n]; if (!css) { if (e) { e.remove(); delete layers[n]; } return; } if (!e) { e = layers[n] = document.createElement('gk-' + n); e.setAttribute('aria-hidden', 'true'); } e.style.cssText = 'all:initial;position:fixed;inset:0;display:block;pointer-events:none;z-index:2147483600;' + css; const h = home(); if (e.parentNode !== h) h.append(e); };
  const home = () => { const f = document.fullscreenElement; return f && f !== root && !/^(CANVAS|VIDEO|IFRAME|IMG)$/.test(f.tagName) ? f : root; };
  const CVD = { protan: '0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0', deutan: '0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0', tritan: '0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0' };
  // colours that a weak channel hides are moved into the channels that still work
  const FIX = { protan: '1 0 0 0 0 0.303 0.697 0 0 0 0.303 -0.176 0.873 0 0 0 0 0 1 0', deutan: '1 0 0 0 0 0.262 0.738 0 0 0 0.262 -0.21 0.948 0 0 0 0 0 1 0', tritan: '0.965 -0.332 0.367 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0' };
  let sheet, svg, noise;
  function applyPicture() {
    if (!document.body) return;
    const f = []; if (set.bright !== 100) f.push(`brightness(${set.bright / 100})`); if (set.contrast !== 100) f.push(`contrast(${set.contrast / 100})`); if (set.sat !== 100) f.push(`saturate(${set.sat / 100})`); if (set.hue) f.push(`hue-rotate(${set.hue}deg)`);
    layer('glow', set.glow && `opacity:${set.glow / 100};-webkit-backdrop-filter:blur(${set.glowsize}px) brightness(1.5) contrast(1.15);backdrop-filter:blur(${set.glowsize}px) brightness(1.5) contrast(1.15);`);
    layer('colour', f.length && `-webkit-backdrop-filter:${f.join(' ')};backdrop-filter:${f.join(' ')};`);
    layer('gamma', set.gamma && `background:${set.gamma > 0 ? '#fff' : '#000'};opacity:${Math.abs(set.gamma) / 100};mix-blend-mode:soft-light;`);
    layer('warm', set.warm && `background:${set.warm > 0 ? '#ff9a3c' : '#4f9dff'};opacity:${Math.abs(set.warm) / 130};mix-blend-mode:${set.warm > 0 ? 'multiply' : 'soft-light'};`);
    layer('vignette', set.vignette && `background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,${set.vignette / 115}) 115%);`);
    layer('scan', set.scan && `background:repeating-linear-gradient(0deg,rgba(0,0,0,${set.scan / 110}) 0 1px,transparent 1px 3px);`);
    if (set.grain) { if (!noise) { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); noise = c.toDataURL(); } }
    layer('grain', set.grain && `inset:-160px;background:url(${noise});opacity:${set.grain / 170};mix-blend-mode:overlay;${set.still ? '' : 'animation:gk-grain .5s steps(5) infinite;'}`);
    const W = innerWidth, H = innerHeight, r = set.shape === 'full' ? 0 : set.shape.split(':').reduce((a, b) => a / b); let bar = '';
    if (r) { const x = Math.max(0, (W - H * r) / 2), y = Math.max(0, (H - W / r) / 2); if (x > 1 || y > 1) bar = `box-sizing:border-box;border:0 solid #000;border-width:${y}px ${x}px;`; } layer('shape', bar);
    const cf = []; if (set.sharp) cf.push('url(#gk-sharp)'); if (set.vision !== 'off') cf.push('url(#gk-vision)');
    if (cf.length) { if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none'; document.body.append(svg); } const s = set.sharp / 100 * .9; svg.innerHTML = `<filter id="gk-sharp" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix="0 ${-s} 0 ${-s} ${1 + 4 * s} ${-s} 0 ${-s} 0"/></filter><filter id="gk-vision" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${FIX[set.vision] || CVD.protan}"/></filter>`; }
    if (!sheet) { sheet = document.createElement('style'); document.head.append(sheet); }
    sheet.textContent = '@keyframes gk-grain{0%{transform:translate(0,0)}20%{transform:translate(-37px,22px)}40%{transform:translate(29px,-41px)}60%{transform:translate(-18px,-33px)}80%{transform:translate(43px,17px)}100%{transform:translate(0,0)}}'
      + (cf.length ? `canvas{filter:${cf.join(' ')}!important}` : '') + (set.pixel !== 'auto' ? `canvas,img{image-rendering:${set.pixel === 'crisp' ? 'pixelated' : 'auto'}!important}` : '')
      + (set.still ? '*,*::before,*::after{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}' : '') + 'html.gk-frozen body *{animation-play-state:paused!important}';
    meterOn();
  }
  let resizeT; const nudge = () => { ct0(resizeT); resizeT = st0(() => window.dispatchEvent(new Event('resize')), 120); };
  let sumT = 0, sumN = 0, meter, meterT = 0, slow = 0;
  function tally(gap) { if (gap > 500) return; sumT += gap; sumN++; if (sumT > 1000) { const f = Math.round(1000 * sumN / sumT); sumT = sumN = 0; if (meter) meter.textContent = f + ' fps'; if (set.auto && !document.hidden) { const goal = Math.min(50, (set.fps || 60) * .8); slow = f < goal ? slow + 1 : 0; if (slow >= 3 && auto > .5) { auto = Math.max(.5, auto - .15); slow = 0; nudge(); } } } }
  function meterOn() { if (set.meter && !meter) { meter = document.createElement('gk-meter'); meter.style.cssText = 'all:initial;position:fixed;left:6px;top:6px;z-index:2147483601;pointer-events:none;font:700 13px/1 ui-monospace,Menlo,monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 6px'; root.append(meter); } else if (!set.meter && meter) { meter.remove(); meter = null; } }

  /* ---------- controller ---------- */
  const pads0 = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => []; let quiet = false;
  const readPads = () => { try { return [...pads0()].filter(p => p && p.connected); } catch (e) { return []; } };
  const held = p => p.buttons.some(b => b.pressed);
  const changed = p => { const z = set.dead / 100, k = set.aim / 100, fix = (v, inv) => { let a = Math.abs(v); if (a <= z) return 0; a = Math.min(1, (a - z) / (1 - z) * k); return (v < 0 ? -a : a) * (inv ? -1 : 1); }; const b = [...p.buttons]; if (set.swapab) { [b[0], b[1]] = [b[1], b[0]]; [b[2], b[3]] = [b[3], b[2]]; } const none = { pressed: false, touched: false, value: 0 }; return { id: p.id, index: p.index, connected: true, mapping: p.mapping, timestamp: p.timestamp, vibrationActuator: p.vibrationActuator, hapticActuators: p.hapticActuators, axes: quiet ? p.axes.map(() => 0) : p.axes.map((v, i) => fix(v, set.inverty && i === 3)), buttons: quiet ? b.map(() => none) : b }; };
  if (navigator.getGamepads) try { navigator.getGamepads = () => { const L = pads0(); if (open) return [null, null, null, null]; if (quiet && !readPads().some(held)) quiet = false; if (!quiet && !set.dead && set.aim === 100 && !set.inverty && !set.swapab) return L; return [...L].map(p => p && changed(p)); }; } catch (e) { }
  const vib0 = navigator.vibrate && navigator.vibrate.bind(navigator); if (vib0) try { navigator.vibrate = p => set.buzz ? vib0([].concat(p).map((v, i) => i % 2 ? v : Math.round(v * set.buzz / 100))) : true; } catch (e) { }
  if (window.GamepadHapticActuator && GamepadHapticActuator.prototype.playEffect) { const pe = GamepadHapticActuator.prototype.playEffect; GamepadHapticActuator.prototype.playEffect = function (t, o) { if (o && set.buzz !== 100) o = Object.assign({}, o, { strongMagnitude: (o.strongMagnitude || 0) * set.buzz / 100, weakMagnitude: (o.weakMagnitude || 0) * set.buzz / 100 }); return pe.call(this, t, o); }; }

  /* ---------- keys that the thumb controls and plain controllers press ---------- */
  const NAMES = { Space: [' ', 32], Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], ShiftLeft: ['Shift', 16], ControlLeft: ['Control', 17], AltLeft: ['Alt', 18], Backspace: ['Backspace', 8], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40], Comma: [',', 188], Period: ['.', 190], Slash: ['/', 191] };
  const keyOf = c => NAMES[c] || (c.startsWith('Key') ? [c[3].toLowerCase(), c.charCodeAt(3)] : c.startsWith('Digit') ? [c[5], c.charCodeAt(5)] : [c, 0]), downs = new Map();
  const target = () => { const v = [...document.querySelectorAll('iframe')].find(f => { const r = f.getBoundingClientRect(); return r.width > innerWidth * .6 && r.height > innerHeight * .6; }); if (v) try { if (v.contentWindow.document.body) return [v.contentWindow, v.contentWindow.document.activeElement || v.contentWindow.document.body]; } catch (e) { } return [window, document.activeElement || document.body]; };
  const press = (who, code, on) => { if (!code) return; const s = downs.get(code) || new Set(), was = s.size > 0; on ? s.add(who) : s.delete(who); downs.set(code, s); if (was === s.size > 0) return; const [w, el] = target(), [key, n] = keyOf(code), e = new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key, bubbles: true, cancelable: true, composed: true, shiftKey: code === 'ShiftLeft' && on }); for (const k of ['keyCode', 'which']) Object.defineProperty(e, k, { get: () => n }); e.__gk = true; (el || w).dispatchEvent(e); };
  const letGo = () => { for (const [c, s] of downs) for (const w of [...s]) press(w, c, false); };
  const STICK = { arrows: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], wasd: ['KeyA', 'KeyD', 'KeyW', 'KeyS'], sides: ['ArrowLeft', 'ArrowRight', '', ''], ad: ['KeyA', 'KeyD', '', ''] }[D.move] || null;
  const BTN = (D.btn || '').split(',').filter(Boolean).map(s => { const i = s.lastIndexOf(':'); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }), PADKEYS = (D.pad || '').split(',').map(s => s.trim());
  const steer = (who, x, y, D1 = .32) => { if (!STICK) return; press(who, STICK[0], x < -D1); press(who, STICK[1], x > D1); press(who, STICK[2], y < -D1 - .04); press(who, STICK[3], y > D1 + .04); };

  /* ---------- stop and go ---------- */
  let open = false; const kids = new Set(), stopped = []; let slept = [];
  function freeze(on) {
    if (on === frozen) return; frozen = on; root.classList.toggle('gk-frozen', on);
    if (on) { frozeAt = now0(); letGo(); for (const n of nets) { n.woke = false; if (n.ctx.state === 'running') { slept.push(n); n.ctx.suspend().catch(() => { }); } } stopped.length = 0; const seen = new Set(); eachEl(e => seen.add(e)); document.querySelectorAll('video,audio').forEach(e => seen.add(e)); for (const e of seen) if (!e.paused && !e.ended) { stopped.push(e); e.pause(); } }
    else { off += now0() - frozeAt; lastDraw = now0(); for (const n of nets) if (slept.includes(n) || n.woke) n.ctx.__resume.call(n.ctx).catch(() => { }); slept = []; for (const e of stopped) try { const p = e.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } stopped.length = 0; const L = [...parked.values()]; parked.clear(); for (const f of L) st0(f, 0); pump(); }
    for (const k of kids) try { k.freeze(on); } catch (e) { kids.delete(k); }
  }
  const apply = k => { if (!k || SOUND.some(s => s.k === k)) { if (/^(master|mute|fx|music|away|silent|clicks)$/.test(k || '')) applySound(true); else { ct0(wireT); wireT = st0(() => applySound(false), k ? 40 : 0); } } if (!k || LOOK.some(s => s.k === k)) applyPicture(); if (!k || k === 'scale') nudge(); if (!k || HANDS.some(s => s.k === k)) thumbs(); for (const c of kids) try { c.reload(); } catch (e) { kids.delete(c); } };

  // games that write their inner page as text (srcdoc) get the kit inside it as well
  const tagFor = '<script src="' + here + '" data-game="' + ID + '"' + (APP ? ' data-kind="app"' : '') + '><\/script>', put0 = window.HTMLIFrameElement && Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'srcdoc');
  const kitted = h => typeof h !== 'string' || !/<(script|canvas)/i.test(h) || h.includes('shared/gamekit.js') ? h : /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + tagFor) : tagFor + h;
  if (put0 && put0.set) { Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', { configurable: true, enumerable: true, get: put0.get, set(v) { put0.set.call(this, kitted(v)); } }); const at0 = HTMLIFrameElement.prototype.setAttribute; HTMLIFrameElement.prototype.setAttribute = function (k, v) { return at0.call(this, k, String(k).toLowerCase() === 'srcdoc' ? kitted(v) : v); }; }

  const api = window.GameKit = { id: ID, get open() { return open; }, get settings() { return Object.assign({}, set); }, get unlocked() { return window.GK_ALL; }, count: { sound: SOUND.length, graphics: LOOK.length, controls: HANDS.length }, freeze, reload() { load(); apply(); }, join(k) { kids.add(k); if (frozen) k.freeze(true); }, show: p => show(p), hide: () => hide(), put(k, v) { give(k, v); save(); apply(k === 'look' ? undefined : k); } };
  const ready = f => { let did = false; const go = () => { if (!did && document.body) { did = true; f(); } }; go(); if (!did) { document.addEventListener('DOMContentLoaded', go, { once: true }); (function wait() { if (!did) raf0(() => { go(); wait(); }); })(); } }; // as soon as there is a page, so a slow loader can be paused too
  if (boss) { boss.join(api); api.show = p => boss.show(p); api.hide = () => boss.hide(); addEventListener('pagehide', () => { }); ready(() => { applySound(false); applyPicture(); }); set.meter = false; for (const s of LOOK) if (!['scale', 'fps', 'sharp', 'vision', 'pixel', 'still'].includes(s.k)) set[s.k] = s.def; api.reload = () => { load(); for (const s of LOOK) if (!['scale', 'fps', 'sharp', 'vision', 'pixel', 'still'].includes(s.k)) set[s.k] = s.def; applySound(false); applyPicture(); }; addEventListener('keydown', e => { if (e.code === 'F1' || e.code === 'Backquote' && !typing(e)) { e.preventDefault(); e.stopImmediatePropagation(); boss.show(); } }, true); return; }

  /* ---------- the menu ---------- */
  const typing = e => { const t = e.composedPath ? e.composedPath()[0] : e.target; return t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(range|checkbox|radio|button)$/.test(t.type) || t.isContentEditable); };
  const UA = navigator.userAgent, coarse = () => matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 1 && /Macintosh|iPad|iPhone|Android/.test(UA)), small = () => Math.min(screen.width || innerWidth, screen.height || innerHeight, Math.min(innerWidth, innerHeight)) < 600;
  const device = () => /iPhone|iPod/.test(UA) || small() ? 'iphone' : 'ipad';
  const CSS = `:host{all:initial}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.x{position:fixed;z-index:2147483640;font:500 17px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f3efe6;-webkit-user-select:none;user-select:none}
#tab{width:40px;height:48px;display:none;align-items:center;justify-content:center;gap:5px;background:rgba(18,20,24,.62);opacity:.55;cursor:pointer;touch-action:none;transition:opacity .15s}#tab.on{display:flex}#tab.r{border-radius:9px 0 0 9px}#tab.l{border-radius:0 9px 9px 0}#tab:hover{opacity:1}#tab i{width:5px;height:17px;background:#fff;border-radius:1px}
#m{inset:0;display:none;background:rgba(13,15,19,.93)}#m.on{display:grid;grid-template-columns:minmax(190px,250px) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
nav{padding:max(26px,env(safe-area-inset-top)) 14px 20px max(22px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:4px;overflow:auto;background:#191c22}h1{font:800 26px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;margin:0 0 18px 10px;color:#fff}
nav b,.go,.k{font:650 17px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;min-height:46px;display:flex;align-items:center;padding:0 12px;border-radius:6px;cursor:pointer;color:#d9d3c6;white-space:nowrap}nav b.on{background:#f1bf4c;color:#1b1406}
main{padding:max(26px,env(safe-area-inset-top)) max(26px,env(safe-area-inset-right)) max(26px,env(safe-area-inset-bottom)) 30px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.in{max-width:760px}
h2{font:750 22px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;margin:0 0 14px;color:#fff}p{margin:0 0 14px;max-width:34em;color:#cfc9bb}
.go{background:#2a2f38;color:#fff;margin:0 0 9px;max-width:340px;min-height:52px}.go.main{background:#f1bf4c;color:#1b1406}.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,300px) 78px;gap:4px 16px;align-items:center;min-height:52px;padding:7px 10px;border-radius:6px;cursor:pointer}.row+.row{border-top:1px solid #262a32}
.row span{color:#f3efe6}.row small{display:block;font-size:13.5px;line-height:1.3;color:#a9a497}.row em{font-style:normal;text-align:right;color:#f1bf4c;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:15.5px}
.s{height:44px;position:relative;touch-action:none}.s i{position:absolute;left:0;right:0;top:19px;height:6px;border-radius:3px;background:#3a404b}.s u{position:absolute;left:0;top:19px;height:6px;border-radius:3px;background:#f1bf4c}.s q{quotes:none;position:absolute;top:11px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#fff}
.t{width:58px;height:32px;border-radius:16px;background:#3a404b;position:relative;justify-self:end}.t::after{content:"";position:absolute;left:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff}.t.y{background:#f1bf4c}.t.y::after{left:30px}.w{grid-column:2/4;display:flex;align-items:center;justify-content:flex-end;gap:4px}.w a{width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;border-radius:6px;cursor:pointer}.w strong{font-weight:600;color:#f1bf4c;min-width:118px;text-align:center}
.f{outline:3px solid #7fc4ff;outline-offset:-2px}.pin{display:flex;gap:14px;margin:4px 0 18px}.pin i{width:20px;height:20px;border-radius:50%;border:2px solid #d9d3c6}.pin i.y{background:#f1bf4c;border-color:#f1bf4c}.keys{display:grid;grid-template-columns:repeat(3,74px);gap:9px;margin-bottom:16px}.k{height:62px;justify-content:center;font-size:24px;background:#2a2f38;color:#fff;padding:0}.msg{min-height:1.4em;color:#fff;font-weight:600}.msg.bad{color:#ff9d8a}.k.w2{font-size:15px}
.pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:9px;margin-bottom:18px}.pick .go{margin:0;min-height:46px}.tail{margin-top:18px;display:flex;flex-wrap:wrap;gap:9px}.tail .go{margin:0;min-height:46px}dl{display:grid;grid-template-columns:max-content 1fr;gap:7px 18px;margin:18px 0 0;font-size:15.5px}dt{color:#f1bf4c}dd{margin:0;color:#d9d3c6}
@media (max-width:760px){#m.on{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}nav{flex-direction:row;padding:max(10px,env(safe-area-inset-top)) 10px 8px;gap:2px}h1{display:none}nav b{padding:0 8px;min-height:44px;font-size:15px;flex:1 0 auto;justify-content:center}main{padding:18px 14px max(24px,env(safe-area-inset-bottom))}.row{grid-template-columns:minmax(0,1fr) auto;padding:8px 6px}.row .s{grid-column:1/3;grid-row:2}.w{grid-column:1/3}.w strong{flex:1}}
@media (max-height:480px) and (min-width:761px){#m.on{grid-template-columns:172px minmax(0,1fr)}nav{padding-top:12px;gap:1px}h1{font-size:19px;margin-bottom:8px}nav b{min-height:42px;font-size:16px}main{padding-top:14px}.keys{grid-template-columns:repeat(6,62px)}.k{height:50px}}
#p{inset:0;pointer-events:none;display:none}#p.on{display:block}.st,.b{position:absolute;pointer-events:auto;touch-action:none;border-radius:50%;background:rgba(20,22,27,.62);border:2px solid rgba(255,255,255,.75);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font:700 14px/1.05 system-ui,-apple-system,sans-serif}.st i{width:40%;height:40%;border-radius:50%;background:rgba(255,255,255,.88);pointer-events:none}.b.y{background:rgba(255,255,255,.5)}`;
  let hideOwn = null, host, $, tab, box, padBox, frameBack = null, page = 'pause', focus = null, entry = '', message = ['', false];
  const TABS = [['pause', 'Paused'], ['sound', 'Sound'], ['look', 'Graphics'], ['hands', 'Controls'], ['pin', 'PIN']], LIST = { sound: SOUND, look: LOOK, hands: HANDS };
  const row = s => { const v = set[s.k], note = s.note ? `<small>${s.note}</small>` : ''; if (s.t === 's') { const p = (v - s.min) / (s.max - s.min) * 100; return `<div class="row" data-r="${s.k}"><span>${s.name}${note}</span><div class="s" data-s="${s.k}"><i></i><u style="width:${p}%"></u><q style="left:${p}%"></q></div><em>${s.fmt(v)}</em></div>`; } if (s.t === 't') return `<div class="row" data-r="${s.k}" data-t="${s.k}"><span>${s.name}${note}</span><div class="w"><div class="t ${v ? 'y' : ''}"></div></div></div>`; const o = s.opts.find(x => x[0] === v) || s.opts[0]; return `<div class="row" data-r="${s.k}"><span>${s.name}${note}</span><div class="w"><a data-c="${s.k}" data-d="-1">◀</a><strong>${o[1]}</strong><a data-c="${s.k}" data-d="1">▶</a></div></div>`; };
  const PAGES = {
    pause: () => `<h2>${esc(title())}</h2><div class="go main" data-a="resume">Resume</div><div class="go" data-a="restart">Restart the game</div>${document.fullscreenEnabled ? `<div class="go" data-a="full">${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}</div>` : ''}<div class="go" data-a="mute">${set.mute ? 'Sound on' : 'Mute'}</div><div class="go" data-a="leave">Back to the library</div>`,
    sound: () => `<h2>Sound</h2>${SOUND.map(row).join('')}${tail()}`, look: () => `<h2>Graphics</h2>${LOOK.map(row).join('')}${tail()}`,
    hands: () => { const L = readPads(), mine = STICK || BTN.length ? HANDS : HANDS.filter(s => !/^(touch|talpha|lefty)$/.test(s.k)); return `<h2>Controls</h2>${mine.map(row).join('')}${tail()}<dl><dt>Controller</dt><dd>${L.length ? esc(L[0].id.replace(/\(.*/, '').trim() || 'Connected') + ' is connected' : 'None connected. Press a button on it to wake it'}</dd><dt>This menu</dt><dd>F1 or \` on a keyboard, or hold Start on a controller</dd>${!STICK && !BTN.length ? '<dt>Touch</dt><dd>This game has its own touch controls, or is played by tapping</dd>' : ''}${BTN.length ? `<dt>Game keys</dt><dd>${STICK ? ({ arrows: 'Arrows', wasd: 'W A S D', sides: 'Left and right arrows', ad: 'A and D' })[D.move] + ' to move, ' : ''}${BTN.map(b => esc(keyLabel(b[1]) + ' ' + b[0].toLowerCase())).join(', ')}</dd>` : ''}</dl>`; },
    pin: () => pinned() ? `<h2>Every level is open</h2><p>PIN ${PIN} is on for this game.${window.GK_ALL ? OPENED[D.levels] || '' : ' Restart the game to see every level open.'}</p>${levels()}<div class="go main" data-a="restart">Restart the game</div><div class="go" data-a="relock">Lock levels again</div><p class="msg ${message[1] ? 'bad' : ''}">${message[0]}</p>` : `<h2>Enter the PIN to open every level</h2><div class="pin">${[0, 1, 2, 3].map(i => `<i class="${i < entry.length ? 'y' : ''}"></i>`).join('')}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<div class="k" data-n="${n}">${n}</div>`).join('')}<div class="k w2" data-n="clear">Clear</div><div class="k" data-n="0">0</div><div class="k w2" data-n="back">Delete</div></div><p class="msg ${message[1] ? 'bad' : ''}" role="status">${message[0]}</p>`
  };
  const OPENED = { open: ' Nothing here was locked to begin with, so you can go anywhere.', story: ' This is one long adventure with no list of levels, so there is nothing to skip to.' };
  const levels = () => { const L = window.GK_ALL && (window.GameKitLevels || {})[ID]; return L ? `<p>${L.label}</p><div class="pick">${L.names.map((n, i) => `<div class="go" data-a="goto" data-i="${i}">${n}</div>`).join('')}</div>` : ''; };
  const keyLabel = c => ({ ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', ShiftLeft: 'Shift', ControlLeft: 'Ctrl', Escape: 'Esc' })[c] || c.replace(/^(Key|Digit)/, '');
  const tail = () => `<div class="tail"><div class="go" data-a="reset">Put these back as they were</div><div class="go" data-a="every">Use my settings in every game</div></div><p class="msg">${message[0]}</p>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), title = () => (document.title || ID).replace(/\s+[|·].*$/, '').slice(0, 60);
  let actx; const tick = (f = 520) => { if (!set.clicks || set.mute || !AC) return; try { actx = actx || new AC(); const r = AC.prototype.__resume; if (actx.state !== 'running' && r) r.call(actx); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.05 * set.master / 100, t); g.gain.exponentialRampToValueAtTime(.0005, t + .06); conn0.call(o, g); conn0.call(g, actx.destination); o.start(t); o.stop(t + .07); } catch (e) { } };
  const mainEl = () => $('main');
  function draw(keep) { const y = keep && mainEl() ? mainEl().scrollTop : 0; box.innerHTML = `<nav><h1>Menu</h1>${TABS.map(t => `<b data-p="${t[0]}" class="${t[0] === page ? 'on' : ''}">${t[1]}</b>`).join('')}</nav><main><div class="in">${PAGES[page]()}</div></main>`; if (y) mainEl().scrollTop = y; mark(); }
  const stops = () => [...box.querySelectorAll('nav b,.go,.k,.row')], keyFor = e => e.dataset.p ? 'p:' + e.dataset.p : e.dataset.a ? 'a:' + e.dataset.a + (e.dataset.i || '') : e.dataset.n ? 'n:' + e.dataset.n : 'r:' + e.dataset.r;
  const mark = () => { for (const e of stops()) e.classList.toggle('f', padUsed && keyFor(e) === focus); }; let padUsed = false;
  const focused = () => stops().find(e => keyFor(e) === focus);
  function show(p) {
    if (!host) return; if (!open) { open = true; freeze(true); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } const a = document.activeElement; if (a && a.tagName === 'IFRAME') { frameBack = a; a.blur(); window.focus(); } lift(); }
    page = typeof p === 'string' && PAGES[p] ? p : 'pause'; message = ['', false]; entry = ''; focus = page === 'pause' ? 'a:resume' : 'p:' + page; box.classList.add('on'); draw(); place(); thumbs(); poll();
  }
  function hide() { if (!open) return; open = false; box.classList.remove('on'); quiet = true; if (frameBack) { frameBack.focus(); frameBack = null; } freeze(false); place(); thumbs(); }
  const setting = k => ALL.find(s => s.k === k);
  function put(k, v) { const s = setting(k); if (s.t === 's') v = Math.max(s.min, Math.min(s.max, Math.round((v - s.min) / s.step) * s.step + s.min)); if (set[k] === v) return; give(k, v); save(); apply(k === 'look' ? undefined : k); if (s.t === 's') { const e = box.querySelector(`[data-r="${k}"]`); if (e) { const p = (v - s.min) / (s.max - s.min) * 100; e.querySelector('u').style.width = p + '%'; e.querySelector('q').style.left = p + '%'; e.querySelector('em').textContent = s.fmt(v); } } else draw(true); }
  const turn = (k, d) => { const s = setting(k), i = s.opts.findIndex(o => o[0] === set[k]); put(k, s.opts[(i + d + s.opts.length) % s.opts.length][0]); tick(480); };
  function digit(n) { if (n === 'clear') entry = ''; else if (n === 'back') entry = entry.slice(0, -1); else if (entry.length < 4) entry += n; message = ['', false]; tick(400 + 30 * (+n || 0)); if (entry.length === 4) { if (entry === PIN) { store.set('gamekit:pin:' + ID, '1'); entry = ''; focus = 'a:restart'; tick(880); } else { entry = ''; message = ['That PIN is not right. Try again.', true]; tick(160); } } draw(true); }
  const act = { goto(e) { store.set('gamekit:goto:' + ID, e.dataset.i); location.reload(); }, resume: hide, restart() { location.reload(); }, full() { const p = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen && root.requestFullscreen(); if (p && p.then) p.then(() => draw(), () => { }); }, mute() { put('mute', !set.mute); draw(); }, leave() { freeze(false); if (window.Library && window.Library.leave) window.Library.leave(); else { let lib = false; try { lib = parent !== window && new URLSearchParams(location.search).has('library'); } catch (e) { } if (lib) parent.postMessage({ type: 'library:exit' }, location.origin); else location.href = new URL('../../index.html', here).href; } },
    relock() { store.set('gamekit:pin:' + ID, null); try { sessionStorage.removeItem('cq_unl'); } catch (e) { } const b = parse(store.get('gamekit:before:' + ID)); for (const k in b) store.set(k, b[k]); store.set('gamekit:before:' + ID, null); window.addEventListener('beforeunload', () => { for (const k in b) store.set(k, b[k]); }); location.reload(); },
    reset() { for (const s of LIST[page]) set[s.k] = s.k in made ? made[s.k] : s.def; save(); apply(); message = ['Done.', false]; draw(true); }, every() { const o = {}; for (const k in DEF) if (set[k] !== DEF[k] && !(k in made && set[k] === made[k])) o[k] = set[k]; store.set('gamekit:all', JSON.stringify(o)); store.set(KEY, null); message = ['Every game will use these settings.', false]; draw(true); } };
  function choose(e) { if (!e) return; padHit(e); if (e.dataset.p) { page = e.dataset.p; message = ['', false]; entry = ''; draw(); tick(600); } else if (e.dataset.a) { tick(700); act[e.dataset.a](e); } else if (e.dataset.n) digit(e.dataset.n); else if (e.dataset.t) { put(e.dataset.t, !set[e.dataset.t]); tick(560); } else if (e.dataset.r) { const s = setting(e.dataset.r); if (s.t === 'c') turn(s.k, 1); } }
  const padHit = e => { focus = keyFor(e); };
  function move(dx, dy) {
    padUsed = true; const L = stops(), cur = focused() || L[0]; if (!cur) return; if (dx && cur.dataset.r) { const s = setting(cur.dataset.r); if (s.t === 's') { put(s.k, set[s.k] + dx * s.step); return mark(); } if (s.t === 'c') return turn(s.k, dx); if (dx > 0) return choose(cur); }
    const a = cur.getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2, side = !!cur.dataset.p; let best = null, bd = 1e9;
    for (const e of L) { if (e === cur) continue; if (dy && side !== !!e.dataset.p && innerWidth > 760) continue; const r = e.getBoundingClientRect(), x = r.x + r.width / 2 - ax, y = r.y + r.height / 2 - ay; if (dx * x + dy * y < 4) continue; const d = dy ? Math.abs(y) + Math.abs(x) * (e.dataset.n && cur.dataset.n ? 3 : .2) : Math.abs(x) + Math.abs(y) * (side || e.dataset.p ? .3 : 3); if (d < bd) { bd = d; best = e; } }
    if (dx && side && dx > 0) best = L.find(e => !e.dataset.p); if (dx < 0 && !side && (!best || best.dataset.p)) best = L.find(e => e.dataset.p === page);
    if (best) { focus = keyFor(best); mark(); best.scrollIntoView({ block: 'nearest' }); tick(420); }
  }
  /* pointer, mouse and keys: while the menu is open the game sees none of them */
  const at = (sel, x, y) => { for (const e of [...box.querySelectorAll(sel)].reverse()) { const r = e.getBoundingClientRect(); if (r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return e; } return null; };
  let drag = null, tabDrag = null; const fingers = new Map();
  const slide = (e, x) => { const r = e.getBoundingClientRect(), s = setting(e.dataset.s); put(s.k, s.min + Math.max(0, Math.min(1, (x - r.left) / r.width)) * (s.max - s.min)); };
  const inTab = e => { if (!tab || !tab.classList.contains('on')) return false; const r = tab.getBoundingClientRect(); return e.clientX >= r.left - 3 && e.clientX <= r.right + 3 && e.clientY >= r.top && e.clientY <= r.bottom; };
  const eat = e => { e.stopImmediatePropagation(); e.stopPropagation(); };
  function onPointer(e) {
    if (e.__gk) return; const t = e.type;
    if (open) { eat(e); if (t === 'pointerdown') { padUsed = false; mark(); const s = at('.s', e.clientX, e.clientY); if (s) { drag = [e.pointerId, s]; slide(s, e.clientX); } } else if (t === 'pointermove') { if (drag && drag[0] === e.pointerId) slide(drag[1], e.clientX); } else if (t === 'pointerup' || t === 'pointercancel') { if (drag && drag[0] === e.pointerId) { drag = null; skip = now0(); } } else if (t === 'click') { if (now0() - skip < 80) return; if (now0() < deaf) { deaf = 0; return; } if (at('.s', e.clientX, e.clientY)) return; const c = at('.w a', e.clientX, e.clientY); if (c) return turn(c.dataset.c, +c.dataset.d); const m = mainEl().getBoundingClientRect(), n = $('nav').getBoundingClientRect(), hit = at('nav b', e.clientX, e.clientY) || (e.clientY > (innerWidth > 760 ? 0 : n.bottom) && e.clientX >= m.left ? at('.go,.k,.row', e.clientX, e.clientY) : null); if (hit && !(hit.dataset.r && !hit.dataset.t)) choose(hit); } return; }
    if (t === 'pointerdown' && inTab(e)) { eat(e); e.preventDefault(); tabDrag = { id: e.pointerId, y: e.clientY, x: e.clientX, top: tab.getBoundingClientRect().top, far: false }; return; }
    if (tabDrag && e.pointerId === tabDrag.id && /^pointer/.test(t)) { eat(e); if (t === 'pointermove') { if (Math.hypot(e.clientX - tabDrag.x, e.clientY - tabDrag.y) > 9) tabDrag.far = true; if (tabDrag.far) { tabAt = Math.max(0, Math.min(1, (tabDrag.top + e.clientY - tabDrag.y) / (innerHeight - 48))); const side = e.clientX < innerWidth / 2 ? 'left' : 'right'; if (side !== set.tab) { set.tab = side; save(); } place(); } } else { const far = tabDrag.far; tabDrag = null; if (far) store.set(KEY + ':tab', String(tabAt)); else if (t === 'pointerup') { show(); deaf = now0() + 400; } } return; }
    if (tabDrag) return eat(e);
    const f = fingers.get(e.pointerId);
    if (t === 'pointerdown') { const p = e.composedPath()[0], el = p && p.closest && padBox && padBox.contains(p) ? p.closest('.st,.b') : null; if (el) { eat(e); e.preventDefault(); fingers.set(e.pointerId, el); if (el.dataset.k) { el.classList.add('y'); press(el, el.dataset.k, true); if (vib0 && set.buzz) navigator.vibrate(8); } else nub(el, e); } }
    else if (f && t === 'pointermove') { eat(e); if (!f.dataset.k) nub(f, e); } else if (f && (t === 'pointerup' || t === 'pointercancel')) { eat(e); fingers.delete(e.pointerId); if (f.dataset.k) { f.classList.remove('y'); st0(() => press(f, f.dataset.k, false), 40); } else { f.firstChild.style.transform = ''; steer(f, 0, 0); } }
    else if (e.composedPath && host && e.composedPath().includes(host)) eat(e);
  }
  let skip = 0, deaf = 0;
  const nub = (el, e) => { const r = el.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.x - R) / (R * .75), y = (e.clientY - r.y - R) / (R * .75); const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } el.firstChild.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; steer(el, x, y); };
  function onKey(e) {
    if (e.__gk) return; const down = e.type === 'keydown';
    if (!open) { if (down && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && (e.code === 'F1' || (!typing(e) && (e.code === 'Backquote' || (D.esc && e.code === 'Escape' && !e.shiftKey))))) { e.preventDefault(); eat(e); show(); } return; }
    eat(e); if (!/^F\d+$/.test(e.key) || e.code === 'F1') if (!e.ctrlKey && !e.metaKey) e.preventDefault(); if (!down) return; const k = e.key;
    if (k === 'Escape' || e.code === 'F1' || e.code === 'Backquote') return hide(); if (page === 'pin' && !pinned()) { if (/^\d$/.test(k)) return digit(k); if (k === 'Backspace') return digit('back'); }
    if (k === 'ArrowUp') move(0, -1); else if (k === 'ArrowDown') move(0, 1); else if (k === 'ArrowLeft') move(-1, 0); else if (k === 'ArrowRight') move(1, 0); else if (k === 'Enter' || k === ' ') choose(focused()); else if (k === 'Tab') flip(e.shiftKey ? -1 : 1);
  }
  const flip = d => { const i = TABS.findIndex(t => t[0] === page); page = TABS[(i + d + TABS.length) % TABS.length][0]; focus = 'p:' + page; padUsed = true; message = ['', false]; entry = ''; draw(); tick(600); };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'contextmenu']) window.addEventListener(t, onPointer, true);
  window.addEventListener('wheel', e => { if (open) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  for (const t of ['keydown', 'keyup', 'keypress']) window.addEventListener(t, onKey, true);

  /* controller in the menu, and keys for games that have no controller support */
  let polling = false, was = [], rep = 0, startAt = 0, plain = false;
  function poll() { if (polling) return; polling = true; raf0(function loop() { const L = readPads(); if (!L.length && !open) { polling = false; if (plain) { plain = false; letGo(); } return; } raf0(loop); const p = L[0]; if (!p) return; const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5)), n = p.buttons.map((_, i) => b(i)), hit = i => n[i] && !was[i], t = now0(), A = set.swapab ? 1 : 0;
    if (open) { const x = (b(15) ? 1 : 0) - (b(14) ? 1 : 0) || (Math.abs(p.axes[0]) > .55 ? Math.sign(p.axes[0]) : 0), y = (b(13) ? 1 : 0) - (b(12) ? 1 : 0) || (Math.abs(p.axes[1]) > .55 ? Math.sign(p.axes[1]) : 0); if (x || y) { if (t > rep) { rep = t + (rep ? 110 : 380); y ? move(0, y) : move(x, 0); } } else rep = 0; if (hit(A)) { padUsed = true; mark(); choose(focused()); } else if (hit(1 - A) || hit(9)) { startAt = -1; hide(); } else if (hit(4)) flip(-1); else if (hit(5)) flip(1); if (Math.abs(p.axes[3]) > .2 && mainEl()) mainEl().scrollTop += p.axes[3] * 14; }
    else { if (n[9]) { if (hit(9)) startAt = D.esc ? t - 1e4 : t; if (startAt > 0 && t - startAt > 650 || startAt < 0 && startAt !== -1) { startAt = -1; padUsed = true; if (!b(8)) show(); } } else startAt = 0;
      if (PADKEYS[0] && !open) { plain = true; const x = p.axes[0] || 0, y = p.axes[1] || 0; steer('pad', b(14) ? -1 : b(15) ? 1 : x, b(12) ? -1 : b(13) ? 1 : y, .38); PADKEYS.forEach((k, i) => press('pad' + i, k, b([0, 1, 2, 3, 5, 4, 7, 6, 8][i]) || (i === 0 && b(7) && !PADKEYS[6]))); } }
    was = n; }); }
  window.addEventListener('gamepadconnected', () => poll());

  /* the button on the edge, and the thumb controls */
  let tabAt = parseFloat(store.get(KEY + ':tab')); const free = isNaN(tabAt); if (free) tabAt = .3;
  function place() { if (!tab) return; const left = set.tab === 'left'; tab.className = 'x ' + (left ? 'l' : 'r') + (set.tab !== 'hide' && !open ? ' on' : ''); tab.style.cssText = `top:${tabAt * (innerHeight - 48)}px;${left ? 'left' : 'right'}:0`; }
  const CLICKY = 'button,a[href],input,select,textarea,summary,label,[role=button],[role=tab],[onclick],[tabindex="0"]';
  function dodge() { // keep off the game's own buttons unless the player has put it somewhere
    if (!free || open || set.tab === 'hide' || !store || store.get(KEY + ':tab')) return; const spots = [...document.querySelectorAll(CLICKY)].map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.width > 6 && r.height > 6 && !(r.width > innerWidth * .8 && r.height > innerHeight * .5) && (r.left < 44 || r.right > innerWidth - 44));
    const clear = (side, a) => { const y = a * (innerHeight - 48), x = side === 'left' ? 0 : innerWidth - 40; return !spots.some(([e, r]) => { const l = Math.max(r.left, x), R = Math.min(r.right, x + 40), t = Math.max(r.top, y), b = Math.min(r.bottom, y + 48); if (R - l < 2 || b - t < 2) return false; const h = document.elementsFromPoint((l + R) / 2, (t + b) / 2).find(q => q !== host); return !!h && (h === e || e.contains(h) || h.contains(e)); }); };
    if (clear(set.tab, tabAt)) return; for (const side of [set.tab, set.tab === 'left' ? 'right' : 'left']) for (const a of [.3, .42, .54, .2, .66, .1, .78, .9, 0, 1]) if (clear(side, a)) { tabAt = a; const keep = set.tab; set.tab = side; place(); set.tab = side; if (keep !== side) set.tab = side; return; }
  }
  // a player who picks a layout here gets it in place of the game's own on-screen stick and buttons
  const OWN = /(^|[-_ ])(touch\w*|joy\w*|sticks?|dpad|thumbs?|tk|tpad|vpad|gamepad)([-_ ]|$)/i, stowed = new Set();
  const stow = () => { for (const e of document.querySelectorAll('body [id],body [class]')) { if (!OWN.test(e.id + ' ' + (typeof e.className === 'string' ? e.className : '')) || stowed.has(e)) continue; const s = getComputedStyle(e); if (/absolute|fixed/.test(s.position) && s.display !== 'none' && !/CANVAS|BODY|IFRAME/.test(e.tagName)) { e.style.visibility = 'hidden'; stowed.add(e); } } };
  // The game's own on-screen buttons: the phone keeps them as they are. An iPad gets them bigger and higher, where the hands hold it.
  // Each one is moved away from its own bottom corner as it grows, so the whole group grows together.
  const ROOT = /(^|[-_ ])(touch\w*|joy\w*|sticks?|dpad|tk|tb|tpad|vpad|pads|mobile-controls)([-_ ]|$)/i, grown = new Map();
  function roomy() {
    if (!coarse() || !host) return; const s = (device() === 'ipad' ? 1.35 : 1) * set.tsize / 100, up = device() === 'ipad' ? innerHeight * .05 : 0, off = padBox.classList.contains('on') || open;
    const key = [s, up, innerWidth, innerHeight, off].join(); if (roomy.key !== key) { for (const [e, v] of grown) { e.style.translate = v[0]; e.style.scale = v[1]; } grown.clear(); roomy.key = key; } if (s === 1 && !up || off) return;
    const found = []; for (const g of document.querySelectorAll('body [id],body [class]')) { if (!ROOT.test(g.id + ' ' + (typeof g.className === 'string' ? g.className : '')) || g.querySelector('canvas') || g.closest('dialog,form,nav')) continue; for (const e of [g, ...g.querySelectorAll('*')]) { if (grown.has(e) || found.some(f => f[0] === e || f[0].contains(e))) continue; const q = e.getBoundingClientRect(); if (q.width < 36 || q.height < 36 || q.width > 190 || q.height > 190 || q.width / q.height > 2.8 || q.height / q.width > 2) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < .05) continue; const x = q.x + q.width / 2, y = q.y + q.height / 2; if (y < innerHeight * .3 || (x > innerWidth * .42 && x < innerWidth * .58)) continue; if (e === g && e.children.length > 1) continue; found.push([e, x, y, Math.max(q.width, q.height), /joy|stick/i.test(e.id + ' ' + e.className)]); } }
    if (set.tsize === 100 && found.some(f => f[3] > (f[4] ? 150 : 88))) return; // this game already has tablet-sized controls
    for (const [e, x, y] of found) { if ([...grown.keys()].some(k => k.contains(e))) continue; grown.set(e, [e.style.translate, e.style.scale]); const ax = x < innerWidth / 2 ? 0 : innerWidth; e.style.translate = `${((s - 1) * (x - ax)).toFixed(1)}px ${((s - 1) * (y - innerHeight) - up).toFixed(1)}px`; e.style.scale = s.toFixed(3); }
  }
  function thumbs() {
    if (!padBox) return; const want = set.touch, has = STICK || BTN.length, on = has && !open && want !== 'off' && (want !== 'auto' || (D.touch === 'kit' && coarse())); padBox.classList.toggle('on', !!on); if (D.hide) { hideOwn = hideOwn || document.head.appendChild(document.createElement('style')); hideOwn.textContent = on ? D.hide + '{display:none!important}' : ''; } else { if (on) stow(); else for (const e of stowed) e.style.visibility = ''; if (!on) stowed.clear(); } if (!on) { padBox.innerHTML = ''; padBox.dataset.v = ''; fingers.clear(); return; }
    const d = want === 'auto' ? device() : want, k = set.tsize / 100, v = [d, k, set.talpha, set.lefty, innerWidth, innerHeight].join(); if (padBox.dataset.v === v) return; padBox.dataset.v = v; const L = set.lefty ? 'right' : 'left', R = set.lefty ? 'left' : 'right', phone = d === 'iphone', tall = innerHeight > innerWidth;
    const st = (phone ? 122 : 156) * k, bs = (phone ? 62 : 82) * k, mx = phone ? 16 : 26, my = phone ? (tall ? 34 : 14) : Math.round(innerHeight * (tall ? .16 : .2)); // a phone is held by its corners, a tablet by its sides
    let h = STICK ? `<div class="st" style="width:${st}px;height:${st}px;${L}:calc(${mx}px + env(safe-area-inset-${L}));bottom:calc(${my}px + env(safe-area-inset-bottom))"><i></i></div>` : '';
    const P1 = phone ? [[0, 0], [1.12, .28], [.2, 1.14], [1.34, 1.36], [2.28, .1], [.28, 2.28], [2.46, 1.22], [1.5, 2.44]] : [[0, .5], [1.08, 0], [1.08, 1.1], [0, 1.62], [2.18, .5], [1.08, 2.2], [2.18, 1.64], [0, 2.74]];
    BTN.slice(0, 8).forEach(([name, code], i) => { const [x, y] = P1[i], z = bs * (i ? .92 : 1.12); h += `<div class="b" data-k="${esc(code)}" style="width:${z}px;height:${z}px;font-size:${Math.max(10, Math.min(phone ? 14 : 17, z / Math.max(4, name.length) * 1.55))}px;${R}:calc(${mx + x * bs}px + env(safe-area-inset-${R}));bottom:calc(${my + y * bs}px + env(safe-area-inset-bottom))">${esc(name)}</div>`; });
    padBox.innerHTML = h; padBox.style.opacity = set.talpha / 100;
  }
  const lift = () => { const h = home(); if (host.parentNode !== h) h.append(host); for (const n in layers) if (layers[n].parentNode !== h) h.append(layers[n]); if (h.lastElementChild !== host) h.append(host); };
  ready(() => {
    host = document.createElement('game-kit'); host.style.cssText = 'all:initial;position:static'; const s = host.attachShadow({ mode: 'open' }); s.innerHTML = `<style>${CSS}</style><div id="p" class="x"></div><div id="tab" class="x r" role="button" aria-label="Pause menu"><i></i><i></i></div><div id="m" class="x" role="dialog" aria-label="Pause menu"></div>`;
    $ = q => s.querySelector(q); tab = $('#tab'); box = $('#m'); padBox = $('#p'); root.append(host); for (const t of ['touchstart', 'touchmove', 'touchend']) host.addEventListener(t, e => { e.stopPropagation(); if (t === 'touchstart' && !open) e.preventDefault(); }, { passive: false });
    const d = coarse() ? device() : 'desktop'; root.classList.add('gk-' + d); if (coarse()) root.classList.add('gk-touch'); applyPicture(); applySound(false); place(); thumbs(); st0(dodge, 900); si0(dodge, 2500); if (coarse()) si0(roomy, 900); if (readPads().length) poll();
    addEventListener('resize', () => { place(); thumbs(); if (set.shape !== 'full') applyPicture(); }); document.addEventListener('fullscreenchange', () => { lift(); if (open) draw(true); });
    if (location.hash === '#menu') show();
  });
})();

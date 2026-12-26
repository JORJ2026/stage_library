/* Plush Valley Beta: every setting in one place. What it is called, what it can be, what each quality level starts with, and where it is kept.
   Produced by Jack Orville Rose Jr. */
(function () {
  'use strict';
  const KEY = 'plushbeta-options', mem = {};
  const disk = window.PVDISK = { get(k) { try { const v = localStorage.getItem(k); return v === null ? (k in mem ? mem[k] : null) : v; } catch (e) { return k in mem ? mem[k] : null; } }, set(k, v) { mem[k] = String(v); try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* blocked */ } } };
  const touch = (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches), phone = touch && Math.min(screen.width, screen.height) < 600;
  const pct = v => v + '%', onoff = [[0, 'Off'], [1, 'On']];
  /* each line: id, tab, group, name, choices or [from, to, step], start value (or one for each level: Quick, Medium, High, 4K Ultra), what it does */
  const L = (...a) => a, D = [
    ['res', 'gfx', 'Display', 'Resolution', [['auto', 'Match my screen'], ['720p', '1280 x 720'], ['1080p', '1920 x 1080'], ['1440p', '2560 x 1440'], ['4K', '3840 x 2160']], 'auto', 'How many dots the valley is drawn with. Match my screen uses all your display has, up to 4K.'],
    ['dyn', 'gfx', 'Display', 'Automatic resolution', onoff, 1, 'Draws a little smaller for a moment when the picture slows down, then goes back.'],
    ['fps', 'gfx', 'Display', 'Frame rate limit', [[0, 'None'], [30, '30'], [60, '60'], [120, '120']], 0, 'A lower limit saves battery and keeps a laptop cool.'],
    ['showfps', 'gfx', 'Display', 'Show frame rate', onoff, 0, 'A small number in the corner: pictures per second and the size they are drawn at.'],
    ['aa', 'gfx', 'Display', 'Smooth edges', [[0, 'Off'], [2, '2x'], [4, '4x'], [8, '8x']], L(0, 2, 4, 4), 'Takes the stair-steps out of roofs, whiskers and grass.'],
    ['tex', 'gfx', 'Detail', 'Surface detail', [['auto', 'By level'], ['small', 'Light'], ['full', 'Full']], 'auto', 'How finely cloth, wood and stone are printed. The valley loads again to change it.', { reload: 1 }],
    ['aniso', 'gfx', 'Detail', 'Sharp ground at a distance', [[1, 'Off'], [2, '2x'], [4, '4x'], [8, '8x'], [16, '16x']], L(2, 4, 8, 16), 'Keeps paths and floors sharp where they run away from you.'],
    ['fur', 'gfx', 'Detail', 'Fur thickness', [[4, 'Short nap'], [10, 'Soft'], [20, 'Plush'], [28, 'Extra plush']], L(4, 10, 20, 28), 'How many layers of pile everyone wears.'],
    ['far', 'gfx', 'Detail', 'View distance', [60, 140, 20], L(80, 100, 100, 140), 'How far out the woods are drawn.', { u: '%' }],
    ['grass', 'gfx', 'Detail', 'Grass', [0, 150, 25], L(75, 100, 100, 125), 'How thickly the meadows grow.', { u: '%' }],
    ['bloomers', 'gfx', 'Detail', 'Flowers and fallen leaves', [0, 150, 25], L(75, 100, 100, 125), 'Meadow flowers, petals and leaves on the ground.', { u: '%' }],
    ['shadow', 'gfx', 'Light and effects', 'Shadows', [[0, 'Off'], [1024, 'Low'], [2048, 'Medium'], [4096, 'High']], L(1024, 2048, 4096, 4096), 'How finely sun shadows are cut.'],
    ['soft', 'gfx', 'Light and effects', 'Soft shadows', onoff, L(0, 0, 1, 1), 'Crisp where things touch the ground, softer the longer the shadow.'],
    ['ao', 'gfx', 'Light and effects', 'Corner shading', [0, 150, 25], L(0, 100, 100, 100), 'Gentle dark where things meet: under paws, behind pots, along walls.', { u: '%' }],
    ['refl', 'gfx', 'Light and effects', 'Water reflections', [[0, 'Sky only'], [15, 'Near things'], [26, 'Banks and trees'], [40, 'Everything']], L(0, 15, 26, 40), 'What you can see in the pond and the river.', { no: 'low' }],
    ['bloom', 'gfx', 'Light and effects', 'Bloom', [0, 200, 25], 100, 'The glow round lamps, sun on water and fresh snow.', { u: '%' }],
    ['rays', 'gfx', 'Light and effects', 'Sun rays and mist', [0, 150, 25], L(0, 100, 100, 100), 'Light caught in the morning air, between trees and over water.', { u: '%' }],
    ['glow', 'gfx', 'Light and effects', 'Lamp glow', [0, 150, 25], L(0, 100, 100, 100), 'Lamplight and crystal light hanging in the air.', { u: '%' }],
    ['clouds', 'gfx', 'Light and effects', 'Cloud shadows', [0, 150, 25], 100, 'The shade of clouds passing over the fields.', { u: '%' }],
    ['parts', 'gfx', 'Light and effects', 'Sparkles and dust', [25, 150, 25], L(50, 100, 100, 125), 'Puffs, sparkles, confetti and crumbs.', { u: '%' }],
    ['sky', 'gfx', 'Light and effects', 'Rain, snow and petals', [25, 150, 25], L(50, 100, 100, 125), 'How much falls out of the sky.', { u: '%' }],
    ['dof', 'gfx', 'Picture', 'Distance blur', [0, 150, 25], 75, 'Softens what is far behind you, the way a camera does.', { u: '%' }],
    ['bright', 'gfx', 'Picture', 'Brightness', [70, 140, 5], 100, 'For dark rooms and sunny gardens.', { u: '%' }],
    ['contrast', 'gfx', 'Picture', 'Contrast', [80, 125, 5], 100, 'The step between light and dark.', { u: '%' }],
    ['color', 'gfx', 'Picture', 'Color strength', [0, 150, 10], 100, 'From an old photograph to a new box of crayons.', { u: '%' }],
    ['sharp', 'gfx', 'Picture', 'Sharpness', [0, 200, 25], 100, 'Brings out thread and grain.', { u: '%' }],
    ['grain', 'gfx', 'Picture', 'Film grain', [0, 200, 25], 50, 'A fine moving grain, as on film.', { u: '%' }],
    ['vig', 'gfx', 'Picture', 'Darker corners', [0, 200, 25], 100, 'Shades the corners of the picture a little.', { u: '%' }],
    ['view', 'gfx', 'Picture', 'Camera', [[0, 'Tilted'], [1, 'Low'], [2, 'From above']], 0, 'Low is best for looking at the view. B changes it while you play.'],

    ['master', 'snd', 'Volume', 'Everything', [0, 100, 5], 90, 'The one that turns all the others.', { u: '%' }],
    ['music', 'snd', 'Volume', 'Music', [0, 100, 5], 60, 'The toy piano.', { u: '%' }],
    ['fx', 'snd', 'Volume', 'Effects', [0, 100, 5], 80, 'Hoes, axes, splashes and pops.', { u: '%' }],
    ['amb', 'snd', 'Volume', 'Background', [0, 100, 5], 60, 'Birds, wind, rain, crickets and cave drips.', { u: '%' }],
    ['voice', 'snd', 'Volume', 'Voices', [0, 100, 5], 70, 'The mumbling when somebody talks.', { u: '%' }],
    ['menu', 'snd', 'Volume', 'Menu sounds', [0, 100, 5], 70, 'Moving, choosing and going back.', { u: '%' }],
    ['steps', 'snd', 'Volume', 'Footsteps', [0, 100, 5], 80, 'Paws on grass, wood, stone and snow.', { u: '%' }],
    ['warn', 'snd', 'Volume', 'Warnings', [20, 100, 5], 100, 'Crows, bites and running out of Fluff. These never go quite silent.', { u: '%' }],
    ['mute', 'snd', 'Muting', 'Mute everything', onoff, 0, 'M does this while you play.'],
    ['hush', 'snd', 'Muting', 'Quiet when I look away', onoff, 1, 'Goes silent while the game is in another tab or window.'],
    ['place', 'snd', 'Music', 'Music changes with the day', onoff, 1, 'A tune for each season, evening, night and festival. Off keeps one tune.'],
    ['pausem', 'snd', 'Music', 'Music in menus', [[0, 'Stops'], [35, 'Softer'], [100, 'Same']], 35, 'What the music does while a menu is open.'],
    ['duck', 'snd', 'Music', 'Music dips for big moments', onoff, 1, 'Steps back a little when something important makes a sound.'],
    ['mono', 'snd', 'Output', 'Speakers', [[0, 'Stereo'], [1, 'Mono']], 0, 'Mono puts everything in both ears.'],
    ['bal', 'snd', 'Output', 'Left and right balance', [-100, 100, 10], 0, 'Leans all sound to one side.', { f: v => v === 0 ? 'Middle' : v < 0 ? 'Left ' + -v : 'Right ' + v }],
    ['wide', 'snd', 'Output', 'Stereo width', [0, 100, 10], 80, 'How far sounds sit to the left and right of you.', { u: '%' }],
    ['night', 'snd', 'Output', 'Night mode', onoff, 0, 'Evens out loud and quiet, for when somebody is asleep.'],
    ['bass', 'snd', 'Output', 'Bass', [-12, 12, 2], 0, 'The low notes.', { f: v => (v > 0 ? '+' : '') + v + ' dB' }],
    ['treb', 'snd', 'Output', 'Treble', [-12, 12, 2], 0, 'The high notes.', { f: v => (v > 0 ? '+' : '') + v + ' dB' }],
    ['echo', 'snd', 'Output', 'Echo underground', onoff, 1, 'Thimble Cave answers back.'],
    ['subs', 'snd', 'Help with hearing', 'Crier subtitles', onoff, 1, 'What the village crier says, in writing.'],
    ['caps', 'snd', 'Help with hearing', 'Sound captions', onoff, 0, 'Names sounds as they happen, such as a crow calling to the left.'],
    ['cues', 'snd', 'Help with hearing', 'Picture for important sounds', onoff, 0, 'A mark at the edge of the screen for warnings, and which side they come from.'],
    ['alarm', 'snd', 'Help with hearing', 'Low Fluff alarm', onoff, 1, 'A soft double tick when your Fluff is nearly gone.'],

    ['pad', 'ctl', 'Controller', 'Button pictures', [['auto', 'Find out by itself'], ['xbox', 'A B X Y'], ['ps', 'Shapes'], ['nin', 'B A Y X']], 'auto', 'Which set the button hints use.'],
    ['dead', 'ctl', 'Controller', 'Stick dead zone', [5, 45, 5], 20, 'How far a stick moves before anybody walks. Raise it if you drift.', { u: '%' }],
    ['sens', 'ctl', 'Controller', 'Stick response', [[0.7, 'Quick'], [1, 'Even'], [1.5, 'Gentle']], 1, 'Gentle gives finer control for small pushes. Full push is always full speed.'],
    ['swapst', 'ctl', 'Controller', 'Walk with', [[0, 'Left stick'], [1, 'Right stick']], 0, 'The D-pad always works too.'],
    ['invy', 'ctl', 'Controller', 'Up and down', [[0, 'Normal'], [1, 'Swapped']], 0, 'Turns the stick upside down.'],
    ['rumble', 'ctl', 'Controller', 'Rumble', [0, 100, 25], 75, 'Taps, bites and thuds, where the controller can.', { u: '%' }],
    ['ts', 'ctl', 'Touch', 'Button size', [70, 150, 10], 100, 'Bigger buttons for bigger thumbs.', { u: '%' }],
    ['to', 'ctl', 'Touch', 'Button strength', [30, 100, 10], 80, 'How solid the buttons look.', { u: '%' }],
    ['lefty', 'ctl', 'Touch', 'Sides', [[0, 'Stick on the left'], [1, 'Stick on the right']], 0, 'Swaps the stick and the buttons.'],
    ['lift', 'ctl', 'Touch', 'Button height', [0, 40, 5], 0, 'Moves the controls up from the bottom edge.', { u: '%' }],
    ['tapmove', 'ctl', 'Touch', 'Tap to walk', onoff, 0, 'Tap a place and your plushie walks there.'],
    ['haptic', 'ctl', 'Touch', 'Phone taps', onoff, 1, 'A tiny buzz for each button, where the phone can.'],
    ['autouse', 'ctl', 'Help', 'Keep using a tool while held', onoff, 1, 'Hold the button instead of pressing it again and again.'],
    ['runhold', 'ctl', 'Help', 'Run', [[0, 'While held'], [1, 'Press once']], 0, 'Press once to run, again to walk.'],

    ['ask', 'acc', 'Starting up', 'Ask for graphics at each start', onoff, 1, 'Shows the five cloth samples before the valley loads.'],
    ['text', 'acc', 'Reading', 'Text size', [80, 140, 10], 100, 'Every word in the game.', { u: '%' }],
    ['hud', 'acc', 'Reading', 'Size of clock, purse and hotbar', [70, 130, 10], 100, 'Everything round the edges.', { u: '%' }],
    ['hidehud', 'acc', 'Reading', 'Hide the edges of the screen', onoff, 0, 'Just the valley. Hints and menus still appear.'],
    ['cb', 'acc', 'Seeing', 'Color vision', [[0, 'Usual'], [1, 'Red-green (deutan)'], [2, 'Red-green (protan)'], [3, 'Blue-yellow (tritan)']], 0, 'Moves colors that are hard to tell apart.', { gfx: 1 }],
    ['cbmark', 'acc', 'Seeing', 'Letters on colors', onoff, 0, 'Festival games that ask for a color also show its first letter.', { gfx: 1 }],
    ['hivis', 'acc', 'Seeing', 'High visibility', onoff, 0, 'Strong edges round you, your neighbors, animals and things to pick up.', { gfx: 1 }],
    ['shake', 'acc', 'Comfort', 'Screen shake', [0, 100, 25], 100, 'Falling trees and thunder.', { u: '%', gfx: 1 }],
    ['flash', 'acc', 'Comfort', 'Flashes', [0, 100, 25], 60, 'Lightning and big moments. Lower is softer.', { u: '%', gfx: 1 }],
    ['still', 'acc', 'Comfort', 'Less movement', onoff, 0, 'Menus and pages change without sliding or bouncing.', { gfx: 1 }],
    ['calm', 'acc', 'Comfort', 'Less silliness', onoff, 0, 'No slow motion or sudden zooms.']
  ];
  const LV = ['low', 'medium', 'high', 'ultra'], NAMES = { low: 'Quick', medium: 'Medium', high: 'High', ultra: '4K Ultra' };
  const list = D.map(([id, tab, grp, name, ch, def, desc, x]) => { const range = typeof ch[0] === 'number'; return Object.assign({ id, tab, grp, name, desc, def, range, min: range ? ch[0] : 0, max: range ? ch[1] : 0, step: range ? ch[2] : 0, opts: range ? null : ch }, x || {}); }), by = {}; for (const d of list) by[d.id] = d;
  let S = {}; try { S = JSON.parse(disk.get(KEY) || '{}') || {}; } catch (e) { S = {}; }
  const O = window.PVOPT = {
    list, by, LV, NAMES, touch, phone, dirty: new Set(), first: true, watch: [],
    get tier() { const t = window.PV3D && PV3D.tier || window.PVGFX && PVGFX.tier || 'high'; return LV.includes(t) ? t : 'high'; },
    start(id) { const d = by[id], v = d.def; if (Array.isArray(v)) return v[LV.indexOf(O.tier)]; return v; },
    val(id) { const v = S[id], d = by[id]; if (v === undefined || !d) return O.start(id); if (d.range) return Math.min(d.max, Math.max(d.min, +v || 0)); return d.opts.some(o => o[0] === v) ? v : O.start(id); },
    num(id) { const v = O.val(id), d = by[id]; return d.u === '%' ? v / 100 : +v; },
    set(id, v) { const old = O.val(id); S[id] = v; O.save(); O.dirty.add(id); if (old !== v) for (const f of O.watch) f(id, v, old); },
    move(id, k) { const d = by[id], v = O.val(id); if (d.range) return O.set(id, Math.round(Math.min(d.max, Math.max(d.min, v + k * d.step)) * 100) / 100); const i = d.opts.findIndex(o => o[0] === v), n = d.opts.length; O.set(id, d.opts[(i + k + n) % n][0]); },
    text(id) { const d = by[id], v = O.val(id); if (d.range) return d.f ? d.f(v) : v + (d.u || ''); return (d.opts.find(o => o[0] === v) || ['', ''])[1]; },
    custom() { return list.some(d => d.tab === 'gfx' && Array.isArray(d.def) && S[d.id] !== undefined && O.val(d.id) !== O.start(d.id)); },
    level() { return NAMES[O.tier] + (O.custom() ? ' (custom)' : ''); },
    clearLevel() { for (const d of list) if (d.tab === 'gfx' && Array.isArray(d.def)) { delete S[d.id]; O.dirty.add(d.id); } O.save(); },
    reset(tab) { for (const d of list) if (!tab || d.tab === tab) { const old = O.val(d.id); delete S[d.id]; O.dirty.add(d.id); const v = O.val(d.id); if (v !== old) for (const f of O.watch) f(d.id, v, old); } O.save(); },
    save() { disk.set(KEY, JSON.stringify(S)); }, raw: () => S, load(o) { S = o && typeof o === 'object' ? o : {}; O.save(); O.first = true; },
    shown(d) { if (d.no && d.no === O.tier) return false; if ((d.id === 'ts' || d.id === 'to' || d.id === 'lefty' || d.id === 'lift' || d.id === 'tapmove' || d.id === 'haptic') && !touch) return false; return true; },
    frame() { }, again() { }
  };
})();

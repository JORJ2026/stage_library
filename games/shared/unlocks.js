/* What PIN 1019 opens in the games that keep their progress in a save, or in a Godot package.
   The other games check window.GK_ALL in their own code. GameKit loads this file only after the right PIN.
   Produced by Jack Orville Rose Jr. */
(() => {
  const open = (id, last) => S => S.set(id + '.open', last);
  const U = window.GameKitUnlocks = {
    'deep-archive': open('deeparchive2', 11), 'deep-current': open('deepcurrent2', 7), 'deep-signal': open('deepsignal2', 8), lanternwake: open('lanternwake2', 7), pelagic: open('pelagic2', 5)
  };
  U['cat-quest'] = () => sessionStorage.setItem('cq_unl', '1'); // its mini-games share this
  U.vesperine = S => S.patch('vesperine-save', o => { o.far = 5; }, { far: 5 });
  // Stories that remember only where you are: the PIN page lists every part, and the choice is put in the save before the game reads it.
  const numbered = (word, n) => Array.from({ length: n }, (_, i) => word + ' ' + (i + 1));
  window.GameKitLevels = {
    'liberty-95': { label: 'Start at any job', names: numbered('Job', 25), set: (S, i) => S.patch('liberty95-save', o => { o.mission = i; }, { cash: 125 }) },
    'neon-borough': { label: 'Start at any job', names: numbered('Job', 25), set: (S, i) => S.patch('neonborough-save', o => { o.mission = i; }, { money: 0 }) },
    'chonk-and-slim': { label: 'Continue from any part', names: ['The forest', 'Mushroom hollow', 'Rammer gulch', 'Cinder in the clearing', 'The dunes', 'Red canyon', 'Brute pass', 'Pillar gate', 'The last stand'], set: (S, i) => S.patch('chonk-and-slim', o => { o.stage = i; }, {}) },
    'chonk-and-slim-beta': { label: 'Continue from any part', names: ['The forest', 'Mushroom hollow', 'Rammer gulch', 'Cinder in the clearing', 'The dunes', 'Red canyon', 'Brute pass', 'Pillar gate', 'The last stand'], set: (S, i) => S.patch('chonk-and-slim-beta', o => { o.stage = i; }, {}) }
  };
  // Godot games: change the script inside the package as it loads. Each new text is the same length as the old one.
  const godot = (match, pairs) => () => {
    const f0 = window.fetch, enc = new TextEncoder();
    window.fetch = async (u, o) => {
      const r = await f0(u, o), name = String(u && u.url || u); if (!r.ok || !match.test(name)) return r;
      const b = new Uint8Array(await r.arrayBuffer());
      for (const [from, to] of pairs) { const a = enc.encode(from), z = enc.encode(to.padEnd(from.length)); if (a.length !== z.length) continue; let i = -1; while ((i = b.indexOf(a[0], i + 1)) >= 0 && i <= b.length - a.length) { let k = 1; while (k < a.length && b[i + k] === a[k]) k++; if (k === a.length) { b.set(z, i); i += a.length - 1; } } }
      return new Response(b, { status: 200, headers: { 'content-type': 'application/octet-stream', 'content-length': String(b.length) } });
    };
  };
  const nights = [['var unlocked:= 1', 'var unlocked:=96'], ['unlocked = clampi(int(cf.get_value("progress", "unlocked", 1)), 1, maxi(1, levels.size()))', 'unlocked = levels.size()']];
  U['night-and-day'] = U['night-and-day-4k'] = godot(/\.pck(\?|$)/, nights);
  const ink = ['lv[0]', 'nodes[i]', 'nodes[sel]', 'li', 'nodes[n]', 'i'].map(a => ['SaveData.is_unlocked(' + a + ')', 'true']);
  U.inkbound = godot(/\.pck(\?|$)/, ink); U['inkbound-4k'] = godot(/\.pck(\?|$)/, [['return index < unlocked', 'return true']]);
})();

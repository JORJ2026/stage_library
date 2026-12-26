// A head start: when you open a game's page or point at its Play button, its files begin to arrive before you press Play.
// Nothing is fetched on a phone plan set to save data or on a very slow line. Produced by Jack Orville Rose Jr
(() => {
  const done = new Set(), net = navigator.connection || {};
  window.warmGame = async path => {
    if (!path || done.has(path) || net.saveData || /2g/.test(net.effectiveType || '')) return; done.add(path);
    try {
      const at = new URL(path, location.href); if (at.origin !== location.origin) return;
      const page = at.href + (at.search ? '&' : '?') + 'library', r = await fetch(page, { priority: 'low' }); if (!r.ok) return;
      const t = await r.text(), want = new Set(), head = t.slice(0, 200000);
      for (const m of head.matchAll(/<link\b[^>]*\brel=["']?(?:modulepreload|preload|prefetch|stylesheet)\b[^>]*>/gi)) { const h = /\bhref=["']?([^"'\s>]+)/i.exec(m[0]), q = /\bmedia="([^"]+)"/.exec(m[0]); if (h && !(q && !matchMedia(q[1]).matches)) want.add(h[1]); }
      for (const m of head.matchAll(/<script\b[^>]*\bsrc=["']?([^"'\s>]+)/gi)) want.add(m[1]);
      for (const h of [...want].slice(0, 200)) { const u = new URL(h.replace(/&amp;/g, '&'), at); if (u.origin !== location.origin) continue; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.href; document.head.append(l); }
    } catch (e) { /* the game loads as usual */ }
  };
  const find = id => { try { return state.games.find(g => g.id === id); } catch (e) { return null; } };
  const near = e => { const b = e.target.closest && e.target.closest('[data-play],[data-open]'); if (!b) return; const id = b.dataset.play || b.dataset.open, go = () => { const g = find(id); if (g) window.warmGame(g.path); };
    if (e.type === 'click' || b.dataset.play) return go(); };
  for (const k of ['pointerover', 'focusin', 'click']) document.addEventListener(k, near, { passive: true, capture: true });
})();

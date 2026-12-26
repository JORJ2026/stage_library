// Added to the arcade by make.py: a button on a machine's card that takes the lift to that game's floor. Produced by Jack Orville Rose Jr.
(async () => {
  const more = document.getElementById('c-more'); if (!more) return;
  const a = document.createElement('a'); a.className = 'b'; a.textContent = 'Its floor'; a.hidden = true; more.before(a);
  let ids = new Set(); try { const j = await (await fetch('games.json')).json(); ids = new Set(j.games.filter(g => (g.kind || (g.action ? 'app' : 'game')) === 'game').map(g => g.id)); } catch (e) { }
  try { const x = await (await fetch('../floors/extra.json')).json(); for (const g of x.games) ids.add(g.id); } catch (e) { }
  const set = () => { const id = decodeURIComponent(new URL(more.href, location.href).hash.slice(1)); a.hidden = !ids.has(id); a.href = '../floors/index.html' + location.search + '#' + encodeURIComponent(id); };
  new MutationObserver(set).observe(more, { attributes: true, attributeFilter: ['href'] }); set();
})();

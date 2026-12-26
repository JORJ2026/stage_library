// The games live in JORJ1989F01 to JORJ1989F09, and this site has its own list of them. When JORJ1989F, the front door, is
// up, its list is read instead, so anything added there turns up here too. Without it everything here still works.
// Produced by Jack Orville Rose Jr
(() => {
  const HERE = new URL('./', document.currentScript.src).href, HOME = 'https://jorj1989f.github.io/JORJ1989F/library/', get = window.fetch.bind(window);
  const point = (v, at) => typeof v === 'string' ? (/^(\.\.\/|manuals\/)/.test(v) ? new URL(v, at).href : v) : Array.isArray(v) ? v.map(x => point(x, at)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, point(x, at)])) : v;
  // a list is only used if its games are in the numbered repos
  const list = async at => { const r = await get(at + 'games.json', { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!j.games.length || j.games.some(g => /^\.\.\/games\//.test(g.path))) throw new Error('old list'); return point(j, at); };
  window.fetch = async (url, o) => {
    if (typeof url !== 'string' || !/^(\.\.\/)?games\.json$/.test(url)) return get(url, o);
    let j; try { j = await list(HOME); } catch (e) { j = await list(HERE); }
    return new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json' } });
  };
})();

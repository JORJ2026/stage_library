#!/usr/bin/env python3
"""Refreshes this site's copy of the library and the DOS prompt from a checkout of JORJ1989F/JORJ1989F.

    python3 make.py ../JORJ1989F

New games do not need this: the pages read the live list when JORJ1989F is there. Run it now and then anyway, so this
site's own list is up to date and it can stand alone, and when the look of the library changes.
Produced by Jack Orville Rose Jr.
"""
import pathlib, shutil, sys

SITE = 'https://jorj1989f.github.io/JORJ1989F/'
src, here = pathlib.Path(sys.argv[1]) / 'library', pathlib.Path(__file__).resolve().parent
out = here / 'library'; warm = (out / 'warm.js').read_text(encoding='utf8')   # warm.js belongs to this site: it gives games a head start
# The long instruction books are written here, so this site's own manuals folder is kept. Only books it lacks are copied in.
kept = here / '.manuals-kept'; shutil.rmtree(kept, ignore_errors=True)
if (out / 'manuals').is_dir(): (out / 'manuals').rename(kept)
shutil.rmtree(out, ignore_errors=True)
shutil.rmtree(here / 'dos', ignore_errors=True); shutil.copytree(src.parent / 'dos', here / 'dos'); shutil.copy(src.parent / 'games.json', here / 'games.json')
shutil.copytree(src, out, ignore=shutil.ignore_patterns('make-*.py', 'go.html', '__pycache__'))

if kept.is_dir():
    for b in (out / 'manuals/books').glob('*.txt'):
        if not (kept / 'books' / b.name).exists(): shutil.copy(b, kept / 'books' / b.name)
    shutil.rmtree(out / 'manuals'); kept.rename(out / 'manuals')
import json
j = json.loads((out / 'games.json').read_text(encoding='utf8'))
for g in j['games']:
    if not g.get('manual') and (out / 'manuals/books' / (g['id'] + '.txt')).exists(): g['manual'] = 'manuals/books/' + g['id'] + '.txt'
(out / 'games.json').write_text(json.dumps(j, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
(out / 'warm.js').write_text(warm, encoding='utf8')

def swap(name, *pairs):
    p = out / name; s = p.read_text(encoding='utf8')
    for a, b in pairs:
        assert a in s, f'{name}: {a[:70]}'
        s = s.replace(a, b)
    p.write_text(s, encoding='utf8')

LIVE = '<script src="{}live.js"></script><script src="{}warm.js" defer></script>\n<style>'
SPINES = ('<link rel="stylesheet" href="spines.css">', f'<link rel="stylesheet" href="{SITE}library/spines.css" onerror="this.onerror=null;this.href=\'spines.css\'">')
DOS = ("location.href = '../index.html'", "location.href = '../dos/index.html'")   # index.html here is the arcade
for page in ('index.html', 'steam.html', 'arcade.html'):
    s = (out / page).read_text(encoding='utf8'); assert '<style>' in s; (out / page).write_text(s.replace('<style>', LIVE.format('', ''), 1), encoding='utf8')
swap('index.html', DOS); swap('steam.html', DOS); swap('arcade/js/arcade.js', DOS, ('function play(s) { const g = s.g; if (live) return;', 'function play(s) { const g = s.g; if (live) return; window.warmGame?.(g.path);'))
if SPINES[0] in (out / 'index.html').read_text(encoding='utf8'): swap('index.html', SPINES)
s = (out / 'manuals/index.html').read_text(encoding='utf8'); i = s.index('<script')
if 'live.js' not in s: (out / 'manuals/index.html').write_text(s[:i] + '<script src="../live.js"></script>\n' + s[i:], encoding='utf8')

(out / 'live.js').write_text('''// The games live in JORJ1989F01 to JORJ1989F09, and this site has its own list of them. When JORJ1989F, the front door, is
// up, its list is read instead, so anything added there turns up here too. Without it everything here still works.
// Produced by Jack Orville Rose Jr
(() => {
  const HERE = new URL('./', document.currentScript.src).href, HOME = '%slibrary/', get = window.fetch.bind(window);
  const point = (v, at) => typeof v === 'string' ? (/^(\\.\\.\\/|manuals\\/)/.test(v) ? new URL(v, at).href : v) : Array.isArray(v) ? v.map(x => point(x, at)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, point(x, at)])) : v;
  // a list is only used if its games are in the numbered repos
  const list = async at => { const r = await get(at + 'games.json', { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!j.games.length || j.games.some(g => /^\\.\\.\\/games\\//.test(g.path))) throw new Error('old list'); return point(j, at); };
  window.fetch = async (url, o) => {
    if (typeof url !== 'string' || !/^(\\.\\.\\/)?games\\.json$/.test(url)) return get(url, o);
    let j; try { j = await list(HOME); } catch (e) { j = await list(HERE); }
    return new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json' } });
  };
})();
''' % SITE, encoding='utf8')
# The floors (floors/) are this site's own and are not copied over. Put their link back in every view, and the lifts at each end
# of the arcade hall with a button on its cards (floors/hook.js).
FLOORS = {'index.html': '<span class="short">Arcade</span></a>', 'steam.html': '>Arcade</a>', 'arcade.html': '>Arcade</a>'}
for page, a in FLOORS.items(): swap(page, (a + '</div>', a + '<a href="../floors/index.html" data-to>Floors</a></div>'))
swap('arcade.html', ('<script type="module" src="arcade/js/arcade.js"></script>', '<script type="module" src="arcade/js/arcade.js"></script>\n<script type="module" src="../floors/hook.js"></script>'))
# Lodgepole has a repo of its own
for p in [here / 'games.json', *out.rglob('*'), *(here / 'dos').rglob('*')]:
    if p.is_file() and p.suffix in ('.json', '.js', '.html', '.css'):
        s = p.read_text(encoding='utf8'); t = s.replace('JORJ1989F03/games/lodgepole', 'JORJ1989F11/games/lodgepole')
        if t != s: p.write_text(t, encoding='utf8')
print('library and DOS copied from', src.parent)

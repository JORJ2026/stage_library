// The order of the floors, shared by the floors and the lifts in the arcade hall so a number means the same floor in both.
// Produced by Jack Orville Rose Jr.
export const kindOf = g => g.kind === 'app' || g.kind === 'game' ? g.kind : g.action ? 'app' : 'game';
const key = t => String(t).replace(/^[^a-z0-9]+/i, '');
/** every game on the library's list, then the remasters that only have a repo, numbered from 1 by title */
export function order(main, extra = []) {
  const list = main.filter(g => kindOf(g) === 'game'), have = new Set(list.map(g => g.id));
  for (const g of extra) if (!have.has(g.id)) { list.push(g); have.add(g.id); }
  list.sort((a, b) => key(a.title).localeCompare(key(b.title), 'en', { numeric: true, sensitivity: 'base' })); list.forEach((g, i) => g.floor = i + 1); return list;
}

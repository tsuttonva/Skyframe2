// Proves every puzzle is well formed and has exactly one answer. Run: npm test
import assert from 'node:assert/strict';
import { puzzles as dailyGrids } from '../games/grid/puzzles.js';
import { puzzles as testGrids } from '../games/grid/practice.js';
import { puzzles as dailyLineups } from '../games/lineup/puzzles.js';
import { puzzles as testLineups } from '../games/lineup/practice.js';
import { puzzles as crimes } from '../games/whodunit/puzzles.js';
import { puzzles as dailyCrosswords } from '../games/crossword/puzzles.js';
import { puzzles as testCrosswords } from '../games/crossword/practice.js';
import { layout } from '../games/crossword/game.js';
import { dayNumber, clock, legMs } from '../js/time.js';
import { readFinish, readInitials, connection } from '../server/rules.js';
import { pack, allBreeds } from '../js/dogs.js';
import { stats } from '../js/store.js';

const grids = [...dailyGrids, ...testGrids], lineups = [...dailyLineups, ...testLineups], crosswords = [...dailyCrosswords, ...testCrosswords];
const perms = a => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])) : [[]]);
const same = (a, b, m) => assert.deepEqual([...a].sort(), [...b].sort(), m);
const open = [2, 3, 4, 6, 7, 8];

for (const g of grids) {
  assert.equal(new Set(g.tiles).size, 9, g.tiles[0]);
  same(g.tray, open.map(i => g.tiles[i]), `tray of ${g.tiles[0]}`);
  Object.keys(g.alsoFits).forEach(t => assert(g.tiles.includes(t), t));
  const fits = (t, c) => {
    const more = g.alsoFits[g.tiles[t]] || [], r = Math.floor(c / 3), k = c % 3;
    return (Math.floor(t / 3) === r || more.includes(`r${r}`)) && (t % 3 === k || more.includes(`c${k}`));
  };
  assert.equal(perms(open).filter(p => p.every((t, i) => fits(t, open[i]))).length, 1, `grid ${g.tiles[0]} solutions`);
}
for (const l of lineups) {
  assert.equal(l.items.length, 5);
  same(l.shuffled, l.items.map(i => i[0]), l.ask);
  assert.notDeepEqual(l.shuffled, l.items.map(i => i[0]));
}
for (const w of crimes) {
  const names = w.suspects.map(s => s.name);
  let found = [w.answer];
  if (w.style === 'faces') found = w.suspects.filter(s => w.clues.every(c => c.ok(s.look))).map(s => s.name);
  if (w.style === 'where') assert.match(w.setup, /Only one person was in each/, `${w.title} must state the rule`);
  if (w.style === 'where') found = [...new Set(perms(w.scene.places).map(p => Object.fromEntries(names.map((n, i) => [n, p[i]])))
    .filter(p => w.clues.every(c => c.ok(p))).map(p => names.find(n => p[n] === w.scene.crime)))];
  if (w.style === 'case') found = names.filter(n => !w.clues.some(c => c.cuts.includes(n)));
  if (w.style === 'timeline') found = w.suspects.filter(s => {
    let run = 0, best = 0;
    for (let m = s.in; m < s.out; m++) { run = w.suspects.some(o => o !== s && o.in <= m && m < o.out) ? 0 : run + 1; best = Math.max(best, run); }
    return best >= w.span.alone;
  }).map(s => s.name);
  assert.deepEqual(found, [w.answer], w.title);
}
const used = new Set();
for (const p of crosswords) {
  const { words, right, rows, cols } = layout(p), name = p.map(w => w[0]).join(' ');
  assert.equal(words.length, 4, name);
  assert(rows <= 6 && cols <= 7, `${name} fits a phone`);
  for (const w of words) {
    assert(!used.has(w.answer), `${w.answer} used twice`); used.add(w.answer);
    assert(!w.clue.toUpperCase().includes(w.answer), `${w.answer} is in its own clue`);
    w.cells.forEach((k, i) => assert.equal(right[k], w.answer[i], `${name} letters clash`));
    const others = words.filter(o => o.across !== w.across);
    assert(others.length === 2 && others.every(o => o.cells.some(k => w.cells.includes(k))), `${name} all linked`);
  }
  // No stray words: every run of two or more letters must be one of the four.
  const runs = [], line = (n, m, k) => { for (let a = 0; a < n; a++) { let r = ''; for (let b = 0; b <= m; b++) { const l = right[k(a, b)]; if (l) r += l; else { if (r.length > 1) runs.push(r); r = ''; } } } };
  line(rows, cols, (a, b) => `${a},${b}`); line(cols, rows, (a, b) => `${b},${a}`);
  same(runs, words.map(w => w.answer), `${name} stray letters`);
}
assert.equal(dayNumber([2026, 12, 24], new Date(2026, 11, 23, 23, 59)), 0);
for (let d = 1; d < 9; d++) assert.equal(new Set(pack(d, 4)).size, 4);
assert.equal(new Set([1, 2, 3, 4, 5].flatMap(d => pack(d))).size, allBreeds.length);
const first = [2026, 12, 22];
assert.equal(dayNumber(first, new Date(2026, 11, 22, 0, 1)), 1);
assert.equal(dayNumber(first, new Date(2026, 11, 22, 23, 59)), 1);
assert.equal(dayNumber(first, new Date(2027, 6, 1, 12)), 192);
assert.equal(clock(222000), '3:42');
assert.equal(legMs({ start: 0, end: 61900, penalty: 10000 }), 71000);
const h = Object.fromEntries([1, 2, 4, 7, 8].map(d => [d, { totalMs: d * 1000 }]));
assert.equal(stats(h, 8).streak, 2); // two missed days end it
assert.equal(stats({ 1: h[1], 2: h[2], 4: h[4] }, 5).streak, 3); // one is forgiven
const games = ['grid', 'lineup', 'crossword'], id = 'a'.repeat(32), legs = { grid: 40, lineup: 20, crossword: 39 };
const read = b => readFinish({ id, day: 5, legs, ...b }, { games, today: 5 });
assert.equal(read({}).total, 99);
assert.equal(read({ legs: { crossword: 39, lineup: 20, grid: 40 } }).board, read({}).board);
assert.notEqual(read({ test: true }).board, read({}).board);
for (const bad of [{ day: 7 }, { day: 0 }, { id: 'x' }, { legs: {} }, { legs: { hack: 9 } }, { legs: { grid: 1 } }, { legs: { grid: '40' } }, { legs: { grid: 4.5 } }]) assert.equal(read(bad), null);
assert.equal(connection('203.0.113.9'), '203.0.113.9');
assert.equal(connection('::ffff:203.0.113.9'), '203.0.113.9');
assert.equal(connection('2001:0db8:1:2:aaaa::1'), connection('2001:db8:1:2:bbbb:1:2:3'));
assert.equal(connection('2001:db8::1'), '2001:db8:0:0');
assert.notEqual(connection('2001:db8:1:3::1'), connection('2001:db8:1:2::1'));
assert.equal(readInitials('TOM'), 'TOM');
for (const bad of ['tom', 'TO', 'TOMS', '<b>', 'KKK', null]) assert.equal(readInitials(bad), null);
console.log(`OK: ${grids.length} grids, ${lineups.length} lineups, ${crimes.length} whodunits, ${crosswords.length} crosswords`);

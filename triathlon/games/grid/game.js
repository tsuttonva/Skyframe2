import { el } from '../../js/dom.js';
import { puzzles } from './puzzles.js';
import { puzzles as practice } from './practice.js';

const STARTERS = [0, 1, 5]; // two in one row, one elsewhere: fixes what is a row, a column, and their order
const WRONG = 10, HINT = 15;
const open = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => !STARTERS.includes(c));
const row = c => Math.floor(c / 3), col = c => c % 3;
const line = h => (h < 3 ? [0, 1, 2].map(i => h * 3 + i) : [0, 1, 2].map(i => i * 3 + h - 3)); // 0-2 rows, 3-5 columns

export default {
  id: 'grid', name: 'The Grid', short: 'Grid', color: '#2447d8',
  css: new URL('./grid.css', import.meta.url).href,
  rules: [
    'Three tiles are already placed. Add the other six. Every row and every column shares a theme.',
    'Tap a tile, then a square. Tap a placed tile to pick it up.',
    `Moving tiles is free. When you tap Check, each tile in the wrong spot adds ${WRONG} seconds. A hint adds ${HINT}.`,
  ],
  pick(day, testing) { const set = testing ? practice : puzzles; return set[(day - 1) % set.length]; },

  // Tiles are known by the square they belong in, 0-8.
  mount(root, p, ctx) {
    const s = ctx.state || { board: [0, 1, null, null, null, 5, null, null, null], locked: [...STARTERS], near: [], far: [], hints: [], msg: '' };
    let held = null;
    const heads = [...p.rows, ...p.cols];
    const solved = () => s.locked.length === 9;
    const shown = h => s.hints.includes(h) || line(h).every(c => s.locked.includes(c));
    const commit = () => { ctx.save(s); draw(); };
    const clearMark = t => { s.near = s.near.filter(x => x !== t); s.far = s.far.filter(x => x !== t); };

    function tapCell(c) {
      if (s.locked.includes(c)) return;
      const there = s.board[c];
      if (held === null) { if (there === null) return; held = there; draw(); return; }
      if (held === there) { s.board[c] = null; clearMark(held); held = null; return commit(); }
      const from = s.board.indexOf(held);
      if (from >= 0) s.board[from] = there;           // swap two placed tiles
      s.board[c] = held;
      clearMark(held); if (there !== null) clearMark(there);
      held = null; s.msg = ''; commit();
    }
    function tapTray(t) { held = held === t ? null : t; draw(); }
    function check() {
      const wrong = open.filter(c => s.board[c] !== c);
      s.locked = [...STARTERS, ...open.filter(c => s.board[c] === c)];
      s.near = []; s.far = []; held = null;
      for (const c of wrong) { const t = s.board[c]; (row(t) === row(c) || col(t) === col(c) ? s.near : s.far).push(t); }
      s.msg = wrong.length ? `${wrong.length} misplaced. Yellow: right row or column. Gray: neither.` : '';
      if (wrong.length) ctx.penalty(wrong.length * WRONG);
      commit();
      if (solved()) ctx.done();
    }
    function hint() {
      const h = [2, 5, 1, 4, 3, 0].find(x => !shown(x)); // least obvious lines first
      if (h === undefined) return;
      s.hints.push(h); ctx.penalty(HINT); commit();
    }

    const head = h => el('div.head' + (shown(h) ? '.on' : ''), null, shown(h) ? heads[h] : '?');
    const long = t => (t !== null && p.tiles[t].split(' ').some(w => w.length > 10) ? '.long' : '');
    const mark = t => (s.near.includes(t) ? '.near' : s.far.includes(t) ? '.far' : '');
    function draw() {
      const full = open.every(c => s.board[c] !== null);
      const tray = p.tray.map(name => p.tiles.indexOf(name));
      root.replaceChildren(
        el('div.board', null,
          [3, 4, 5].map(head),
          [0, 1, 2].map(r => [
            el('div.rowhead', null, head(r)),
            line(r).map(c => {
              const t = s.board[c], locked = s.locked.includes(c);
              return el('button.cell' + (locked ? '.right' : t === null ? '.empty' : mark(t)) + (t !== null && held === t ? '.held' : '') + long(t),
                { onclick: () => tapCell(c), disabled: locked, 'aria-label': `Row ${r + 1}, column ${col(c) + 1}: ${t === null ? 'empty' : p.tiles[t]}` },
                t === null ? '' : p.tiles[t]);
            })])),
        solved() ? '' : el('p.msg', { 'aria-live': 'polite' }, s.msg || (held === null ? 'Tap a tile to pick it up.' : `Now tap a square for ${p.tiles[held]}.`)),
        solved() ? '' : el('div.tray', null, tray.map(t => (s.board.includes(t)
          ? el('span.gone')
          : el('button.tile' + (held === t ? '.held' : '') + long(t), { onclick: () => tapTray(t), 'aria-pressed': String(held === t) }, p.tiles[t])))),
        solved() ? '' : el('div.acts', null,
          el('button.plain', { onclick: hint, disabled: heads.every((_, h) => shown(h)) }, `Hint +${HINT}s`),
          el('button.big', { onclick: check, disabled: !full }, 'Check')));
    }
    draw();
  },

  solution(root, p) {
    root.append(...[0, 1, 2].map(r => el('p', null, el('b', null, `${p.rows[r]}: `), line(r).map(c => p.tiles[c]).join(', '))),
      el('p', null, el('b', null, 'Columns: '), p.cols.join(', ')));
  },
};

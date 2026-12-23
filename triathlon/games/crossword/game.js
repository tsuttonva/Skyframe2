import { el } from '../../js/dom.js';
import { puzzles } from './puzzles.js';
import { puzzles as practice } from './practice.js';

const WRONG = 5, REVEAL = 10;
const key = (r, c) => `${r},${c}`;

// words: [{ answer, across, clue, no, cells: ['r,c', ...] }], across first
export function layout(p) {
  const words = p.map(([answer, r, c, dir, clue]) => ({
    answer, clue, across: dir === 'across', r, c,
    cells: [...answer].map((_, i) => (dir === 'across' ? key(r, c + i) : key(r + i, c))),
  }));
  const right = {};
  for (const w of words) w.cells.forEach((k, i) => { right[k] = w.answer[i]; });
  const at = Object.keys(right).map(k => k.split(',').map(Number));
  const rows = Math.max(...at.map(a => a[0])) + 1, cols = Math.max(...at.map(a => a[1])) + 1;
  const no = {}; let n = 0;
  for (const w of [...words].sort((a, b) => a.r - b.r || a.c - b.c)) no[w.cells[0]] = no[w.cells[0]] || ++n;
  for (const w of words) w.no = no[w.cells[0]];
  words.sort((a, b) => b.across - a.across || a.no - b.no);
  return { words, right, rows, cols, no };
}

export default {
  id: 'crossword', name: 'The Crossword', short: 'Crossword', color: '#7b2468',
  css: new URL('./crossword.css', import.meta.url).href,
  rules: [
    'Four clues, four words, all linked together.',
    'Tap a square and type. Tap it again to switch between across and down.',
    `Typing is free. When you tap Check, each wrong letter adds ${WRONG} seconds. Revealing a letter adds ${REVEAL}.`,
  ],
  pick(day, testing) { const set = testing ? practice : puzzles; return set[(day - 1) % set.length]; },

  mount(root, p, ctx) {
    const { words, right, rows, cols, no } = layout(p);
    const all = Object.keys(right);
    const s = ctx.state || { typed: {}, locked: [], wrong: [], word: 0, cell: words[0].cells[0], msg: '' };
    const solved = () => s.locked.length === all.length;
    const open = k => !s.locked.includes(k);
    const empty = k => open(k) && !s.typed[k];
    const word = () => words[s.word];

    function go(w) { s.word = (w + words.length) % words.length; const c = word().cells; s.cell = c.find(empty) || c.find(open) || c[0]; }
    function nextWord() { // the next word with a gap, if any
      for (let i = 1; i < words.length; i++) if (words[(s.word + i) % words.length].cells.some(empty)) return go(s.word + i);
    }
    function tapCell(k) {
      const here = words.map((w, i) => i).filter(i => words[i].cells.includes(k));
      if (k === s.cell && here.length > 1) s.word = here.find(i => i !== s.word);
      else if (!here.includes(s.word)) s.word = here[0];
      s.cell = k; commit();
    }
    function type(letter) {
      if (solved()) return;
      const c = word().cells, i = c.indexOf(s.cell), had = s.typed[s.cell];
      if (open(s.cell)) { s.typed[s.cell] = letter; s.wrong = s.wrong.filter(x => x !== s.cell); s.msg = ''; }
      // Filling a gap jumps to the next gap. Typing over a letter just moves along.
      const on = c.slice(i + 1).find(had ? open : empty) || (had ? null : c.find(empty));
      if (on) s.cell = on; else nextWord();
      commit();
    }
    function erase() {
      if (solved()) return;
      const c = word().cells;
      if (!open(s.cell) || !s.typed[s.cell]) s.cell = c.slice(0, c.indexOf(s.cell)).reverse().find(open) || s.cell;
      if (open(s.cell)) { delete s.typed[s.cell]; s.wrong = s.wrong.filter(x => x !== s.cell); }
      commit();
    }
    function finish() { if (solved()) ctx.done(); }
    function check() {
      if (all.some(empty)) return;
      s.wrong = all.filter(k => open(k) && s.typed[k] !== right[k]);
      s.locked = all.filter(k => !s.wrong.includes(k));
      s.msg = s.wrong.length ? `${s.wrong.length} wrong ${s.wrong.length === 1 ? 'letter' : 'letters'}, marked in yellow.` : '';
      if (s.wrong.length) {
        ctx.penalty(s.wrong.length * WRONG);
        s.cell = s.wrong[0]; s.word = words.findIndex(w => w.cells.includes(s.cell));
      }
      commit(); finish();
    }
    function reveal() {
      const k = open(s.cell) ? s.cell : word().cells.find(open) || all.find(open);
      if (!k) return;
      s.typed[k] = right[k]; s.locked.push(k); s.wrong = s.wrong.filter(x => x !== k); s.msg = '';
      ctx.penalty(REVEAL);
      if (word().cells.some(empty)) s.cell = word().cells.find(empty); else nextWord();
      commit(); finish();
    }
    const commit = () => { ctx.save(s); draw(); };

    // The keyboard is built once and never redrawn, so fast two-thumb typing can't lose a letter.
    const press = (label, run, props = {}, cls = '') => el('button.key' + cls, {
      ...props,
      onpointerdown: e => { e.preventDefault(); run(); },
      onclick: e => { if (e.detail === 0) run(); }, // keyboards and screen readers
    }, label);
    const board = el('div.board', { style: `--cols:${cols}` }), msg = el('p.msg', { 'aria-live': 'polite' });
    const clue = el('button.clue', { onclick: () => { go(s.word + 1); commit(); }, 'aria-live': 'polite' });
    const checkButton = el('button.big', { onclick: check }, 'Check');
    const list = el('div.answers');
    const controls = el('div.controls', null,
      el('div.cluebar', null,
        el('button.step', { onclick: () => { go(s.word - 1); commit(); }, 'aria-label': 'Previous clue' }, '‹'), clue,
        el('button.step', { onclick: () => { go(s.word + 1); commit(); }, 'aria-label': 'Next clue' }, '›')),
      msg,
      el('div.keys', null, ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((line, i) => el('div', null,
        [...line].map(l => press(l, () => type(l))),
        i === 2 && press('⌫', erase, { 'aria-label': 'Delete' }, '.wide')))),
      el('div.acts', null, el('button.plain', { onclick: reveal }, `Reveal +${REVEAL}s`), checkButton));
    root.append(board, controls, list);

    document.addEventListener('keydown', function typed(e) {
      if (!root.isConnected || solved()) return document.removeEventListener('keydown', typed);
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[a-z]$/i.test(e.key)) type(e.key.toUpperCase());
      else if (e.key === 'Backspace') { e.preventDefault(); erase(); }
    });

    function draw() {
      const done = solved(), w = word(), cells = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = key(r, c);
        if (!right[k]) { cells.push(el('i')); continue; }
        const cls = done || s.locked.includes(k) ? '.right' : s.wrong.includes(k) ? '.wrong' : '';
        cells.push(el('button.sq' + cls + (done ? '' : k === s.cell ? '.now' : w.cells.includes(k) ? '.in' : ''),
          { onclick: () => tapCell(k), disabled: done, 'aria-label': `Row ${r + 1}, column ${c + 1}: ${s.typed[k] || 'empty'}` },
          no[k] && el('small', null, String(no[k])), s.typed[k] || ''));
      }
      board.replaceChildren(...cells);
      clue.replaceChildren(el('b', null, `${w.no} ${w.across ? 'across' : 'down'}`), ` ${w.clue} (${w.answer.length})`);
      msg.textContent = s.msg;
      checkButton.disabled = all.some(empty);
      controls.hidden = done;
      list.replaceChildren(...(done ? words.map(x => el('p', null, el('b', null, `${x.answer}: `), x.clue)) : []));
    }
    draw();
  },

  solution(root, p) {
    root.append(...layout(p).words.map(w => el('p', null, `${w.no} ${w.across ? 'across' : 'down'}: `, el('b', null, w.answer), ` (${w.clue})`)));
  },
};

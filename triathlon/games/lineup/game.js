import { el } from '../../js/dom.js';
import { puzzles } from './puzzles.js';
import { puzzles as practice } from './practice.js';

const WRONG = 10;

export default {
  id: 'lineup', name: 'The Lineup', short: 'Lineup', color: '#c5311a',
  css: new URL('./lineup.css', import.meta.url).href,
  rules: [
    'Put five things in the right order.',
    'Tap them in order, first to last. Tap one in the list to take it back.',
    `Each wrong check costs ${WRONG} seconds. Correct ones lock in.`,
  ],
  pick(day, testing) { const set = testing ? practice : puzzles; return set[(day - 1) % set.length]; },

  // Items are known by their correct position, 0-4.
  mount(root, p, ctx) {
    const s = ctx.state || { slots: [null, null, null, null, null], locked: [], msg: '' };
    const names = p.items.map(i => i[0]);
    const commit = () => { ctx.save(s); draw(); };
    const solved = () => s.locked.length === 5;
    function add(i) { const at = s.slots.indexOf(null); if (at >= 0) { s.slots[at] = i; s.msg = ''; commit(); } }
    function remove(at) { s.slots[at] = null; commit(); }
    function check() {
      s.locked = [0, 1, 2, 3, 4].filter(i => s.slots[i] === i);
      const right = s.locked.length;
      s.slots = s.slots.map((v, i) => (v === i ? v : null));
      s.msg = `${right} of 5 in the right place.`;
      if (!solved()) ctx.penalty(WRONG);
      commit();
      if (solved()) ctx.done();
    }
    function draw() {
      root.replaceChildren(
        el('h2', null, p.ask),
        el('p.end', null, p.from),
        el('ol.slots', null, s.slots.map((v, at) => el('li', null, s.locked.includes(at)
          ? el('div.slot.right', null, names[v], solved() && el('small', null, p.items[v][1]))
          : v === null ? el('div.slot.empty', null, String(at + 1))
          : el('button.slot', { onclick: () => remove(at), 'aria-label': `Remove ${names[v]} from place ${at + 1}` }, names[v])))),
        el('p.end', null, p.to),
        solved() ? '' : el('div.pool', null, p.shuffled.map(n => names.indexOf(n))
          // A placed item leaves a gap, so the others never move under the player's thumb.
          .map(i => el('button.item' + (s.slots.includes(i) ? '.placed' : ''), { onclick: () => add(i), disabled: s.slots.includes(i) }, names[i]))),
        solved() ? '' : el('p.msg', { 'aria-live': 'polite' }, s.msg),
        solved() ? '' : el('button.big', { onclick: check, disabled: s.slots.includes(null) }, 'Check'));
    }
    draw();
  },

  solution(root, p) {
    root.append(el('p', null, p.ask), el('ol', null, p.items.map(([n, why]) => el('li', null, `${n} (${why})`))));
  },
};

import { el, svg } from '../../js/dom.js';
import { dog } from '../../js/dogs.js';
import { puzzles } from './puzzles.js';

const WRONG = 30;
// Mystery styles in rotation. Remove one to retire it.
const styles = ['faces', 'where', 'timeline', 'alibi', 'case'];
const live = puzzles.filter(p => styles.includes(p.style));

const breeds = { Uma: 'poodle', Max: 'corgi', Bea: 'beagle', Gus: 'basset', Ivy: 'husky', Theo: 'doberman' };
const time = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const traits = l => [l.hat ? 'Hat' : 'No hat', l.glasses ? 'Glasses' : 'No glasses', `${l.bandana[0].toUpperCase()}${l.bandana.slice(1)} bandana`];

export default {
  id: 'whodunit', name: 'The Whodunit', short: 'Whodunit', color: '#0c6156',
  css: new URL('./whodunit.css', import.meta.url).href,
  rules: [
    'Find the culprit. Every clue is true.',
    'Tap a suspect to cross them off. Tap Accuse when you are sure.',
    `A wrong accusation costs ${WRONG} seconds.`,
  ],
  pick: day => live[(day - 1) % live.length],

  mount(root, p, ctx) {
    const s = ctx.state || { out: [], cleared: [], solved: false };
    const commit = () => { ctx.save(s); draw(); };
    function toggle(n) { s.out = s.out.includes(n) ? s.out.filter(x => x !== n) : [...s.out, n]; commit(); }
    function accuse(n) {
      if (n === p.answer) { s.solved = true; commit(); ctx.done(); return; }
      s.cleared.push(n); ctx.penalty(WRONG); commit();
    }
    // A suspect shows whichever of these the puzzle gives them.
    const card = q => {
      const n = q.name, cleared = s.cleared.includes(n), out = cleared || s.out.includes(n), guilty = s.solved && n === p.answer;
      return el('li.suspect' + (q.quote || q.facts ? '.talks' : '') + (guilty ? '.guilty' : (out && !s.solved) ? '.out' : ''), null,
        el('button.who', { onclick: () => toggle(n), disabled: cleared || s.solved, 'aria-pressed': String(out), 'aria-label': `Cross off ${n}` },
          svg(dog(breeds[n], q.look || { bandana: 'yellow' })),
          el('span', null, el('b', null, n),
            q.look && traits(q.look).map(t => el('small', null, t)),
            q.facts && q.facts.map(f => el('small', null, f)),
            q.quote && el('q', null, q.quote),
            cleared && el('small', null, 'Not guilty'))),
        s.solved ? (guilty ? el('b.stamp', null, 'Guilty') : '') : el('button.accuse', { onclick: () => accuse(n), disabled: cleared, 'aria-label': `Accuse ${n}` }, 'Accuse'));
    };
    const chart = () => {
      const { from, to, step } = p.span, pct = m => `${(m - from) / (to - from) * 100}%`;
      const marks = []; for (let m = from; m <= to; m += step) marks.push(m);
      return el('div.chart', null,
        el('div.row.scale', null, el('span'), el('div', null, marks.map(m => el('i', { style: `left:${pct(m)}` }, time(m))))),
        p.suspects.map(q => el('div.row', null, el('span', null, q.name),
          el('div', { 'aria-label': `${time(q.in)} to ${time(q.out)}`, role: 'img' },
            marks.map(m => el('u', { style: `left:${pct(m)}` })),
            el('em', { style: `left:${pct(q.in)};width:${(q.out - q.in) / (to - from) * 100}%` })))));
    };
    function draw() {
      root.replaceChildren(
        el('h2', null, p.title), el('p', null, p.setup),
        p.clues.length ? el('ul.clues', null, p.clues.map(c => el('li', null, c.text))) : '',
        p.span ? chart() : '',
        el('ul.suspects' + (p.suspects.length > 4 ? '.many' : ''), null, p.suspects.map(card)),
        s.solved ? el('p.why', null, p.why) : '');
    }
    draw();
  },

  solution(root, p) { root.append(el('p', null, `${p.title} `, el('b', null, p.answer), `. ${p.why}`)); },
};

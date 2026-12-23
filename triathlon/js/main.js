import { config } from './config.js';
import { el, svg } from './dom.js';
import { dayNumber, msToMidnight, clock, legMs } from './time.js';
import { createStore, stats } from './store.js';
import { shareText, shareResult, sharePicture, drawCard, copy } from './share.js';
import { dog, breedName, pack } from './dogs.js';
import { leaderboard, seconds } from './board.js';

const app = document.getElementById('app');
const loaded = {};
async function load(ids) {
  return Promise.all(ids.map(id => loaded[id] || (loaded[id] = import(`../games/${id}/game.js`).then(({ default: g }) =>
    new Promise(done => {
      document.head.append(el('link', { rel: 'stylesheet', href: g.css, onload: () => done(g), onerror: () => done(g) }));
    })))));
}
// What a tester picked ('legs' or 'day') lasts until the tab is closed.
const chosen = {
  get(what) { try { return JSON.parse(sessionStorage.getItem(`${config.storagePrefix}.test.${what}`)); } catch { return null; } },
  set(what, v) { try { sessionStorage.setItem(`${config.storagePrefix}.test.${what}`, JSON.stringify(v)); } catch { /* fine */ } },
};
const startingLegs = () => load((location.hash === '#test' && chosen.get('legs')) || config.legs);
let games = await startingLegs();

// #test opens the tester tools: any day, replay allowed, kept apart from real results.
let testing = location.hash === '#test';
let store, day, ticker;
async function open(d) {
  store = createStore(config.storagePrefix + (testing ? '.test' : ''));
  if (testing && d) chosen.set('day', d);
  day = d || (testing ? chosen.get('day') || 1 : dayNumber(config.firstDay));
  if (day < 1) return soon();
  // If the line-up changed today, players who already ran the old one keep their result.
  const ran = Object.keys(store.run(day).legs);
  if (!testing) games = await load(ran.length >= config.legs.length ? ran : config.legs);
  route();
}

const legOf = (run, g) => run.legs[g.id];
const finished = run => games.every(g => legOf(run, g)?.end);
const resultOf = run => {
  const legs = games.map(g => ({ id: g.id, name: g.name, ms: legMs(legOf(run, g)), penaltyMs: legOf(run, g).penalty }));
  return { v: 1, day: run.day, totalMs: legs.reduce((t, l) => t + l.ms, 0), legs };
};

function route() {
  const run = store.run(day);
  if (finished(run)) return results(run);
  const i = games.findIndex(g => !legOf(run, g)?.end);
  if (legOf(run, games[i])) return play(i);
  return i === 0 ? home() : intro(i);
}

function show(color, ...kids) {
  clearInterval(ticker);
  document.body.style.setProperty('--ground', color || '');
  document.body.classList.toggle('leg', !!color);
  app.replaceChildren(...kids);
  scrollTo(0, 0);
}

function soon() {
  const left = el('b');
  show('', el('main.home', null,
    el('header', null, el('h1', null, config.name), el('p', null, 'Three quick puzzles, one clock, a new race every day.')),
    dogs([null, null, null]),
    el('div.cta', null, el('p', null, 'The first race starts in ', left), packLine(3))));
  const tick = () => { left.textContent = clock(msToMidnight() - dayNumber(config.firstDay) * 864e5); if (dayNumber(config.firstDay) > 0) open(); };
  tick(); ticker = setInterval(tick, 1000);
}

// The day's dogs on the podium. steps: games, or nulls before launch.
function dogs(steps) {
  const order = steps.length === 3 ? [1, 0, 2] : steps.map((_, i) => i); // tallest step in the middle
  const today = pack(Math.max(1, day), steps.length), colors = ['red', 'yellow', 'green', 'blue'];
  return el('figure', null, el('div.podium', { 'aria-hidden': 'true' }, order.map(i => el('div.step', { style: `--c:${steps[i] ? steps[i].color : ['#2447d8', '#c5311a', '#7b2468'][i]};--h:${[116, 84, 60, 40][i] || 40}` },
      svg(dog(today[i], { bandana: colors[i % 4] })), el('b', null, String(i + 1)), el('span', null, steps[i] ? steps[i].short : '')))));
}
const packLine = n => { // left to right, as they stand
  const d = pack(Math.max(1, day), n).map(breedName);
  return el('p.small', null, `Today's pack: ${(n === 3 ? [d[1], d[0], d[2]] : d).join(', ')}`);
};

function home() {
  const s = stats(store.history(), day);
  show('',
    el('main.home', null,
      el('header', null,
        el('h1', null, config.name),
        el('p', null, `${games.length} quick ${games.length === 1 ? 'puzzle' : 'puzzles'}, one clock. Fastest time wins the day.`)),
      dogs(games),
      el('div.cta', null,
        el('button.big', { id: 'start', onclick: () => intro(0) }, `Play ${testing ? 'practice puzzle' : 'puzzle'} ${day}`),
        el('p', null, testing ? 'Practice as often as you like. These never count.' : s.played ? `Streak ${s.streak} · Best time ${clock(s.best)}` : 'You get one run a day, so make it count.'),
        packLine(games.length)),
      testTools()));
}

function intro(i) {
  const g = games[i];
  show(g.color, el('main.intro', null,
    el('p', null, `Leg ${i + 1} of ${games.length}`),
    el('h1', null, g.name),
    el('ul', null, g.rules.map(r => el('li', null, r))),
    el('button.big', { id: 'go', onclick: () => begin(i) }, 'Go'),
    el('p.small', null, 'The clock starts when you tap Go, and keeps running if you leave.'),
    testTools()));
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

function begin(i) {
  const run = store.run(day), g = games[i];
  if (!legOf(run, g)) {
    run.id = run.id || newId(); // random, says nothing about the player
    run.legs[g.id] = { start: Date.now(), end: null, penalty: 0, state: null };
    store.saveRun(run);
  }
  route();
}

function play(i) {
  const g = games[i], run = store.run(day), leg = legOf(run, g);
  const time = el('time', { role: 'timer' }), flash = el('span.flash', { 'aria-live': 'polite' });
  const root = el(`section.game.${g.id}`), after = el('div.after', { 'aria-live': 'polite' });
  const tick = () => { time.textContent = clock((leg.end || Date.now()) - leg.start + leg.penalty); };
  show(g.color,
    el('header.bar', null,
      el('span', null, `${i + 1}/${games.length} ${g.name}`), el('div', null, flash, time)),
    el('main.play', null, root, after));
  // Everything a game is allowed to know about the outside world:
  g.mount(root, g.pick(day, testing), {
    state: leg.state,
    save(state) { if (!leg.end) { leg.state = state; store.saveRun(run); } },
    penalty(seconds) {
      if (leg.end) return;
      leg.penalty += seconds * 1000; store.saveRun(run); tick();
      flash.textContent = `+${seconds}s`;
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    },
    done() {
      if (leg.end) return;
      leg.end = Date.now(); store.saveRun(run); clearInterval(ticker); tick();
      const last = finished(run);
      if (last) store.saveResult(resultOf(run));
      after.append(el('div.split', null,
        el('p', null, `${g.name} done in `, el('b', null, clock(legMs(leg))),
          leg.penalty ? `, with ${leg.penalty / 1000}s of penalties` : ', no penalties'),
        el('button.big', { id: 'next', onclick: route }, last ? 'See my time' : `Next: ${games[i + 1].name}`),
        el('p.small', null, 'The clock is stopped.')));
      after.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' });
    },
  });
  tick();
  if (!leg.end) ticker = setInterval(tick, 250);
}

function pageUrl() {
  const meta = document.querySelector('meta[name="share-url"]')?.content;
  if (config.publicUrl || meta) return config.publicUrl || meta;
  return self !== top ? '' : location.href.split(/[?#]/)[0]; // inside a frame our address is no use to anyone
}

function results(run) {
  const r = resultOf(run), s = stats(store.history(), day);
  const text = shareText(config, r, pageUrl(), testing);
  const note = el('p.note', { 'aria-live': 'polite' }), next = el('b'), pic = el('div.pic');
  const say = m => { note.textContent = m; };
  const share = async () => {
    const how = await shareResult(text);
    if (how === 'copied') say('Copied. Paste it into a message.');
    if (how === 'failed') say('Your browser blocked copying. Take a screenshot instead.');
  };
  const picture = async () => {
    const c = drawCard(config, r, Object.fromEntries(games.map(g => [g.id, g.color])));
    if (await sharePicture(c)) return;
    pic.replaceChildren(el('p', null, 'Press and hold the picture to save or share it.'),
      el('img', { src: c.toDataURL('image/png'), alt: `Finished in ${clock(r.totalMs)}` }));
    pic.scrollIntoView({ block: 'start' });
  };
  if (!run.id) { run.id = newId(); store.saveRun(run); }
  const mine = r.totalMs / 1000, verdict = el('p.verdict', { 'aria-live': 'polite' }, `You finished in ${seconds(mine)}.`);
  const avg = Object.fromEntries(games.map(g => [g.id, el('small')]));
  const board = leaderboard({
    api: config.api, last: store.initials(), saveLast: v => store.saveInitials(v),
    run: { id: run.id, day, test: testing, legs: Object.fromEntries(r.legs.map(l => [l.id, l.ms / 1000])) },
    onData(d) {
      verdict.textContent = d.players > 1
        ? `You finished in ${seconds(mine)}. The average for the day is ${seconds(d.average)}.`
        : `You finished in ${seconds(mine)}. You're the first one done today!`;
      for (const l of r.legs) avg[l.id].textContent = d.players > 1 ? `You: ${l.ms / 1000} sec. Average: ${d.averages[l.id]} sec` : '';
    },
  });
  show('', el('main.results', null,
    el('header', null, svg(dog(pack(day)[0], { bandana: 'red' })), el('p', null, `${config.name} ${testing ? 'practice ' : ''}#${day}`), el('h1.total', null, clock(r.totalMs)), verdict),
    board,
    el('ol.legs', null, r.legs.map((l, i) => el('li', { style: `--c:${games[i].color}` },
      el('span', null, l.name, l.penaltyMs ? el('small', null, `includes ${l.penaltyMs / 1000}s penalty`) : el('small', null, 'no penalties'), avg[l.id]),
      el('b', null, clock(l.ms))))),
    el('div.actions', null,
      el('button.big', { id: 'share', onclick: share }, 'Share my time'),
      el('button.plain', { id: 'picture', onclick: picture }, 'Share as picture'),
      el('button.plain', { id: 'copy', onclick: async () => say((await copy(text)) ? 'Copied.' : 'Your browser blocked copying.') }, 'Copy')),
    note, pic,
    el('p.stats', null, `Streak ${s.streak} · Best time ${s.best ? clock(s.best) : clock(r.totalMs)} · Played ${s.played}`),
    el('p.stats', null, 'Next puzzle in ', next),
    el('details', null, el('summary', null, 'See the answers'),
      games.map(g => { const box = el('div'); g.solution(box, g.pick(day, testing)); return el('section.answer', null, el('h2', null, g.name), box); })),
    testTools()));
  const tick = () => { next.textContent = clock(msToMidnight()); };
  tick(); ticker = setInterval(tick, 1000);
}

function testTools() {
  if (!testing) return null;
  const pick = el('select', { id: 'test-day', onchange: e => open(Number(e.target.value)) },
    Array.from({ length: 14 }, (_, i) => el('option', { value: i + 1, selected: i + 1 === day }, `Puzzle ${i + 1}`)));
  const names = { grid: 'Grid', lineup: 'Lineup', whodunit: 'Whodunit', crossword: 'Crossword' };
  const ids = games.map(g => g.id);
  const choose = async (id, on) => {
    const all = [...config.legs, ...config.bench], next = all.filter(x => (x === id ? on : ids.includes(x)));
    if (next.length) { chosen.set('legs', next); games = await load(next); }
    route();
  };
  return el('aside.tools', null, el('b', null, 'Tester tools'), pick,
    el('button.plain', { id: 'test-replay', onclick: () => { store.clearRun(day); route(); } }, 'Replay'),
    [...config.legs, ...config.bench].map(id => el('label', null,
      el('input', { type: 'checkbox', id: `test-${id}`, checked: ids.includes(id), onchange: e => choose(id, e.target.checked) }), names[id] || id)));
}

// A phone tab can stay open for days: move on to the new puzzle, but never mid-race.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || testing || day === dayNumber(config.firstDay) || day < 1) return;
  const run = store.run(day);
  if (!Object.keys(run.legs).length || finished(run)) open();
});
// Same game open in two tabs: follow the one being played.
addEventListener('storage', e => { if (e.key === store.runKey(day)) route(); });
addEventListener('hashchange', async () => {
  testing = location.hash === '#test';
  games = await startingLegs();
  open();
});

open();
if (self === top && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

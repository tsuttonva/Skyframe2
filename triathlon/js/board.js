// The day's arcade leaderboard and averages. If there is no server at this
// address (config.api is empty, or answers 404) the game simply goes without.
import { el } from './dom.js';

const PLACES = ['1ST', '2ND', '3RD', '4TH', '5TH'];
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const seconds = n => `${n} ${n === 1 ? 'second' : 'seconds'}`;

async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!/json/.test(r.headers.get('content-type') || '')) return null; // a plain file host: no leaderboard here
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error), { shown: r.status === 422 });
  return data;
}

// run: { id, day, test, legs }. onData gets averages for the rest of the page.
export function leaderboard({ api, run, last, saveLast, onData }) {
  const root = el('section.arcade', { hidden: true });
  if (!api) return root;

  async function refresh() {
    let data;
    try { data = await post(`${api}finish`, run); } catch {
      if (self !== top) return;
      root.hidden = false;
      root.replaceChildren(el('p', null, "Can't reach the leaderboard. Your time is safe on this phone."),
        el('button', { onclick: refresh }, 'Try again'));
      return;
    }
    if (data) draw(data, data.full ? "This internet connection has sent too many times today, so this one isn't on the board." : '');
  }

  function draw(d, note) {
    root.hidden = false;
    onData(d);
    root.replaceChildren(
      el('h2', null, "Today's top 5"),
      el('ol', null, PLACES.map((place, i) => {
        const r = d.top[i];
        return el('li' + (r?.you ? '.you' : ''), null, el('span', null, place),
          el('span', null, r ? r.initials || (r.you ? 'YOU' : '---') : '...'), el('span', null, r ? String(r.total) : ''));
      })),
      note ? el('p', null, note) : '',
      d.canSign ? sign() : '');
  }

  function sign() {
    const letters = /^[A-Z]{3}$/.test(last || '') ? [...last] : ['A', 'A', 'A'];
    const shown = letters.map(l => el('output', null, l)), error = el('p', { 'aria-live': 'polite' });
    const spin = (i, by) => { letters[i] = AZ[(AZ.indexOf(letters[i]) + by + 26) % 26]; shown[i].textContent = letters[i]; error.textContent = ''; };
    let timer;
    const stop = () => { clearTimeout(timer); };
    const arrow = (i, by, label, text) => el('button', {
      'aria-label': `Letter ${i + 1} ${label}`,
      onpointerdown: e => { // tap for one letter, hold to spin
        e.preventDefault(); stop(); spin(i, by);
        const again = () => { if (!root.isConnected) return; spin(i, by); timer = setTimeout(again, 90); };
        timer = setTimeout(again, 400);
      },
      onpointerup: stop, onpointercancel: stop, onpointerleave: stop,
      onclick: e => { if (e.detail === 0) spin(i, by); },
      oncontextmenu: e => e.preventDefault(),
    }, text);
    const done = el('button.end', { id: 'sign', onclick: async () => {
      done.disabled = true;
      const initials = letters.join('');
      try {
        const d = await post(`${api}initials`, { ...run, initials });
        saveLast(initials);
        draw(d, d.top.some(r => r.you) ? '' : 'So close! Someone just knocked you out of the top 5.');
      } catch (e) { error.textContent = e.shown ? e.message : "Didn't go through. Try again."; done.disabled = false; }
    } }, 'Enter');
    return el('div.sign', null, el('p', null, 'You made the top 5! Enter your initials.'),
      el('div.wheels', null, letters.map((_, i) => el('div', null, arrow(i, -1, 'back', '▲'), shown[i], arrow(i, 1, 'forward', '▼')))),
      error, done);
  }

  refresh();
  return root;
}

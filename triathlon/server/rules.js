// What the server will accept. No server code in here, so the tests can use it.
const RUDE = new Set(['ASS', 'CUM', 'COK', 'CNT', 'DIK', 'DIC', 'FAG', 'FCK', 'FKU', 'FUC', 'FUK', 'FUX', 'JIZ', 'KKK', 'KUM', 'NGR', 'NIG', 'POO', 'SEX', 'SUK', 'TIT', 'VAG', 'WTF', 'FKN', 'GOK', 'KYS']);

// Runs one internet connection may add to one day's board. High on purpose: a
// family, an office or a whole mobile network can share a connection.
export const RUNS_PER_CONNECTION = { day: 50, test: 300 };

// The name limits are counted under. IPv6 homes own a whole /64 block, so count the block.
export function connection(ip) {
  if (!ip) return 'unknown';
  if (!ip.includes(':') || ip.includes('.')) return ip.split(':').pop();
  const [head, tail] = ip.toLowerCase().split('::'), a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const all = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return all.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}

export function readInitials(v) {
  return typeof v === 'string' && /^[A-Z]{3}$/.test(v) && !RUDE.has(v) ? v : null;
}

// body: { id, day, test, legs: { grid: 51, lineup: 30, ... } } in whole seconds, penalties included
export function readFinish(body, { games, today }) {
  const { id, day, test, legs } = body || {};
  if (typeof id !== 'string' || !/^[\w-]{16,64}$/.test(id) || !Number.isInteger(day) || day < 1) return null;
  // It is already tomorrow, or still yesterday, somewhere in the world.
  if (!test && Math.abs(day - today) > 1) return null;
  if (test && day > 400) return null;
  if (!legs || typeof legs !== 'object') return null;
  const names = Object.keys(legs);
  if (!names.length || !names.every(n => games.includes(n))) return null;
  if (!names.every(n => Number.isInteger(legs[n]) && legs[n] >= (test ? 0 : 2) && legs[n] <= 172800)) return null;
  // Runs of different games are never ranked against each other.
  const board = `${test ? 'test' : 'day'}:${day}:${[...names].sort().join('+')}`;
  return { id, legs, board, test: !!test, total: names.reduce((t, n) => t + legs[n], 0) };
}

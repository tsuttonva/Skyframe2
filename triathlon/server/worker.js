// Serves the game (static files) and its daily leaderboard from one address.
import { DurableObject } from 'cloudflare:workers';
import { config } from '../js/config.js';
import { dayNumber } from '../js/time.js';
import { readFinish, readInitials, connection, RUNS_PER_CONNECTION } from './rules.js';

// One small database per day and set of games. Requests to it run one at a
// time, so "who finished first" is never in doubt.
export class Board extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    // seq is the order runs arrived, which breaks ties.
    this.sql.exec(`CREATE TABLE IF NOT EXISTS runs (
      seq INTEGER PRIMARY KEY, id TEXT UNIQUE, total INTEGER, legs TEXT, initials TEXT, removed INTEGER DEFAULT 0)`);
    // How many runs each internet connection has sent. Not linked to the runs.
    this.sql.exec('CREATE TABLE IF NOT EXISTS sources (source TEXT PRIMARY KEY, runs INTEGER)');
  }
  finish({ id, total, legs, test }, source) {
    const known = this.sql.exec('SELECT 1 FROM runs WHERE id = ?', id).toArray().length;
    if (!known) {
      const sent = this.sql.exec('SELECT runs FROM sources WHERE source = ?', source).toArray()[0]?.runs || 0;
      if (sent >= RUNS_PER_CONNECTION[test ? 'test' : 'day']) return { ...this.view(id), full: true };
      this.sql.exec('INSERT INTO sources VALUES (?, 1) ON CONFLICT (source) DO UPDATE SET runs = runs + 1', source);
      this.sql.exec('INSERT INTO runs (id, total, legs) VALUES (?, ?, ?)', id, total, JSON.stringify(legs));
    }
    return this.view(id);
  }
  initials(id, initials) {
    // Only a current top-five run, and only once.
    if (this.view(id).canSign) this.sql.exec('UPDATE runs SET initials = ? WHERE id = ?', initials, id);
    return this.view(id);
  }
  // The owner's list. Removed runs stay stored but hidden, so a phone that
  // sends its result again can't put it back.
  list() {
    return this.sql.exec('SELECT seq, total, legs, initials, removed FROM runs ORDER BY removed, total, seq LIMIT 100').toArray()
      .map(r => ({ ...r, legs: JSON.parse(r.legs) }));
  }
  setRemoved(seq, removed) {
    this.sql.exec('UPDATE runs SET removed = ? WHERE seq = ?', removed ? 1 : 0, seq);
    return this.list();
  }
  view(id) {
    const top = this.sql.exec('SELECT id, total, initials FROM runs WHERE NOT removed ORDER BY total, seq LIMIT 5').toArray();
    const mine = top.find(r => r.id === id);
    // A phone left open for hours shouldn't wreck the day's average: 10 minutes a game at most.
    const averages = Object.fromEntries(this.sql.exec(`SELECT key, ROUND(AVG(MIN(value, 600))) AS avg
      FROM runs, json_each(runs.legs) WHERE NOT removed GROUP BY key`).toArray().map(r => [r.key, r.avg]));
    return {
      top: top.map(r => ({ total: r.total, initials: r.initials, you: r.id === id })), // ids stay private
      canSign: !!mine && !mine.initials,
      averages, average: Object.values(averages).reduce((a, b) => a + b, 0),
      players: this.sql.exec('SELECT COUNT(*) AS n FROM runs WHERE NOT removed').one().n,
    };
  }
}

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

// The owner's page (/admin). Off until ADMIN_KEY, a secret of 12 characters or more, is set in Cloudflare.
async function admin(env, body) {
  const key = env.ADMIN_KEY || '';
  if (key.length < 12) return reply({ error: 'No password has been set up in Cloudflare yet.' }, 403);
  if (typeof body?.key !== 'string' || !crypto.subtle.timingSafeEqual(await hash(body.key), await hash(key))) return reply({ error: 'Wrong password.' }, 403);
  const { day, action, seq } = body;
  if (!Number.isInteger(day) || day < 1) return reply({ error: 'Bad request' }, 400);
  const board = env.BOARD.get(env.BOARD.idFromName(`day:${day}:${[...config.legs].sort().join('+')}`));
  if (action === 'list') return reply({ runs: await board.list() });
  if (!['remove', 'restore'].includes(action) || !Number.isInteger(seq)) return reply({ error: 'Bad request' }, 400);
  return reply({ runs: await board.setRemoved(seq, action === 'remove') });
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
    const from = connection(request.headers.get('cf-connecting-ip'));
    const limiter = path === '/api/admin' ? env.ADMIN_LIMIT : env.LIMIT;
    if (!(await limiter.limit({ key: from })).success) return reply({ error: 'Too many tries. Wait a minute.' }, 429);
    let body;
    try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch { return reply({ error: 'Bad request' }, 400); }
    if (path === '/api/admin') return admin(env, body);
    const run = readFinish(body, { games: [...config.legs, ...config.bench], today: Math.max(1, dayNumber(config.firstDay)) });
    if (!run) return reply({ error: 'Bad request' }, 400);
    const board = env.BOARD.get(env.BOARD.idFromName(run.board));
    if (path === '/api/finish') return reply(await board.finish(run, [...await hash(`${run.board}|${from}`)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')));
    if (path === '/api/initials') {
      const initials = readInitials(body.initials);
      return initials ? reply(await board.initials(run.id, initials)) : reply({ error: 'Pick different initials.' }, 422);
    }
    return reply({ error: 'Not found' }, 404);
  },
};

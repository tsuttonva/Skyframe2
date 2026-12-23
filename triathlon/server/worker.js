// Serves the game (static files) and its daily leaderboard from one address.
import { DurableObject } from 'cloudflare:workers';
import { config } from '../js/config.js';
import { dayNumber } from '../js/time.js';
import { readFinish, readInitials } from './rules.js';

// One small database per day and set of games. Requests to it run one at a
// time, so "who finished first" is never in doubt.
export class Board extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    // seq is the order runs arrived, which breaks ties.
    this.sql.exec(`CREATE TABLE IF NOT EXISTS runs (
      seq INTEGER PRIMARY KEY, id TEXT UNIQUE, total INTEGER, legs TEXT, initials TEXT)`);
  }
  finish({ id, total, legs }) {
    this.sql.exec('INSERT OR IGNORE INTO runs (id, total, legs) VALUES (?, ?, ?)', id, total, JSON.stringify(legs));
    return this.view(id);
  }
  initials(id, initials) {
    // Only a current top-five run, and only once.
    if (this.view(id).canSign) this.sql.exec('UPDATE runs SET initials = ? WHERE id = ?', initials, id);
    return this.view(id);
  }
  view(id) {
    const top = this.sql.exec('SELECT id, total, initials FROM runs ORDER BY total, seq LIMIT 5').toArray();
    const mine = top.find(r => r.id === id);
    // A phone left open for hours shouldn't wreck the day's average: 10 minutes a game at most.
    const averages = Object.fromEntries(this.sql.exec(`SELECT key, ROUND(AVG(MIN(value, 600))) AS avg
      FROM runs, json_each(runs.legs) GROUP BY key`).toArray().map(r => [r.key, r.avg]));
    return {
      top: top.map(r => ({ total: r.total, initials: r.initials, you: r.id === id })), // ids stay private
      canSign: !!mine && !mine.initials,
      averages, average: Object.values(averages).reduce((a, b) => a + b, 0),
      players: this.sql.exec('SELECT COUNT(*) AS n FROM runs').one().n,
    };
  }
}

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
    let body;
    try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch { return reply({ error: 'Bad request' }, 400); }
    const run = readFinish(body, { games: [...config.legs, ...config.bench], today: Math.max(1, dayNumber(config.firstDay)) });
    if (!run) return reply({ error: 'Bad request' }, 400);
    const board = env.BOARD.get(env.BOARD.idFromName(run.board));
    if (path === '/api/finish') return reply(await board.finish(run));
    if (path === '/api/initials') {
      const initials = readInitials(body.initials);
      return initials ? reply(await board.initials(run.id, initials)) : reply({ error: 'Pick different initials.' }, 422);
    }
    return reply({ error: 'Not found' }, 404);
  },
};

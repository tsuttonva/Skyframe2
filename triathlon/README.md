# Mental Triathlon (working title)

A daily phone game: three quick puzzles, one clock, lowest time wins the day.
Prototype. Plain HTML, CSS and JavaScript modules with no build step and no
accounts, plus one small Cloudflare Worker for the daily leaderboard. Nothing here depends on the rest of this repo, so the
folder can move to its own repo and domain as is.

## Run and check

    python3 -m http.server      # the game alone, at localhost:8000
    npx wrangler dev            # the game with its leaderboard, at localhost:8787
    npm test                    # proves every puzzle has exactly one answer

Send testers to `/test`, which opens `#test`: pick any practice puzzle, replay it
and choose the games. No account needed. They play each game's `practice.js` set,
never the daily puzzles in `puzzles.js`.
Test runs are stored apart from real ones.

## Layout

- `js/config.js`: name, start date, public address and **which games, in what order**
- `js/main.js`: the race itself (screens, clock, results). Knows nothing about any one game
- `js/store.js`: the only code that touches saved data
- `js/board.js`: the leaderboard, initials and averages on the results page
- `server/`: the Worker. `rules.js` decides what it accepts
- `js/dogs.js`: draws the 15 dogs and picks the day's pack
- `js/share.js`, `js/time.js`, `js/dom.js`: helpers
- `games/<id>/`: one folder per game, with its code, styles and puzzles. Games never import each other

## Swapping a game

1. Make `games/anagram/game.js` with a default export:

```js
export default {
  id: 'anagram',                // same as the folder; styles go under .game.anagram
  name: 'The Anagram', short: 'Anagram', color: '#7a1f5c',   // white text sits on color
  css: new URL('./anagram.css', import.meta.url).href,
  rules: ['Shown before the clock starts.'],
  pick: (day, testing) => puzzle, // day 1, 2, 3... Must give everyone the same puzzle
  mount(root, puzzle, ctx) {},  // draw into root
  solution(root, puzzle) {},    // draw the answers for the results page
};
```

2. In `js/config.js`, change `'whodunit'` to `'anagram'` in `legs`.
3. Add its puzzles to `tests/validate.js`.

`ctx` is all a game sees of the outside: `ctx.state` (what it last saved, or
null), `ctx.save(state)` (plain JSON, call after every move so a reload resumes),
`ctx.penalty(seconds)` and `ctx.done()`.

The Whodunit is built but benched: it is listed under `bench` in `js/config.js`,
and the `#test` tools can add it to a run. Move it to `legs` to make it part of
the daily race.

To retire one style of mystery, remove it from `styles` in `games/whodunit/game.js`.

## Leaderboard

`.github/workflows/game-deploy.yml` deploys on every merge that changes this
folder. By hand, `npx wrangler deploy` puts the game and the leaderboard on one Cloudflare
address. `wrangler.toml` creates everything it needs; there is no database to
set up first. On a plain file host such as GitHub Pages there is no server, so
the leaderboard hides itself and the rest of the game works as usual.

- Lowest total wins. Ties go to whoever's result reached the server first.
- Top five at the moment they finish may enter three initials, once. A short
  list of rude ones is refused (`server/rules.js`).
- Averages count every finished run, with each game capped at 10 minutes so a
  phone left open can't distort them.
- Each day is its own board, by puzzle number. Changing the games starts a new
  board, so different races are never compared. `#test` runs have separate boards.
- Stored per run: a random id, seconds per game, and initials. Separately, a count
  of runs per internet connection, under a scrambled address, for the limit below.
- Limits: 60 calls a minute and 50 runs a day per connection (`server/rules.js`,
  `wrangler.toml`). Someone with many connections can still get past them.
- `/admin` lists a day's runs and removes or restores them. It needs a password:
  in Cloudflare, open the Worker, Settings, Variables and Secrets, and add a
  **Secret** named `ADMIN_KEY`, 12 characters or more. Deploys keep it.
- **Times come from the browser, so they can be faked.** Fine among friends.
  Before promoting it widely, have the server time runs and hold the puzzles.
- Cloudflare's free plan allows 100,000 requests, 5 million rows read and
  100,000 rows written a day (checked December 2026). Each results view reads
  that day's runs a few times over, so past roughly a thousand players a day,
  store running averages instead.
  [Limits](https://developers.cloudflare.com/durable-objects/platform/pricing/)

## Good to know

- There are 14 daily puzzles, then they repeat: from the December 24, 2026 launch,
  **new ones are needed by January 7, 2027**. `#1` is the date in `config.js`;
  before it, players see a countdown.
- One run per browser per day. Private windows and other browsers get round it,
  and answers can be read in the source. Fixing either needs a server.
- Changing the games partway through a day leaves finished players' results alone.
- `sw.js` is network first. It is also needed because SkyFrame's cache-first
  service worker, on the same site, would otherwise serve testers old versions.

## Later: own address, player names, circles

- **Own address**: set `publicUrl`, replace `icons/icon.png`, host the fonts locally.
- **Accounts and circles**: every finished run is already saved as one record,
  `{ v, day, totalMs, legs: [{ id, name, ms, penaltyMs }] }`. Send that from
  `store.saveResult`. A circle is then a list of players, a player can be in
  many, and a leaderboard is one day's records for those players. A server
  should time the runs itself, since times from a browser can be faked.

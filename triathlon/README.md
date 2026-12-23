# Mental Triathlon (working title)

A daily phone game: three quick puzzles, one clock, lowest time wins the day.
Prototype. Plain HTML, CSS and JavaScript modules, with no build step, no
backend and no accounts. Nothing here depends on the rest of this repo, so the
folder can move to its own repo and domain as is.

## Run and check

    python3 -m http.server      # from this folder, then open localhost:8000
    npm test                    # proves every puzzle has exactly one answer

Add `#test` to the address for tester tools: jump to any puzzle and replay it.
Test runs are stored apart from real ones.

## Layout

- `js/config.js`: name, start date, public address and **which games, in what order**
- `js/main.js`: the race itself (screens, clock, results). Knows nothing about any one game
- `js/store.js`: the only code that touches saved data
- `js/share.js`, `js/time.js`, `js/cast.js`, `js/dom.js`: helpers
- `games/<id>/`: one folder per game, with its code, styles and puzzles. Games never import each other

## Swapping a game

1. Make `games/anagram/game.js` with a default export:

```js
export default {
  id: 'anagram',                // same as the folder; styles go under .game.anagram
  name: 'The Anagram', short: 'Anagram', color: '#7a1f5c',   // white text sits on color
  css: new URL('./anagram.css', import.meta.url).href,
  rules: ['Shown before the clock starts.'],
  pick: day => puzzle,          // day 1, 2, 3... Must give everyone the same puzzle
  mount(root, puzzle, ctx) {},  // draw into root
  solution(root, puzzle) {},    // draw the answers for the results page
};
```

2. In `js/config.js`, change `'whodunit'` to `'anagram'` in `legs`.
3. Add its puzzles to `tests/validate.js`.

`ctx` is all a game sees of the outside: `ctx.state` (what it last saved, or
null), `ctx.save(state)` (plain JSON, call after every move so a reload resumes),
`ctx.penalty(seconds)` and `ctx.done()`.

The Crossword is built but benched: it is listed under `bench` in `js/config.js`,
and the `#test` tools can add it to a run. Move it to `legs` to make it part of
the daily race.

To retire one style of mystery, remove it from `styles` in `games/whodunit/game.js`.

## Good to know

- There are 14 days of puzzles, then they repeat. `#1` is the date in `config.js`.
- One run per browser per day. Private windows and other browsers get round it,
  and answers can be read in the source. Fixing either needs a server.
- Changing a leg partway through a day makes that day's finished players play the new leg.
- `sw.js` is network first. It is also needed because SkyFrame's cache-first
  service worker, on the same site, would otherwise serve testers old versions.

## Later: own address, player names, circles

- **Own address**: set `publicUrl`, replace `icons/icon.png`, host the fonts locally.
- **Accounts and circles**: every finished run is already saved as one record,
  `{ v, day, totalMs, legs: [{ id, name, ms, penaltyMs }] }`. Send that from
  `store.saveResult`. A circle is then a list of players, a player can be in
  many, and a leaderboard is one day's records for those players. A server
  should time the runs itself, since times from a browser can be faked.

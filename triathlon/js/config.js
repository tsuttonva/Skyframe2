// Everything that ties the game to a name, a place or a line-up lives here.
export const config = {
  name: 'Mental Triathlon',      // working title
  storagePrefix: 'triathlon',    // changing this resets every player's history
  firstDay: [2026, 12, 24],      // launch: the local date of puzzle #1 (year, month, day)
  // Set when the game has its own address. Empty = share the address it is played at.
  publicUrl: '',
  // The leaderboard server (server/worker.js), relative to the page. Hidden where there is none.
  api: 'api/',
  // The legs, in race order. Names are folders in /games. Swap one here.
  legs: ['grid', 'lineup', 'crossword'],
  // Built but not in the daily race. Tester tools (#test) can add them to a run.
  bench: ['whodunit'],
};

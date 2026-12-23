const DAY = 864e5;
const stamp = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

// Puzzle number for a local calendar date: new puzzle at local midnight.
// Zero or less means the game hasn't launched yet.
export function dayNumber(firstDay, now = new Date()) {
  const [y, m, d] = firstDay;
  return Math.round((stamp(now) - Date.UTC(y, m - 1, d)) / DAY) + 1;
}
export function msToMidnight(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
}
export function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), two = n => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}
// Whole seconds per leg, so the legs always add up to the total on screen.
export const legMs = leg => Math.floor((leg.end - leg.start) / 1000) * 1000 + leg.penalty;

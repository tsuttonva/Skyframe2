// The only file that knows where data is kept. When there are accounts and
// circles, sync from here; nothing else needs to change.
export function createStore(prefix) {
  const memory = {};
  const get = k => {
    try { const v = localStorage.getItem(k); if (v !== null) return JSON.parse(v); } catch { /* blocked or corrupt */ }
    return memory[k];
  };
  const set = (k, v) => {
    memory[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: memory only */ }
  };
  return {
    runKey: day => `${prefix}.run.${day}`,
    run(day) { return get(this.runKey(day)) || { v: 1, day, legs: {} }; },
    saveRun(run) { set(this.runKey(run.day), run); },
    history: () => get(`${prefix}.history`) || {},
    // result: { v, day, totalMs, legs: [{ id, name, ms, penaltyMs }] }
    // This is the record a leaderboard would receive.
    saveResult(result) {
      const h = get(`${prefix}.history`) || {};
      if (!h[result.day]) { h[result.day] = result; set(`${prefix}.history`, h); }
    },
    // The initials this player last put on a leaderboard.
    initials: () => get(`${prefix}.initials`),
    saveInitials(v) { set(`${prefix}.initials`, v); },
    clearRun(day) {
      const k = this.runKey(day), h = get(`${prefix}.history`) || {};
      delete memory[k]; delete h[day];
      try { localStorage.removeItem(k); } catch { /* fine */ }
      set(`${prefix}.history`, h);
    },
  };
}

export function stats(history, today) {
  const days = Object.keys(history).map(Number).filter(d => d <= today).sort((a, b) => b - a);
  // One missed day is forgiven; two in a row end the streak.
  let streak = 0, last = today;
  for (const d of days) { if (last - d > 2) break; streak++; last = d; }
  const best = days.length ? Math.min(...days.map(d => history[d].totalMs)) : null;
  return { played: days.length, streak, best };
}

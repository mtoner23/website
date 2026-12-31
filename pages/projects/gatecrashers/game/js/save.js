// What's remembered between visits, in this browser only.
const KEY = 'gatecrashers', OLD = 'plus-minus-boom', KEPT = 5;      // OLD: what the game used to be called, so nobody loses their progress
export const save = { open: 0, best: [], stars: [], runs: [], seen: [], muted: false, squad: 'recruits', totals: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD) || '{}')); } catch { /* start fresh */ }
save.totals = { stage: Math.max(0, ...save.runs.map(r => r.stage || 0)), bosses: 0, clean: 0, booms: 0, ...save.totals };       // lifetime counts that unlock squads
save.best.forEach((b, i) => { if (b) save.open = Math.max(save.open, i + 1); });
export const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* not saved */ } };
// Files an endless run among the best. Returns its place (0 = best ever), or -1 if it didn't make the list.
export function addRun(run) {
  save.runs = [...save.runs, run].sort((a, b) => b.score - a.score).slice(0, KEPT); keep(); return save.runs.indexOf(run);
}

// The best score, and what has been found, kept in this browser.

const keep = () => {
  try {
    localStorage.setItem('no-little-plans-1', JSON.stringify(rec));
  } catch {}
  log();
};
let newDetours = 0;
let rec = { best: 0, found: [], odd: [] };
try {
  rec = { ...rec, ...JSON.parse(localStorage.getItem('no-little-plans-1') || '{}') };
} catch {}
rec.odd = rec.odd.filter(k => DETOURS[k]);
delete rec.seen; // older versions kept a list of turns already watched
const log = () =>
  ($('log').textContent =
    `Best: ${rec.best} of ${sum(MAXL)} levels · Endings: ${rec.found.length} of 5 · Detours: ${rec.odd.length} of 6`);
function finish() {
  const e = endingOf(order, LV);
  rec.best = Math.max(rec.best, sum(LV));
  if (ENDINGS[e] && !rec.found.includes(e)) rec.found.push(e);
  keep();
}

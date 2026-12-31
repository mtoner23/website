// Gates as level designers think of them: "starts here, gets to there if you camp on it early".
// from/to are shares of the squad you should have by then (add), percents (pct), percent of a gun level (gun), or multiples of that squad (times, root, square).
// resolve() turns a spec into a real gate for a given pace, so levels stay balanced when their pace changes.
import { add as addGate, pct as pctGate, mul, root as rootGate, square as squareGate, gun as gunGate } from './gates.js';
import { RANGE, FIRE } from './constants.js';
import { rankFor } from './army.js';
// Hits a level-1 army lands when it commits early. It grows with fire rate and range, but a little slower than they do,
// so investing in either makes every later gate climb further.
export const campHits = p => 32 * (p.fire * p.range / (FIRE * RANGE)) ** .8;
const spec = kind => (from, to) => ({ kind, from, to });
export const add = spec('add'), pct = spec('pct'), times = spec('times'), gun = spec('gun'), root = spec('root'), square = spec('square');
const FRACTIONS = { 0.5: '×½', 0.75: '×¾', 1.25: '×1¼', 1.5: '×1½', 1.75: '×1¾' };

export function nice(v, digits = 2) { return v ? +v.toPrecision(digits) : 0; }
const round = v => Math.abs(v) < 30 ? Math.round(v) : nice(v);
// p is the pace at that point: { n: squad, gun, fire, range }.
export function resolve(s, p) {
  if (!s) return s;
  const pace = p.n;
  const per = d => s.to == null || d <= 0 ? 0 : nice(d / (campHits(p) * rankFor(pace)));
  switch (s.kind) {
    case 'add': return addGate(s.to == null && Math.abs(s.from * pace) < 1 ? Math.sign(s.from) || 1 : round(s.from * pace), per((s.to - s.from) * pace));
    case 'pct': return pctGate(s.from, per(s.to - s.from));
    case 'gun': return s.to == null && s.from < 0 && p.gun < 1.2 - s.from / 100 ? pctGate(-25) : gunGate(s.from, per(s.to - s.from));      // you can't lose a gun you don't have
    case 'times': return mul(s.from, per(s.to - s.from), s.to == null ? FRACTIONS[s.from] : undefined);
    case 'root': return rootGate(Math.max(2, Math.round(s.from * Math.sqrt(pace))), per((s.to - s.from) * Math.sqrt(pace)));
    case 'square': return squareGate(Math.max(2, nice(pace / s.from, pace > 200 ? 1 : 2)));
  }
}
// What a spec is worth to someone at pace p who camps on it well: how much it multiplies that ability by.
const REACH = .85;
export function camped(s) {
  const v = s.to == null ? s.from : s.from + (s.to - s.from) * REACH;
  switch (s.kind) {
    case 'add': return { gain: Math.max(.2, 1 + v), stat: 'n' };
    case 'pct': return { gain: 1 + v / 100, stat: 'n' };
    case 'gun': return { gain: v / 100, stat: 'gun' };       // levels gained, not a multiple
    default: return { gain: v, stat: 'n' };
  }
}

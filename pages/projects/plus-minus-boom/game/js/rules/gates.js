import { MAX_GUN, GUN_WORTH, clampGun } from './guns.js';
// Everything about gate maths. Add an operation here and the rules, labels and hindsight all pick it up.
// A shootable gate gains `inc` times the army's rank per bullet, and its tag shows the product; a gate without `inc` is locked.
// 12,345 stays whole; 123K, 4.5M, 7.8B after that.
const NAMES = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qd', 'Qn', 'Sd', 'St', 'Od', 'Nd'];
export function short(v) {
  const a = Math.abs(v); if (a < 1e5) return Math.round(v).toLocaleString('en-US');
  const i = Math.min(NAMES.length - 1, Math.floor(Math.log10(a) * (1 + 1e-12) / 3) - 1), x = v / 1e3 ** (i + 1); return (Math.abs(x) < 10 ? x.toFixed(1).replace('.0', '') : Math.floor(x * (1 + 1e-9)).toLocaleString('en-US')) + NAMES[i];
}
const brief = v => v >= 1e12 ? short(v) : v < 1e4 ? String(v) : short(v).length < String(v).length ? (v < 1e5 ? +(v / 1e3).toFixed(1) + 'K' : short(v)) : String(v);
const dec = v => String(+Math.abs(v).toFixed(2)), sign = v => v < 0 ? '−' : '+';
const OPS = {
  add: { to: (n, v) => n + v, text: v => sign(v) + brief(Math.floor(Math.abs(v))) },
  pct: { to: (n, v) => n * (1 + v / 100), text: v => sign(v) + Math.floor(Math.abs(v)) + '%', unit: '%' },
  mul: { to: (n, v) => n * v, text: v => '×' + dec(v) },
  div: { to: (n, v) => n / v, text: v => '÷' + dec(v) },
  root: { to: (n, v) => v * Math.sqrt(n), text: v => brief(Math.floor(v)) + '√n' },
  square: { to: (n, v) => n * n / v, text: v => 'n²÷' + brief(v) },
};
const gate = (stat, op) => (v, inc = 0, text) => ({ stat, op, v, inc, text });
export const add = gate('squad', 'add'), pct = gate('squad', 'pct'), mul = gate('squad', 'mul'), div = gate('squad', 'div'),
  root = gate('squad', 'root'), square = gate('squad', 'square'),
  gun = gate('gun', 'add');

export const MAX_SQUAD = 1e60;
const whole = v => v < 0 ? Math.ceil(v) : Math.floor(v);   // count what the gate shows, not hidden decimals
// The two abilities. A stats object is { squad, gun }; a gun gate's number is a percentage of one gun level.
const LIMITS = { squad: v => Math.max(0, Math.min(MAX_SQUAD, Math.floor(v + 1e-6))), gun: clampGun };
const UNIT = { squad: '', gun: '%' };
// What the gate's ability becomes if you walk through, after `extraHits` more bullets.
export function result(g, stats, extraHits = 0) {
  let v = g.v + g.inc * extraHits; if (g.op === 'add' || g.op === 'pct' || g.op === 'root') v = whole(v);
  if (g.stat === 'gun') v /= 100;
  return LIMITS[g.stat](OPS[g.op].to(stats[g.stat], v));
}
export const helps = (g, stats) => g.stat === 'gun' ? whole(g.v) > 0 : result(g, stats) > stats[g.stat];
// How much a gate is worth, comparable across abilities.
export const gain = (g, stats, extraHits = 0) => { const to = result(g, stats, extraHits); return g.stat === 'gun' ? GUN_WORTH ** (to - stats.gun) : to / Math.max(.01, stats.squad); };
export const label = g => g.text || OPS[g.op].text(g.v) + (g.op === 'add' ? UNIT[g.stat] : '');
export const perHit = (g, rank = 1) => g.inc ? `+${g.inc * rank < 1e4 ? +(g.inc * rank).toFixed(4) : brief(Math.round(g.inc * rank))}${OPS[g.op].unit || (g.op === 'add' ? UNIT[g.stat] : '')} per hit` : 'Fixed';
export const say = (stat, v) => stat === 'gun' ? 'gun ' + (Math.floor(v * 10 + 1e-6) / 10) : short(v);
// Run a whole lane of gates in order. `hits` is bullets landed on each. Returns new stats.
export function chain(gates, stats, hits = []) {
  const s = { ...stats }; gates.forEach((g, i) => { if (g) s[g.stat] = result(g, s, hits[i] || 0); }); return s;
}

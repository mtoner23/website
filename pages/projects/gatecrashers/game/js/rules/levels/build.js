// Turns a layout (hand-made or generated) into a playable level. It predicts how big a good squad will be at every point by
// walking the layout, then sizes gates, pick-ups, hordes and the boss to that pace. No playtesting needed, so it works on any layout.
import { resolve, camped, campHits, nice } from '../specs.js';
import { VOLLEYS, RANGE, FIRE } from '../constants.js';
import { TYPES, TIER, SMALL } from '../foes.js';
import { gunPace, clampGun, GUN_WORTH } from '../guns.js';

// Every event in order, with those inside a fork placed on their road.
export const flatten = layout => layout.events.flatMap(e => {
  if (!e.fork) return [{ ...e }];
  const on = { ...e.fork, live: null };
  return [{ at: e.at, fork: on }, ...e.fork.roads.flatMap((r, i) => r.events.map(c => ({ ...c, at: e.at + c.at, on, road: i })))];
}).sort((a, b) => a.at - b.at);

// State is { n: squad, gun: level }. A row gives the average of its two best gates: a good player, not a perfect one.
const worth = g => g.stat === 'gun' ? GUN_WORTH ** g.gain : g.gain;
function takeRow(s, list) {
  const best = list.filter(Boolean).map(camped).sort((a, b) => worth(b) - worth(a)).slice(0, 2); if (!best.length) return;
  for (const g of best) if (g.stat === 'gun') s.gun = clampGun(s.gun + g.gain / best.length); else s.n *= g.gain ** (1 / best.length);
}
const mix = (s, all) => { s.n = Math.exp(all.reduce((a, o) => a + Math.log(o.n), 0) / all.length); s.gun = all.reduce((a, o) => a + o.gun, 0) / all.length; };
function walk(s, events, base, mark) {
  for (const e of [...events].sort((a, b) => a.at - b.at)) {
    mark(base + e.at, s);
    if (e.pieces) { const p = s.n; for (const q of e.pieces) if (q.share) s.n += q.share * p * (q.kind === 'crate' ? .75 : .8); }
    if (e.gates) takeRow(s, e.gates);
    if (e.horde) s.n *= 1 - e.bite * .12;
    if (e.split) mix(s, [e.split.left, e.split.right].map(lane => { const o = { ...s }; for (const g of lane) takeRow(o, [g]); return o; }));
    if (e.fork) mix(s, e.fork.roads.map(r => { const o = { ...s }; walk(o, r.events, base + e.at, mark); return o; }));
  }
}
export function pace(layout) {
  const seen = [], s = { n: layout.start, gun: layout.gun || 1 };
  walk(s, layout.events, 0, (at, o) => seen.push([at, o.n, o.gun])); seen.push([layout.length, s.n, s.gun]);
  seen.sort((a, b) => a[0] - b[0]);
  // The average of everything within a few metres, so parallel roads share one pace.
  return at => {
    let near = seen.filter(p => Math.abs(p[0] - at) < 6); if (!near.length) near = [seen.filter(p => p[0] <= at).at(-1) || seen[0]];
    const mean = f => near.reduce((t, p) => t + f(p), 0) / near.length, gun = mean(p => p[2]); return { n: Math.exp(mean(p => Math.log(p[1]))), gun, ...gunPace(gun) };
  };
}
// Enemies keep pace with squad size, but only partly with fire rate and range: upgrading those early leaves you ahead for good.
const KEEP = .72, arms = p => FIRE * RANGE * (p.fire * p.range / (FIRE * RANGE)) ** KEEP;
const WORST = .6;                      // no single horde takes more than about this share of a squad on pace, so a run fades rather than ending out of nowhere
const whole = v => Math.max(1, v < 20 ? Math.round(v) : nice(v));
// `tune` nudges horde strength (and, half as much, the boss) up or down; 1 leaves the layout as written.
// Everyone picked up counts as at least one, so a small squad must meet only a few stragglers: keep as many as the share is worth.
function thin(pieces, n) {
  const all = pieces.filter(q => q.kind === 'recruit'); if (!all.length) return pieces;
  const total = all.reduce((a, q) => a + q.share, 0), keep = Math.max(1, Math.min(Math.ceil(all.length * .6), Math.round(total * n)));
  return [...pieces.filter(q => q.kind !== 'recruit'), ...Array.from({ length: keep }, (_, i) => ({ ...all[Math.floor((i + .5) * all.length / keep)], share: total / keep }))];
}
// Few enough enemies to tell apart, each worth several bullets. The horde's total strength doesn't depend on how many there are.
const crowd = (n, type) => TYPES[type].heavy || n < 9 ? n : Math.round(5 + n * .2);
export function build(layout, tune = 1) {
  const tier = layout.tier || 0, plain = TIER ** tier;            // armour adds this back, enemy by enemy
  const at = pace(layout), hard = layout.hard * tune, end = at(layout.length), power = end.n * FIRE * (end.fire / FIRE) ** KEEP;
  const events = flatten(layout).map(e => {
    const p = at(e.at), out = { ...e }, shots = campHits(p) / 95, crateScale = shots * Math.max(1, Math.ceil(Math.log10(p.n / 3)) * .7);
    if (e.gates) out.gates = e.gates.map(g => resolve(g, p));
    if (e.split) { const lane = list => { const s = { ...p }; return list.map(g => { const r = resolve(g, s); takeRow(s, [g]); return r; }); }; out.split = { ...e.split, left: lane(e.split.left), right: lane(e.split.right) }; }
    if (e.pieces) out.pieces = thin(e.pieces, p.n).map(q => q.kind === 'barrel' ? { ...q, hits: Math.max(3, Math.round(q.hits * shots)) } : !q.share ? q : q.kind === 'crate' ? { ...q, hits: Math.max(5, Math.round(q.hits * crateScale / 5) * 5), gives: whole(q.share * p.n) } : { ...q, worth: whole(q.share * p.n) });
    if (e.horde) {
      // Every enemy costs at least one soldier, so a small squad must meet a small horde.
      const most = Math.max(3, Math.round(p.n < SMALL ? p.n * .32 : p.n * e.bite * 2.4));
      const c = Math.min(crowd(e.horde.n, e.horde.type), most);
      out.horde = { ...e.horde, n: c, hp: whole(e.tough * hard * p.n * VOLLEYS * arms(p) / (layout.speed + TYPES[e.horde.type].pace) / c / plain), power: whole(Math.min(p.n < SMALL ? 1 : WORST, e.bite * Math.sqrt(hard) * (layout.bite || 1)) * p.n / c / Math.sqrt(plain)), tier };
    }
    return out;
  });
  const S = layout.boss.summon, k = crowd(S?.n || 12, 'grunt');
  return {
    ...layout, events, par: nice(end.n * .5), bossGates: layout.bossGates.map(r => r.map(g => resolve(g, end))),
    boss: { ...layout.boss, tier, hp: nice(layout.boss.tough * VOLLEYS * power * .6 * Math.sqrt(tune)), summon: S && { ...S, n: k, tier, hp: whole(power / k / plain), power: whole(.18 * end.n / k / Math.sqrt(plain)) } },
  };
}

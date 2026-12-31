// Pretend players. Each looks at the sim and says where it wants to stand.
import { Sim } from '../game/js/rules/sim.js';
import { MAX_SHOTS, VOLLEYS } from '../game/js/rules/constants.js';
import { gain, chain } from '../game/js/rules/gates.js';
import { GUN_WORTH } from '../game/js/rules/guns.js';
import { band } from '../game/js/rules/hazards.js';
import { bend } from '../game/js/rules/road.js';
import { wallHere, sawAt } from '../game/js/rules/pieces.js';
export const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, (s ^ s >>> 14) >>> 0) / 2 ** 32);
const fireHits = s => Math.min(s.n, MAX_SHOTS) * VOLLEYS * s.rate * s.rank;      // hits a second
const worth = (g, s, hits) => !g ? 1 : gain(g, s.stats, hits);
const mean = a => a.reduce((t, e) => t + e.x, 0) / a.length;
function dodge(s, x) {
  const r = s.r, live = [], soon = s.hazards.filter(h => h.t < .95 && !(h.follow && h.wait > 0) && !h.hunt);
  const first = Math.min(9, ...soon.map(h => h.t).filter(t => t > 0));
  for (const h of soon) if (h.t <= 0 || h.t - first < .3) live.push(band(h, true));
  for (const p of s.pieces) {
    if (p.passed || p.gone || !s.here(p) || p.d < 0) continue;
    if (p.kind === 'saw' && p.d < 9.6) { const at = sawAt(s, p, p.d / (s.speed + (p.pace || 0) || 1)); if (at.up) live.push([at.x - 1.2, at.x + 1.2]); }
    if (p.kind === 'crate' && p.d < 6) live.push([p.x - 1.4, p.x + 1.4]);
    if (p.kind === 'barrel' && p.d < 6) live.push([p.x - .6, p.x + .6]);
  }
  if (!live.length) return x;
  const bad = y => live.reduce((a, [l, u]) => a + Math.max(0, Math.min(y + r, u) - Math.max(y - r, l)), 0) + Math.abs(y - x) * .02;
  let best = x; for (let y = -s.reach; y <= s.reach; y += .2) if (bad(y) < bad(best) - .03) best = y; return best;
}
// `eff`: how much of the climb it plans for (0 = trusts the number showing now)
function pickGate(s, row, eff) {
  const hits = fireHits(s) * Math.max(0, Math.min(row.d, s.range) / (s.speed + row.pace)) * eff;
  const list = row.gates.map(g => [worth(g, s, hits), g]).sort((a, b) => b[0] - a[0]);
  const lost = row.gates.length === 1 && list[0][0] < 1;
  return lost ? -list[0][1].x || 2.4 : list[0][1].x;
}
function pickLane(s, lane, eff) {
  const per = fireHits(s), h = [per * 2.6 * eff, ...Array(4).fill(per * 1.4 * eff)], v = l => { const o = chain(l, s.stats, h); return o.squad * GUN_WORTH ** o.gun; };
  return v(lane.left) > v(lane.right) ? -2 : 2;
}
function plan(s, { eff = .8, see = 46, help = true, choose = pickGate }) {
  const f = s.fork;
  if (f && f.pick == null && f.d < 34) {
    f.want ??= s.prefer == null ? Math.floor(s.rand() * f.roads.length) : roadFor(f, s.prefer);
    if (f.turn) return (f.want - (f.roads.length - 1) / 2) * (f.roads.length === 2 ? 4 : 2.6);
    return f.d > -4 ? (f.want - (f.roads.length - 1) / 2) * (f.roads.length === 2 ? 4 : 2.4) + (f.d < 0 ? bend(f, f.want, 0) - bend(f, f.lean, 0) : 0) : bend(f, f.want, 0) - bend(f, f.lean, 0);
  }
  const row = s.rows.find(w => !w.used && w.d > 0 && w.gates.length && s.here(w)), foes = s.enemies.filter(e => s.here(e) && e.d > 0 && e.d < 15 && (!row || e.d < row.d)).sort((a, b) => a.d - b.d).slice(0, 8);
  if (row?.lane && row.d < see && !wallHere(s)) return foes.length && help && row.d > 14 ? mean(foes) : pickLane(s, row.lane.of, eff);
  if (foes.length && help && !(row && row.d < 6)) return mean(foes);
  const next = [];
  if (row && row.d < see) next.push([row.d, () => choose(s, row, eff)]);
  for (const p of s.pieces) {
    if (p.gone || p.passed || p.d < 0 || !s.here(p)) continue;
    if (p.kind === 'recruit' && p.d < 9) next.push([p.d, () => p.x]);
    if (p.kind === 'crate' && p.d < s.range && p.d > 5 && p.hits < fireHits(s) * p.d / s.speed) next.push([p.d - 14, () => p.x]);
    if (p.kind === 'barrel' && p.d < 34 && p.d > 5 && s.enemies.some(e => Math.hypot(e.x - p.x, e.d - p.d) < 3)) next.push([p.d - 8, () => p.x]);
  }
  next.sort((a, b) => a[0] - b[0]);
  return next.length ? next[0][1]() : s.boss?.here ? s.boss.x : s.enemies[0] && s.here(s.enemies[0]) ? s.enemies[0].x * .7 : 0;
}
// 'safe' takes the calmest road, 'risky' the most dangerous.
const danger = f => f.roads.map(r => r.events.reduce((a, e) => a + (e.horde ? 1 : 0) + (e.rockets ? 1.5 : 0) + (e.pieces?.some(p => p.kind === 'saw') ? 1 : 0), 0));
const roadFor = (f, prefer) => { const d = danger(f); return d.indexOf(prefer === 'safe' ? Math.min(...d) : Math.max(...d)); };
// The second-best gate, every single time.
function second(s, row, eff) {
  const hits = fireHits(s) * Math.max(0, Math.min(row.d, s.range) / (s.speed + row.pace)) * eff;
  return row.gates.map(g => [worth(g, s, hits), g]).sort((a, b) => b[0] - a[0])[Math.min(1, row.gates.length - 1)][1].x;
}
// Add human failings: reaction time in seconds, wobble in metres, chance of misjudging a row.
function human(late, wobble, slip) {
  return s => {
    const row = s.rows.find(w => !w.used && w.d > 0 && w.gates.length && s.here(w)), key = row?.lane?.of || row;
    if (key && key.slip === undefined) key.slip = s.rand() < slip;
    let x = plan(s, {}); if (key?.slip && !s.hazards.length && row.d < 46 && !s.enemies.some(e => s.here(e) && e.d > 0 && e.d < 15) && !(s.fork && s.fork.pick == null)) x = -x;
    (s.q ??= []).push([s.time + late, dodge(s, x)]); s.wob ??= 0; s.dt = s.time - (s.was ?? s.time); s.was = s.time; if (s.rand() < 1.8 * s.dt) s.wob = (s.rand() - .5) * 2 * wobble;      // dodging is late too, like everything else
    while (s.q.length && s.q[0][0] <= s.time) s.now = s.q.shift()[1];
    return (s.now || 0) + s.wob;
  };
}
// Spend Boom when it counts: a horde about to hit, or a boss in the open. And choose perks at random.
export function helpers(s) {
  if (s.offer) s.take1(s.offer[Math.floor(s.rand() * s.offer.length)]);
  if (s.boom >= 1 && (s.enemies.filter(e => e.d < 9 && s.here(e)).length > 5 || (s.boss?.here && s.boss.t > 3))) s.blast();
}
export const players = {
  smart: s => dodge(s, plan(s, {})),
  skilled: human(.2, .4, .06),
  person: human(.3, .8, .15),
  second: s => dodge(s, plan(s, { choose: second })),                          // always the second-best gate
  late: s => dodge(s, plan(s, { see: 16 })),                                    // right choice, made late
  safe: s => { s.prefer = 'safe'; return dodge(s, plan(s, {})); },
  risky: s => { s.prefer = 'risky'; return dodge(s, plan(s, {})); },
  random(s) { const row = s.rows.find(w => !w.used && w.d > 0 && w.gates.length && s.here(w)); if (row) row.pk ??= (row.gates[Math.floor(s.rand() * row.gates.length)] || {}).x; return dodge(s, row && row.d < 30 ? row.pk : plan(s, {})); },
};
// Play a whole level. Steps of 1/20 s give the same win rates as 1/60 at four times the speed. `watch` sees every step.
export function play(level, name, seed, watch) {
  const s = new Sim(level, rng(seed)), go = players[name];
  while (!s.over && s.time < 220) { helpers(s); s.steer(go(s)); s.step(1 / 20); watch?.(s); s.fx.length = 0; }
  return s;
}

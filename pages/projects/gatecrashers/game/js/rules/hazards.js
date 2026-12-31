// Things that hurt after a warning. The squad stands on one line across the road, so every attack comes down to where and when.
//   strip:  a band from a to b, hit at t.            circle: a spot at x, radius r, hit at t.
//   pool:   a circle that stays dangerous for `stay` seconds after it lands.
//   beam:   a band `w` wide that sweeps from `from` to `to` over `stay` seconds; past `to` is always safe.
// `style` says what it looks like (see view/strikes.js). Rockets during a run are circles painted on the road.
import { ARENA } from './road.js';
const S = -ARENA, E = ARENA, LANES = [-5.25, -1.75, 1.75, 5.25];
const strip = (style, a, b, t) => ({ kind: 'strip', style, a, b, t }), circle = (style, x, t, r = 1.75) => ({ kind: 'circle', style, x, r, t });
const pool = (style, x, t, stay, r = 1.6) => ({ kind: 'pool', style, x, r, t, stay }), beam = (style, from, to, t, stay, w = 2.2) => ({ kind: 'beam', style, from, to, w, t, stay });
const inside = (x, m = 1.6) => Math.max(S + m, Math.min(E - m, x));
const follow = (style, i, gap, first = 1, r = 1.8) => ({ ...circle(style, 0, first + i * gap, r), follow: true, wait: i * gap });      // locks on when its turn comes: keep moving
const nearest = x => [...LANES].sort((a, b) => Math.abs(a - x) - Math.abs(b - x));

// `s` is the side the player is on, `x` where they stand, `b` where the boss stands, `rand` a random number source.
const ATTACKS = {
  // Ogre: axes. They fly at you, and they come back.
  axe: ({ x, s }) => [circle('axe', x, 1.15, 1.7), circle('axe', inside(x - s * 3.6), 1.95, 1.7)],
  axes: ({ rand }) => { const wide = rand() < .5, a = [-5.2, 5.2], m = [-1.75, 1.75]; return [...(wide ? a : m).map(l => circle('axe', l, 1.25)), ...(wide ? m : a).map(l => circle('axe', l, 2.15))]; },
  cleave: ({ x }) => [strip('cleave', x - 2, x + 2, 1.05)],
  belly: ({ s }) => [strip('stomp', s > 0 ? 0 : S, s > 0 ? E : 0, 1.35)],
  // Crab: pincers close in from the sides, bubbles drift down one by one.
  pincers: ({ rand }) => { const c = (rand() - .5) * 8; return [strip('claw', S, c - 2.15, 1.55), strip('claw', c + 2.15, E, 1.55)]; },
  snap: ({ x, s }) => [strip('claw', x - 1.7, x + 1.7, 1), strip('claw', inside(x - s * 3.8) - 1.7, inside(x - s * 3.8) + 1.7, 1.65)],
  bubbles: ({ x, rand }) => Array.from({ length: 6 }, (_, i) => circle('bubble', i % 2 ? inside(x + (rand() - .5) * 5) : (rand() * 2 - 1) * 5.4, 1.4 + i * .55, 1.3)),
  // Tank: shells, mines that stay, and a gun that takes aim twice.
  shells: ({ x, rand }) => { const [first, ...rest] = nearest(x), order = rest.map(l => [rand(), l]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return [first, ...order].map((l, i) => circle('shell', l, 1.2 + i * .58, 1.7)); },
  mines: ({ rand }) => { const free = Math.floor(rand() * 4); return LANES.filter((_, i) => i !== free).map((l, i) => pool('mine', l, 1.45 + i * .2, 2.2, 1.2)); },
  cannon: ({ x, s }) => [strip('laser', x - 1.3, x + 1.3, .95), strip('laser', inside(x - s * 2.6) - 1.3, inside(x - s * 2.6) + 1.3, 1.6), strip('laser', x - 1.3, x + 1.3, 2.25)],
  // Kraken: tentacles slap every other lane, ink stays on the floor.
  tentacles: ({ rand }) => { const o = +(rand() < .5); return LANES.map((l, i) => strip('tentacle', l - 1.7, l + 1.7, i % 2 === o ? 1.25 : 2.15)); },
  ink: ({ x, s }) => [pool('ink', x, 1.2, 3, 1.45), pool('ink', inside(x - s * 4.6), 1.75, 2.6, 1.45)],
  wave: ({ s }) => [0, 1, 2, 3].map(i => { const a = S + i * 3.5; return s > 0 ? strip('tentacle', -a - 3.5, -a, 1.1 + i * .45) : strip('tentacle', a, a + 3.5, 1.15 + i * .62); }).slice(0, 3),
  // Golem: boulders roll, swords drop from the sky and stay stuck in the road.
  boulder: ({ x, b }) => [circle('boulder', x, 1.4, 2.2), circle('boulder', inside(b > x ? x - 4.4 : x + 4.4, 2), 2.2, 2.2)],
  swords: ({ x, rand }) => { const lanes = nearest(x); return [lanes[0], lanes[1 + Math.floor(rand() * 2)], lanes[3]].map((l, i) => pool('sword', l, 1.2 + i * .6, 1.9 - i * .3, 1)); },
  rockfall: ({ rand }) => { const free = Math.floor(rand() * 4); return LANES.filter((_, i) => i !== free).map(l => circle('rock', l, 1.45, 1.8)); },
  quake: ({ s }) => [strip('stomp', s > 0 ? 0 : S, s > 0 ? E : 0, 1.3), strip('stomp', s > 0 ? S : 0, s > 0 ? 0 : E, 2.3)],
  // Wraith: lightning. Single bolts hunt you, a storm fills the sky, a scythe sweeps the floor.
  lightning: () => [0, 1, 2, 3, 4].map(i => follow('bolt', i, .62, .9, 1.35)),
  storm: ({ rand }) => { const o = +(rand() < .5); return [-5.8, -2.9, 0, 2.9, 5.8].map((l, i) => circle('bolt', l, i % 2 === o ? 1.25 : 2.3, 1)); },
  scythe: ({ s }) => [beam('scythe', s * E, -s * 2.4, 1.1, .85, 2)],
  // Bull: runs you down, stamps, and hooks both sides at once.
  charge: ({ x }) => [strip('charge', x - 2.3, x + 2.3, 1.25)],
  recharge: ({ x, s }) => [strip('charge', x - 2.3, x + 2.3, 1.15), strip('charge', inside(x - s * 4.8, 2.3) - 2.3, inside(x - s * 4.8, 2.3) + 2.3, 2.35)],
  stamp: ({ rand }) => { const c = (rand() - .5) * 7; return [strip('stomp', c - 2.6, c + 2.6, 1.2), strip('stomp', S, c - 2.8, 2.15), strip('stomp', c + 2.8, E, 2.15)].filter(h => h.b - h.a > .6); },
  // Beetle: breathes fire across the arena and raises rows of spikes.
  fire: ({ s }) => [beam('fire', s * E, -s * 1.6, 1.15, 1.5, 2.6)],
  spikes: ({ x, s }) => [0, 1, 2, 3].map(i => circle('spike', inside(x - s * i * 2.7, 1.2), 1.15 + i * .45, 1.15)),
  thorns: ({ rand }) => { const c = (rand() - .5) * 8; return [strip('spike', S, c - 2, 1.5), strip('spike', c + 2, E, 1.5)]; },
};
// What each boss knows, and what it adds once it's angry.
export const MOVES = {
  ogre: { calm: ['axe', 'belly', 'axes', 'cleave'], rage: ['axes', 'axe', 'cleave', 'belly', 'axe'] },
  crab: { calm: ['pincers', 'bubbles', 'snap'], rage: ['snap', 'pincers', 'bubbles', 'snap'] },
  tank: { calm: ['shells', 'mines', 'cannon'], rage: ['cannon', 'mines', 'shells', 'cannon'] },
  kraken: { calm: ['tentacles', 'ink', 'wave'], rage: ['ink', 'tentacles', 'wave', 'tentacles'] },
  golem: { calm: ['boulder', 'swords', 'quake'], rage: ['swords', 'rockfall', 'boulder', 'quake'] },
  wraith: { calm: ['lightning', 'scythe', 'storm'], rage: ['storm', 'lightning', 'scythe', 'lightning'] },
  bull: { calm: ['charge', 'stamp', 'charge'], rage: ['recharge', 'stamp', 'recharge'] },
  beetle: { calm: ['spikes', 'fire', 'thorns'], rage: ['fire', 'spikes', 'thorns', 'spikes'] },
};
export const attack = (kind, o) => ATTACKS[kind](o);
export const ATTACK_NAMES = Object.keys(ATTACKS);
// Rockets during a run: [x, seconds after the first]. 'hunt' trails you in plain sight and locks on LOCK seconds before it lands.
const LOCK = .5;
export const salvo = (list, x) => list.map(([at, wait = 0]) => at === 'hunt' ? { ...circle('shell', x, 2.1 + wait, 1.9), hunt: true } : circle('shell', at, 2.1 + wait, 1.9));

// Where a beam is now, before (at its start) and during its sweep.
export const beamAt = h => h.from + (h.to - h.from) * Math.max(0, Math.min(1, -h.t / h.stay));
// The band a hazard covers: right now, or everywhere it will reach.
export const band = (h, all) => h.kind === 'strip' ? [h.a, h.b] : h.kind !== 'beam' ? [h.x - h.r, h.x + h.r] : all ? [Math.min(h.from, h.to) - h.w / 2, Math.max(h.from, h.to) + h.w / 2] : [beamAt(h) - h.w / 2, beamAt(h) + h.w / 2];
const reachOf = (sim, h) => {
  if (h.kind === 'circle') return Math.min(1, (sim.r + h.r - Math.abs(sim.x - h.x)) / (2 * Math.min(sim.r, h.r)));
  const [a, b] = band(h); return (Math.min(sim.x + sim.r, b) - Math.max(sim.x - sim.r, a)) / (2 * Math.min(sim.r, (b - a) / 2));
};
const COST = { strip: .4, circle: .28, pool: .22, beam: .3 }, AGAIN = .6;      // share of the squad a full hit takes; seconds before a lasting hazard bites again
export function stepHazards(sim, dt) {
  const due = [];
  for (const h of sim.hazards) {
    const was = h.t; h.t -= dt;
    if (h.hunt) { h.x += Math.max(-9 * dt, Math.min(9 * dt, sim.x - h.x)); if (h.t < LOCK) { h.hunt = false; sim.emit('lock', { x: h.x, d: sim.speed * h.t }); } }
    if (h.follow) { h.wait -= dt; if (h.wait <= 0) { h.x = sim.x; h.follow = false; h.warn = h.t; } }
    if (h.t <= 0 && was > 0) due.push(h);
    if (h.t <= 0 && h.stay && !(h.bite > 0) && was <= 0 && reachOf(sim, h) > .2) { h.bite = AGAIN; sim.bossHits++; sim.hurt(Math.ceil(sim.n * COST[h.kind] * Math.min(1, reachOf(sim, h))) + 1, h.by === 'boss' ? 'boss' : 'rocket'); }
    if (h.bite > 0) h.bite -= dt;
  }
  const clean = due.every(h => reachOf(sim, h) <= .15);
  for (const h of due) {
    const f = Math.min(1, reachOf(sim, h));
    sim.emit('slam', { ...h, dodged: clean });
    if (f > .15) { h.bite = AGAIN; if (h.by === 'boss') sim.bossHits++; sim.hurt(Math.ceil(sim.n * COST[h.kind] * f) + 1, h.by === 'boss' ? 'boss' : 'rocket'); }
  }
  if (due.length && clean) sim.charge(.045);
  sim.hazards = sim.hazards.filter(h => h.t > -(h.stay || 0));
}

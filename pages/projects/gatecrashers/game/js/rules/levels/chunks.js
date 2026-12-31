// Building blocks for generated levels. Each takes (r: random source, t: difficulty 0-1, ops: gate kinds allowed)
// and returns { len, events } with `at` measured from the block's start. Add a block here and the generator can use it.
import * as spec from '../specs.js';
import { GUN_WORTH } from '../guns.js';
import { TYPES } from '../foes.js';
import { gates, toll, sliding, split, horde, recruits, crates, barrels, saws, hunters, bouncers, shutters, barrage, L, R, wide, run, brute, shield, bat, bomber, blob } from './dsl.js';
// Gates stop bullets, so enemies must stand at least this far behind one: far enough to see and shoot once you're through.
export const clearOf = e => 28 + TYPES[e.horde.type || 'grunt'].pace;
// How far to push a block back so that none of its hordes hide behind a gate at `last`.
export const pushBack = (events, at, last) => Math.max(0, ...events.map(e => e.horde ? last + clearOf(e) - at - e.at : 0));
export const lastGate = (events, last) => Math.max(last, ...events.map(e => e.gates ? e.at : e.split ? e.at + e.split.len : -99));
const REACH = .85, five = v => Math.round(v / 5) * 5, two = v => +v.toFixed(2);
const to = (from, goal) => from + (goal - from) / REACH;

// A gate worth about `g` times your squad when camped. Each kind gets there its own way.
const GATES = {
  add: (r, g) => { const from = r.between(-.45, .35); return spec.add(two(from), two(to(from, g - 1))); },
  addFlat: (r, g) => spec.add(two(g - 1)),
  times: (r, g) => { const from = r.between(.5, .85); return spec.times(two(from), two(to(from, g))); },
  timesFlat: (r, g) => spec.times(g < 1.38 ? 1.25 : g < 1.62 ? 1.5 : 1.75),
  pct: (r, g) => { const from = five(r.between(-40, 25)); return spec.pct(from, five(to(from, (g - 1) * 100))); },
  pctFlat: (r, g) => spec.pct(Math.max(5, five((g - 1) * 100))),
  gun: (r, g) => { const from = five(r.between(-50, 25)); return spec.gun(from, five(to(from, 100 * Math.log(g) / Math.log(GUN_WORTH)))); },
  gunFlat: (r, g) => spec.gun(Math.max(10, five(85 * Math.log(g) / Math.log(GUN_WORTH)))),
  root: (r, g) => r.chance(.5) ? spec.root(two(g)) : spec.root(two(g * .8), two(to(g * .8, g))),
  square: (r, g) => spec.square(two(g)),
};
export const OPS = { basic: ['add', 'timesFlat', 'gun', 'addFlat', 'gunFlat', 'times'], percent: ['pct', 'pctFlat'], roots: ['root'], squares: ['square'] };
// k different kinds of gate, all worth roughly the same.
// `ops.rich` below 1 makes every gate more modest (endless mode has far more of them).
// A shootable gate must climb by a good amount when shot, so one that starts too high starts lower instead.
const CLIMB = { add: .25, times: .25, pct: 25, gun: 40, root: .2 };
const climbing = s => { if (s.to != null && s.to - s.from < CLIMB[s.kind]) s.from = +(s.to - CLIMB[s.kind]).toFixed(2); return s; };
const twin = k => k.replace('Flat', '');
const pickOps = (r, k, ops) => { const list = r.shuffle(ops); return list.filter((o, i) => !(twin(o) === 'gun' && list.slice(0, i).some(q => twin(q) === 'gun'))).slice(0, k); };      // one gun gate a row at most
// `ops.spread` is how unequal the gates in a row may be: wider means picking well matters more.
export const row = (r, k, g, ops) => pickOps(r, k, ops).map(kind => climbing(GATES[kind](r, (1 + (g - 1) * (ops.rich || 1)) * r.between(...(ops.spread || [.9, 1.1])))));

// A row where every gate hurts: one that can be shot back to about break-even or a little better, and one or two fixed losses.
// The one to shoot is always a multiplier, so its number plainly climbs.
// Square-root losses bite hardest when you're well ahead, so nobody runs away with it.
const RESCUES = [(r, g) => spec.times(.35, two(to(.35, g))), (r, g) => spec.times(.5, two(to(.5, g + .05)))];
const LOSSES = { cut: r => spec.pct(five(r.between(-40, -20))), three: () => spec.times(.75), gun: r => spec.gun(five(r.between(-110, -60))), half: () => spec.times(.5) };
export const tollRow = (r, k, ops) => {
  const bad = r.shuffle(['cut', 'three', 'gun', ...(ops.harsh ? ['half'] : [])]).slice(0, k - 1).map(n => LOSSES[n](r));
  if (ops.includes('root') && r.chance(.6)) bad[0] = spec.root(two(r.between(.6, .8)));
  return r.shuffle([r.pick(RESCUES)(r, r.between(1.05, 1.25)), ...bad]);
};
const trail = r => r.pick(['snake', 'cross', 'back', 'snake']);
export const REWARDS = {
  pair: (r, t, ops) => ({ len: 34, events: [gates(30, ...row(r, 2, 1.55, ops))] }),
  trio: (r, t, ops) => ({ len: 36, events: [gates(32, ...row(r, 3, 1.6, ops))] }),
  double: (r, t, ops) => ({ len: 60, events: [gates(30, ...row(r, 2, 1.4, ops)), gates(56, ...row(r, 2, 1.4, ops))] }),
  // Gates in quick succession: no time to settle in before the next choice.
  burst: (r, t, ops) => { const n = r.int(2, 4), gap = r.int(15, 21); return { len: 32 + (n - 1) * gap, events: Array.from({ length: n }, (_, i) => gates(30 + i * gap, ...row(r, r.chance(.35) ? 3 : 2, 1.3, ops))) }; },
  // One gate on one half of the road. Take it, or don't.
  single: (r, t, ops) => { const [g] = row(r, 1, 1.5, ops); return { len: 34, events: [gates(30, ...(r.chance(.5) ? [g, null] : [null, g]))] }; },
  slider: (r, t, ops) => ({ len: 36, events: [sliding(32, .9, ...row(r, 2, 1.6, ops))] }),
  lanes: (r, t, ops) => { const n = r.int(2, 3), lane = () => Array.from({ length: n }, () => row(r, 1, 1.25, ops)[0]); return { len: 30 + n * 20, events: [split(20, lane(), lane())] }; },
  crate: r => ({ len: 34, events: [crates(28, [r.sign() * 2, r.int(35, 50), .45], ...[])] }),
  crates: r => { const s = r.sign(); return { len: 34, events: [crates(28, [s * 2, 25, .22], [-s * 2, 50, .5])] }; },
  trail: r => ({ len: 34, events: [recruits(4, r.int(14, 18), .35, trail(r))] }),
};
export const THREATS = {
  // A gate with enemies waiting behind it.
  ambush: (r, t, ops) => ({ len: 76, events: [gates(30, ...row(r, 2, 1.5, ops)), horde(66, r.int(30, 50), .32, .4, r.pick([wide, { ...run, ...wide }]))] }),
  horde: (r, t) => ({ len: 34, events: [horde(12, r.int(40, 60), .35 + t * .1, .5)] }),
  stampede: r => ({ len: 40, events: [horde(14, r.int(80, 110), .36, .6, wide), barrels(14, [-2, r.int(1, 3)], [2, r.int(1, 5)], [0, 7])] }),
  sides: (r, t) => ({ len: 40, events: [horde(12, 20, .2, .3, L), horde(26, 20, .2, .3, { ...R, ...run })] }),
  runners: (r, t) => ({ len: 36, events: [horde(14, r.int(30, 50), .35 + t * .1, .45, { ...run, ...wide })] }),
  bats: (r, t) => ({ len: 38, events: [horde(16, r.int(22, 34), .3 + t * .08, .4, { ...bat, ...wide })] }),
  bombers: (r, t) => ({ len: 40, events: [horde(14, r.int(40, 60), .42, .45, wide), horde(15, r.int(5, 7), .09, .5, { ...bomber, ...wide })] }),
  blobs: (r, t) => ({ len: 40, events: [horde(16, r.int(8, 12), .3, .45, { ...blob, width: 6 })] }),
  phalanx: (r, t) => ({ len: 44, events: [horde(14, r.int(5, 6), .2, .25, { ...shield, ...wide }), horde(20, r.int(20, 34), .2, .3)] }),
  brutes: r => ({ len: 40, events: [horde(16, r.int(3, 4), .2, .3, { ...brute, width: 6 }), barrels(12, [r.sign() * 2.2])] }),
  rockets: (r, t) => ({ len: 62, events: [barrage(0, r.pick(['weave', 'stutter', 'hunt', 'pincer']), r.int(4, 6), .5 - t * .09), recruits(20, 12, .25, trail(r))] }),
  hunters: (r, t) => ({ len: 60, events: [hunters(26, 0, 15 - t, 29 - 2 * t, ...(t > .5 ? [41] : [])), recruits(20, 14, .3, trail(r))] }),
  bouncers: (r, t) => { const n = r.int(4, 5 + Math.round(t)); return { len: 58, events: [bouncers(34, ...Array.from({ length: n }, (_, i) => [i * r.between(8, 11), r.between(-2.6, 2.6), r.sign() * r.between(3.4, 5 + t)]))] }; },
  shutters: r => ({ len: 66, events: [shutters(24, [0, r.int(0, 3)], [17, r.int(0, 3)], [34, r.int(0, 3)]), recruits(28, 12, .3, 'snake')] }),
  // Pairs of blades crossing over each other.
  scissors: (r, t) => { const n = r.int(2, 3); return { len: 26 + n * 14, events: [saws(16, ...Array.from({ length: n }, (_, i) => [[0, i * 14, 2.7, 2.1 + t * .5, i * 1.3], [0, i * 14 + .7, 2.7, 2.1 + t * .5, i * 1.3 + 3.14]]).flat()), recruits(10, 6 + n * 5, .3, 'snake')] }; },
  saws: (r, t) => { const a = r.between(0, 1.4), n = r.int(2, 4); return { len: 24 + n * 12, events: [saws(12, ...Array.from({ length: n }, (_, i) => [i % 2 ? 2 : -2, i * 12, a, 1.8 + t * .7, i])), recruits(6, 6 + n * 5, .3, 'snake')] }; },
  slider: (r, t) => ({ len: 42, events: [saws(14, [0, 0, 2.6, 2 + t * .5, 0], [0, 11, 2.6, 2 + t * .5, 3])] }),
};
// Roads for a fork: what's on them, and what they might be called. The name hints at the danger and never spells out the prize.
export const ROADS = [
  { names: ['Side street', 'Shore road', 'Long way round', 'Footpath', 'Old road'], hint: 'Stragglers, small gates', calm: true, parts: r => ['trail', 'small', r.pick(['crate', 'trail'])] },
  { names: ['Depot', 'Warehouse', 'Loading dock'], hint: 'Crates, a gate', calm: true, parts: () => ['crates', 'small', 'crate'] },
  { names: ['Rocket alley', 'Target practice', 'Splash zone'], hint: 'Rockets, big gates', parts: () => ['barrage', 'big', 'barrage', 'big'] },
  { names: ['Saw mill', 'Lumber yard', 'The grinder'], hint: 'Saws, a packed crate', parts: r => [r.pick(['shutters', 'scissors']), 'big', r.pick(['hunters', 'bouncers']), 'prize'] },
  { names: ['Fast lane', 'Rush road', 'Sprint street'], hint: 'Runners, big gates', parts: () => ['runners', 'big', 'runners', 'big'] },
  { names: ["Giants' row", 'Heavy traffic', 'The bruisers'], hint: 'Brutes, big gates', parts: () => ['brutes', 'big', 'brutes', 'big'] },
  { names: ['The blockade', 'Front line', 'Crowded house'], hint: 'Hordes, a packed crate', parts: () => ['stampede', 'big', 'horde', 'prize'] },
  { names: ['Bat cave', 'The belfry', 'Night flight'], hint: 'Bats, big gates', parts: () => ['bats', 'big', 'bats', 'big'] },
  { names: ['Powder keg', 'Short fuse', 'Boom street'], hint: 'Bombers, a packed crate', parts: () => ['bombers', 'big', 'bombers', 'prize'] },
  { names: ['Shield wall', 'The barricade'], hint: 'Shields, big gates', parts: () => ['phalanx', 'big', 'phalanx', 'big'] },
  { names: ['The swamp', 'Slime alley'], hint: 'Blobs, big gates', parts: () => ['blobs', 'big', 'blobs', 'big'] },
  // Roads that cost you. The first pays it back if you shoot well; the second mostly doesn't.
  { names: ['Toll road', 'Customs', 'Tax office'], hint: 'Bad gates, a packed crate', toll: true, parts: () => ['toll', 'prize', 'toll', 'big'] },
  { names: ['Potholes', 'Bad shortcut', 'Rough patch'], hint: 'Bad gates, stragglers', toll: true, parts: () => ['toll', 'trail', 'toll', 'small'] },
];
// When each threat first shows up in endless mode, so there's something new to meet for a good while.
export const SINCE = { bats: 2, slider: 2, hunters: 2, bouncers: 2, shutters: 3, scissors: 2, bombers: 3, brutes: 3, phalanx: 4, blobs: 5 };
export const PARTS = {
  toll: (r, t, ops) => ({ len: 38, events: [toll(34, ...tollRow(r, r.chance(.5) ? 3 : 2, ops))] }),
  ...REWARDS, ...THREATS,
  small: (r, t, ops) => ({ len: 34, events: [gates(30, ...row(r, 2, 1.32, ops))] }),
  big: (r, t, ops) => ({ len: 36, events: [gates(32, ...row(r, 2, 1.75, ops))] }),
  prize: r => ({ len: 34, events: [crates(28, [0, 40, .7])] }),
  barrage: (r, t) => ({ len: 56, events: [barrage(-4, r.pick(['stutter', 'pincer', 'hunt', 'drumroll']), r.int(8, 10), .41 - t * .05), recruits(12, 14, .25, 'snake')] }),
};

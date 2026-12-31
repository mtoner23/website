// Invents levels: whole ones from a number (the same number always gives the same level), and single stages for endless mode.
import { seeded } from '../random.js';
import { add, pct, times, gun, root } from '../specs.js';
import { TIER } from '../foes.js';
import { fork, road, turnoff } from './dsl.js';
import { tighten } from './tighten.js';
import { TURN, ARC } from '../road.js';
import { REWARDS, THREATS, ROADS, PARTS, OPS, SINCE, pushBack, lastGate } from './chunks.js';

const FIRST = ['Crooked', 'Broken', 'Hungry', 'Leaning', 'Rusty', 'Twisted', 'Endless', 'Windy', 'Borrowed', 'Backwards', 'Sinking', 'Haunted', 'Electric', 'Wobbly', 'Forgotten', 'Spinning'];
const SECOND = ['mile', 'bridge', 'crossing', 'mainland', 'causeway', 'shortcut', 'toll road', 'overpass', 'detour', 'pier', 'span', 'junction', 'viaduct', 'boardwalk'];
const BOSSES = ['Big Sum', 'Carry the One', 'Long Division', 'The Quotient', 'Lowest Common', 'Prime Suspect', 'The Tally', 'Odd One Out', 'The Exponent', 'Greater Than', 'Round Down', 'Absolute Value'];
export const LOOKS = ['ogre', 'crab', 'tank', 'kraken', 'golem', 'wraith', 'bull', 'beetle'];
export const THEMES = ['noon', 'sunset', 'storm', 'snow', 'night', 'desert', 'mint', 'dusk'];

// Lay blocks end to end from `start`; returns the events and where they finish.
function lay(r, t, ops, names, start, last = -99) {
  let at = start; const events = [];
  for (const n of names) { const c = PARTS[n](r, t, ops); at += pushBack(c.events, at, last); const list = c.events.map(e => ({ ...e, at: at + e.at })); last = lastGate(list, last); events.push(...list); at += c.len; }
  return { events, end: at, last };
}
function makeFork(r, t, ops, at) {
  const known = ROADS.filter(k => !k.parts(r).some(n => (SINCE[n] || 0) > (ops.stage || 99))), calm = known.filter(k => k.calm), k = r.chance(ops.stage ? .4 : .6) ? 3 : 2, turn = r.chance(.65);
  const wild = r.shuffle(known.filter(k => !k.calm)), places = r.shuffle(THEMES.filter(p => p !== ops.place));
  const kinds = r.shuffle([r.chance(ops.stage ? .6 : 1) ? r.pick(calm) : wild[k], ...wild.slice(0, k - 1)]);
  // Shorter roads are filled up, so no choice leaves you driving down an empty one.
  const laid = kinds.map(kind => lay(r, t, ops, kind.parts(r), turn ? 22 : 20, turn ? ARC - 6 : -99)), longest = Math.max(...laid.map(l => l.end));
  laid.forEach((l, i) => { while (l.end < longest - 12) { const more = lay(r, t, ops, [kinds[i].toll ? 'trail' : r.pick(['trail', 'small', 'crate'])], l.end, l.last); l.events.push(...more.events); l.end = more.end; l.last = more.last; } });
  const roads = kinds.map((kind, i) => ({ ...road(r.pick(kind.names), kind.hint, ...laid[i].events), ...(turn && { place: places[i] }) }));
  const len = Math.max(turn ? TURN : 0, ...laid.map(x => x.end + (turn ? 6 : 16)));
  return { event: (turn ? turnoff : fork)(at, len, ...roads), len, last: at + Math.max(...laid.map(x => x.last)) };
}
// Lays blocks along the road. `block` is a function from chunks.js; nothing repeats until everything of its kind has had a turn.
function planner(r, t, ops) {
  const events = []; let at = ops.stage > 1 ? 8 : 24, last = '', gate = -99, forked = -999;
  const bag = kinds => { let b = []; return () => { if (!b.length) b = r.shuffle(Object.keys(kinds)); let i = b.findIndex(k => k !== last); if (i < 0) i = 0; return kinds[last = b.splice(i, 1)[0]]; }; };
  const only = (list, keys) => Object.fromEntries(Object.entries(list).filter(([k]) => keys(k))), known = k => (SINCE[k] || 0) <= (ops.stage || 99);
  const reward = bag(ops.twist === 'gold' ? only(REWARDS, k => ['crate', 'crates', 'trail', 'pair'].includes(k)) : REWARDS), threat = bag(only(THREATS, ops.twist === 'mill' ? k => ['hunters', 'bouncers', 'shutters', 'scissors', 'saws', 'slider'].includes(k) : known));
  const put = block => { const c = block(r, t, ops); at += pushBack(c.events, at, gate); const list = c.events.map(e => ({ ...e, at: at + e.at })); gate = lastGate(list, gate); events.push(...list); at += c.len; };
  return {
    events, put, end: () => Math.ceil(at) + 56,
    beats: list => { for (const b of list) put(b === 'T' ? threat() : b === 'B' ? PARTS.toll : reward()); },
    rest: metres => { at += metres; },
    fork() { while (at - forked < 54) put(reward()); at += 26; const made = makeFork(r, t, ops, at); events.push(made.event); gate = Math.max(gate, made.last); at += made.len + 4; forked = at - 4; },
  };
}
const bossGates = (r, ops) => r.shuffle([[add(-.15, .7), null], ops.includes('gun') ? [null, gun(-20, 100)] : [null, add(.1, .6)],
  [ops.includes('root') ? root(1.3) : ops.includes('pct') ? pct(-20, 55) : times(1.3), add(-.2, .7)], [times(.8, 1.5), r.chance(.5) && ops.includes('gun') ? gun(50) : pct(30)]]);

// `roll` gives a different level for the same number, for when the first one turned out unfair.
export const generate = (number, roll) => tighten(invent(number, roll));
function invent(number, roll = 0) {
  const r = seeded(number + roll * 7919), t = Math.min(1, (number - 6) / 24);
  const ops = [...OPS.basic, ...(r.chance(.75) ? OPS.percent : []), ...(r.chance(.45 + t * .3) ? OPS.roots : []), ...(r.chance(.25 + t * .4) ? OPS.squares : [])];
  const p = planner(r, t, ops);
  p.put(r.chance(.5) ? REWARDS.trail : REWARDS.pair); p.put(REWARDS[r.pick(['pair', 'trio'])]);
  const forks = r.chance(.45 + t * .3) ? 2 : 1;
  // Uneven rhythm: sometimes two threats in a row, sometimes two rewards.
  for (let f = 0; f < forks; f++) { p.beats(r.shuffle(['T', 'R', 'T', 'R', r.pick('TR')]).slice(0, forks === 2 ? 2 : 5)); p.fork(); }
  p.beats('TB'); p.put(REWARDS.trio); p.put(THREATS[r.pick(['horde', 'runners', 'brutes', 'bats', 'phalanx', 'blobs'])]); p.put(REWARDS.trail);
  return {
    name: `${r.pick(FIRST)} ${r.pick(SECOND)}`, theme: r.pick(THEMES), tier: Math.min(5, 1 + (number - 6) / 14), hard: 2.5 + t * .9, start: r.int(9, 18), speed: 11 + t * 1.5, length: p.end(), events: p.events,
    boss: { name: r.pick(BOSSES), look: LOOKS[(number + 1) % LOOKS.length], tough: 22 + t * 4, creep: .32 + t * .06, every: 2.8 - t * .5, summon: r.chance(.7) ? { n: r.int(10, 18), type: r.chance(.3 + t * .3) ? 'runner' : 'grunt' } : undefined },
    bossGates: bossGates(r, ops),
  };
}

const RICH = .12;                         // how much gates are worth in endless mode; 1 is as in the levels
// Now and then a stage plays by its own rule.
const TWISTS = [
  { id: 'rush', name: 'Rush', note: 'Faster road, double boss points' },
  { id: 'fog', name: 'Fog', note: "You won't see far" },
  { id: 'gold', name: 'Gold rush', note: 'Crates and green guys everywhere' },
  { id: 'mill', name: 'Saw country', note: 'Blades instead of hordes' },
  { id: 'glass', name: 'Glass road', note: 'Enemies hit twice as hard, and die twice as fast' },
];
const STAGES_PER_TIER = 5;
const EDGE = 1.27;                       // extra strength per stage, to answer the perk you just picked
// One stage of endless mode. Everything ramps with the stage number and never stops; only speeds and gaps that would become unplayable level off.
export const stageLayout = (...o) => tighten(stagePlan(...o));
function stagePlan(r, stage, full, { gun: level, look, place }) {
  const t = Math.min(1.6, (stage - 1) / 12), tier = (stage - 1) / STAGES_PER_TIER, up = TIER ** tier * EDGE ** (stage - 1);
  // New kinds of gate arrive as you go; upgrades drop out once the gun is nearly maxed.
  const ops = [...OPS.basic.filter(k => !(k.startsWith('gun') && level > 9)), ...(stage > 1 ? OPS.percent : []), ...(stage > 3 ? OPS.roots : []), ...(stage > 5 ? OPS.squares : [])];
  ops.rich = stage < 3 ? .42 : RICH; ops.stage = stage; ops.harsh = stage > 6; ops.place = place; ops.spread = [.78, 1.22];
  const twist = stage > 3 && !full && r.chance(.5) ? r.pick(TWISTS) : null;
  ops.twist = twist?.id; const p = planner(r, t, ops);
  if (stage === 1) { p.put(REWARDS.pair); for (const b of r.pick([[THREATS.horde, REWARDS.trio, THREATS.runners, REWARDS.trail], [REWARDS.trail, THREATS.horde, THREATS.runners, REWARDS.pair], [THREATS.horde, REWARDS.burst, THREATS.horde], [REWARDS.single, THREATS.runners, REWARDS.trio, THREATS.horde]])) { p.put(b); p.rest(r.int(0, 8)); } p.put(REWARDS.trio); }
  else {
    // No two stages share a plan: how many choices and fights, in what order, how far apart, and whether the road forks at all.
    const plan = [...Array(r.int(1, 4)).fill('T'), ...Array(r.int(1, 4)).fill('R'), ...Array(r.int(stage > 3 ? 1 : 0, 2)).fill('B')], forks = r.chance(.2) ? 0 : stage > 4 && r.chance(.25) ? 2 : 1;
    const list = r.shuffle(plan); for (let f = 0; f < forks; f++) list.splice(r.int(0, list.length), 0, 'F');
    for (const b of list) { if (b === 'F') p.fork(); else p.beats(b); if (r.chance(.35)) p.rest(r.int(4, 14)); }
    if (r.chance(.5)) p.put(REWARDS[r.pick(['trail', 'pair', 'burst', 'single'])]);
  }
  return {
    name: full ? 'Boss ahead' : `Stage ${stage}`, tier, twist, hard: 1.5 * up * Math.min(1.1, .92 + stage * .06) * (twist?.id === 'glass' ? .5 : 1), bite: twist?.id === 'glass' ? 2 : 1, speed: Math.min(14, 10.5 + stage * .2) * (twist?.id === 'rush' ? 1.25 : 1), length: p.end(), events: p.events,
    boss: {
      name: full ? r.pick(BOSSES) : `Mini ${r.pick(['Bulwark', 'Tally', 'Divider', 'Remainder', 'Root', 'Fraction', 'Decimal'])}`, look, size: full ? 1 + Math.min(.35, stage * .015) : .62,
      tough: (full ? 15 : stage < 3 ? 6.6 : 8) * up, creep: .22 + Math.min(.48, stage * .03), calm: !full,
      every: Math.max(1.5, (full ? 2.8 : 3) - stage * .06), summon: full || stage > 6 ? { n: Math.min(24, 8 + stage), type: r.chance(Math.min(.8, stage * .06)) ? 'runner' : 'grunt' } : undefined,
    },
    bossGates: bossGates(r, ops),
  };
}

// Named situations to jump straight to, instead of playing until one turns up. Open test/lab.html to click through them,
// or photograph them with test/shoot.py. A scene is { group, setup }, where setup() returns a run for the game to play and `at`,
// how many seconds in it gets interesting.
import { Sim } from '../game/js/rules/sim.js';
import { Endless } from '../game/js/rules/endless.js';
import { levelMode, endlessMode } from '../game/js/modes.js';
import { MOVES } from '../game/js/rules/hazards.js';
import { TYPES } from '../game/js/rules/foes.js';
import { THEMES } from '../game/js/rules/levels/generate.js';
import { gates, saws, hunters, bouncers, shutters } from '../game/js/rules/levels/dsl.js';
import { players, helpers } from './players.mjs';

const EMPTY = { name: 'Test', theme: 'noon', start: 200, gun: 3, speed: 11, length: 1e6, events: [], bossGates: [[null]], par: 1, boss: { name: 'Test', look: 'ogre', hp: 1, creep: 0, every: 9 } };
const run = (level, sim = s => s) => ({ ...levelMode(0), theme: level.theme || 'noon', intro: { over: '', name: '' }, meet: () => false, begin: () => sim(new Sim({ ...EMPTY, ...level })) });
export const SCENES = {};
const scene = (group, name, setup, at = 2) => { SCENES[`${group}-${name}`] = { group, name, setup, at }; };

for (const [look, m] of Object.entries(MOVES)) for (const mv of new Set([...m.calm, ...m.rage]))
  scene('boss', `${look}-${mv}`, () => run({ length: 24, start: 5000, boss: { name: look, look, hp: 1e15, creep: 0, calm: true, every: 2.4, attacks: [mv] } }), 3.4);
for (const theme of THEMES) scene('place', theme, () => run({ theme }), 1);
for (const type of Object.keys(TYPES)) for (const tier of [0, 2, 5]) scene('foes', `${type}-${tier}`, () => run({ events: [{ at: 34, horde: { n: 9, type, hp: 900, power: 2, width: 6, tier } }] }), 1.2);
for (const [n, gun] of [[5, 1], [60, 2], [900, 4], [4e4, 6], [3e6, 8], [5e9, 10]]) scene('squad', String(n), () => run({ start: n, gun }), 1.5);

// Forks are found among real endless stages (inventing a stage takes no time), then everything before them is cut.
function findFork(want) {
  for (let seed = 1; seed < 400; seed++) {
    const e = new Endless(seed); e.first(); const L = e.next({ n: 500, gun: 3 }), f = L.events.find(o => o.fork && want(o.fork)); if (!f) continue;
    const cut = f.at - 45, on = f.fork; on.live = null; return { ...L, endless: null, start: 500, length: 1e6, events: L.events.filter(o => o.at >= f.at || o.on === on).map(o => ({ ...o, at: o.at - cut })) };
  }
}
const lean = side => s => { s.prefer = null; s.want = side; return s; };
for (const [name, want, side] of [['turn-left', f => f.turn && f.roads.length === 2, 0], ['turn-right', f => f.turn && f.roads.length === 2, 1], ['turn-3-left', f => f.turn && f.roads.length === 3, 0], ['turn-3-middle', f => f.turn && f.roads.length === 3, 1], ['split-2', f => !f.turn && f.roads.length === 2, 0], ['split-3', f => !f.turn && f.roads.length === 3, 2]])
  scene('fork', name, () => run(findFork(want), lean(side)), 3);

// The picture on the site's projects page. Hordes never really stand this close behind a gate.
for (const theme of ['noon']) scene('thumbnail', theme, () => run({ theme, start: 48, gun: 2, events: [
  { at: 40, gates: [{ stat: 'squad', op: 'mul', v: 3, inc: 0 }, { stat: 'squad', op: 'add', v: -25, inc: 0 }] },
  { at: 49, horde: { n: 18, type: 'grunt', hp: 1e6, power: 2, width: 6.5, tier: .5 } }, { at: 60, horde: { n: 3, type: 'brute', hp: 1e6, power: 2, width: 6, tier: 1 } }] }, s => { s.dist = 0; return s; }), 2.5);

// Saw blades, Boom and stage twists.
const blades = (name, ...events) => scene('saw', name, () => run({ events }), 1.6);
blades('hunters', hunters(30, 0, 14, 28)); blades('bouncers', bouncers(34, [0, -2, 4], [9, 1, -4], [18, 2, 4.4])); blades('shutters', shutters(28, [0, 0], [17, 2], [34, 1])); blades('sliders', saws(30, [0, 0, 2.7, 2.1, 0], [0, .7, 2.7, 2.1, 3.14]));
scene('boom', 'ready', () => run({ events: [{ at: 30, horde: { n: 24, type: 'grunt', hp: 1e4, power: 3, width: 7 } }] }, s => { s.boom = 1; return s; }), 1.5);
scene('boss', 'grab', () => run({ length: 24, start: 5000, boss: { name: 'Grabber', look: 'golem', hp: 1e15, creep: 9, calm: true, every: 9 } }), 3.6);
for (const id of ['fog', 'mill', 'gold']) scene('twist', id, () => { for (let k = 1; ; k++) { const e = new Endless(k); e.stage = 4; const L = e.next({ n: 4000, gun: 3 }); if (L.twist?.id === id) return run({ ...L, endless: null }); } }, 3);
// Any stage of endless mode, with a squad of about the size you'd have by then.
for (const stage of [2, 5, 9, 14, 20]) scene('endless', `stage-${stage}`, () => { const base = endlessMode(), e = base.endless, n = Math.round(12 * 3.2 ** (stage - 1)), gun = Math.min(10, 1 + stage * .6); e.stage = stage - 1; e.expected = n; return { ...base, meet: () => false, begin: () => new Sim(e.next({ n, gun })) }; }, 4);
for (let i = 0; i < 6; i++) scene('level', String(i + 1), () => levelMode(i), 5);

// Start a scene in a loaded game and play it with a bot. Returns a function that plays `seconds` more.
export function play(game, name, { bot = 'smart', still = false } = {}) {
  const s = SCENES[name]; if (!s) throw new Error(`No scene called ${name}`);
  game.manual = still; game.play(s.setup()); const sim = game.sim;
  const step = draw => { if (sim.fork && sim.want != null) sim.fork.want = Math.min(sim.want, sim.fork.roads.length - 1); helpers(sim); sim.steer(players[bot](sim)); game.tick(1 / 60, draw); };
  return seconds => { const n = Math.round(seconds * 60); for (let i = 1; i <= n; i++) step(n - i < 12 ? !((n - i) % 3) : !(i % 20));      // drawing is the slow part, so mostly skip it
    for (const id of ['intro', 'shout']) document.getElementById(id).hidden = true; return { squad: sim.n, dist: Math.round(sim.dist), over: sim.over || null }; };
}

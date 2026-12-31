// Boom, perks, squads and the trickier saw blades.
import test from 'node:test'; import assert from 'node:assert/strict';
import { rng } from './players.mjs';
import { Sim } from '../game/js/rules/sim.js'; import { Endless } from '../game/js/rules/endless.js'; import { PERKS, offer } from '../game/js/rules/perks.js'; import { SQUADS, unlocked } from '../game/js/rules/squads.js';
import { sawAt } from '../game/js/rules/pieces.js'; import { seeded } from '../game/js/rules/random.js'; import { shutters, hunters } from '../game/js/rules/levels/dsl.js'; import { formation } from '../game/js/rules/army.js';
const rand = rng(3);
const sim = (events = [], n = 100) => new Sim({ start: n, speed: 10, length: 1e6, boss: { hp: 1, creep: 0, every: 9 }, bossGates: [], events }, rng(3));
const until = (s, t, x = 0) => { while (s.time < t) { s.steer(x); s.step(1 / 60); } return s; };
test('Boom clears a horde and the blades, once per charge', () => {
  const s = sim([{ at: 30, horde: { n: 9, type: 'grunt', hp: 1e9, power: 5, width: 6 } }, hunters(34, 0)]); until(s, .5); assert.equal(s.blast(), false); s.charge(5); assert.equal(s.boom, 1); assert.equal(s.blast(), true);
  until(s, 5); assert.equal(s.n, 100); assert.ok(s.boom < 1);
});
test('every row of pop-up blades always leaves two neighbours down', () => {
  const s = sim([shutters(20, [0, 1])]); until(s, .1); for (let t = 0; t < 12; t += .1) { const down = s.pieces.filter(p => !sawAt(s, p, t).up).map(p => p.slot); assert.equal(down.length, 2); assert.equal(down[1] - down[0], 1); }
});
test('a hunter hits you if you sit still, and misses if you step aside late', () => {
  assert.ok(until(sim([hunters(30, 0)]), 5).n < 100);
  const d = sim([hunters(30, 0)]); while (d.time < 6) { d.steer(d.pieces.some(p => p.set) ? 3 : 0); d.step(1 / 60); } assert.equal(d.n, 100);
});
test('perks stop at their limit, and an offer never repeats itself', () => {
  const r = seeded(9), held = {}; for (let i = 0; i < 80; i++) { const o = offer(r, held); assert.equal(new Set(o).size, o.length); if (!o.length) break; held[o[0]] = (held[o[0]] || 0) + 1; }
  for (const k in PERKS) assert.equal(held[k], PERKS[k].max); assert.deepEqual(offer(r, held), []);
});
test('second wind saves you once', () => { const s = sim(); s.take1('wind'); s.n = 0; s.step(1 / 60); assert.ok(!s.over && s.n > 5); s.n = 0; s.step(1 / 60); assert.equal(s.over, 'lose'); });
test('every squad can start a run, and only recruits are free', () => {
  assert.deepEqual(SQUADS.filter(q => unlocked(q, { stage: 0, bosses: 0, clean: 0, booms: 0 })).map(q => q.id), ['recruits']);
  for (const q of SQUADS) { const e = new Endless(5, q), s = e.equip(new Sim(e.first(), rng(1))); assert.equal(s.n, q.n); until(s, 3); assert.ok(Number.isFinite(s.n)); if (q.random) assert.equal(Object.values(s.perks).reduce((a, b) => a + b), 3); }
});
test('a sudden jump in numbers never draws millions', () => assert.ok(formation(5e37, 3).units.length < 200));

// Armour, hordes, bosses and rows where every gate hurts.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../game/js/rules/sim.js'; import { wearing } from '../game/js/rules/foes.js'; import { helps, result } from '../game/js/rules/gates.js';
import { tollRow, OPS } from '../game/js/rules/levels/chunks.js'; import { resolve } from '../game/js/rules/specs.js'; import { gunPace } from '../game/js/rules/guns.js'; import { seeded } from '../game/js/rules/random.js';
const level = o => ({ start: 100, speed: 10, length: 1e6, events: [], bossGates: [[]], ...o });
test('armour breaks off a piece at a time', () => { const e = { tier: 4, hp: 100, max: 100 }; assert.equal(wearing(e), 4); e.hp = 60; assert.equal(wearing(e), 3); e.hp = 10; assert.equal(wearing(e), 1); });
test('one horde takes at most half a healthy squad', () => {
  const s = new Sim(level({ events: [{ at: 20, horde: { n: 30, type: 'grunt', hp: 1e9, power: 5, width: 5 } }] })); s.dist = 0;
  while (s.time < 8) { s.steer(0); s.step(1 / 60); } assert.ok(s.n >= 50 && s.n < 100, String(s.n));
});
test('a shot blob splits and a shot bomber takes its neighbours', () => {
  const s = new Sim(level({})); s.addHorde({ n: 1, type: 'blob', hp: 10, power: 4, width: 1 }, 20); s.damage(s.enemies[0], 99); assert.equal(s.enemies.filter(e => e.type === 'bit').length, 2);
  s.enemies = []; s.addHorde({ n: 6, type: 'grunt', hp: 10, power: 1, width: 5 }, 20); s.addHorde({ n: 1, type: 'bomber', hp: 1, power: 1, width: 1 }, 20); s.damage(s.enemies.at(-1), 5); assert.ok(s.kills >= 6);
});
test('every gate in a toll row starts out bad, and exactly one can be rescued', () => {
  for (let k = 0; k < 200; k++) { const r = seeded(k), row = tollRow(r, 2 + k % 2, [...OPS.basic, 'root']).map(g => resolve(g, { n: 500, gun: 4, ...gunPace(4) })), s = { squad: 500, gun: 4 };
    assert.ok(row.every(g => !helps(g, s))); assert.equal(row.filter(g => g.inc).length, 1); assert.ok(helps({ ...row.find(g => g.inc) , v: row.find(g => g.inc).v + row.find(g => g.inc).inc * 1e3 }, s)); }
});
test('no gate anywhere gets smaller when you shoot it', async () => { const { levelAt } = await import('../game/js/rules/levels/index.js'); const { Endless } = await import('../game/js/rules/endless.js'), e = new Endless(3), stages = Array.from({ length: 40 }, () => e.next({ n: 5000, gun: 3 })); for (const L of [...Array.from({ length: 100 }, (_, i) => levelAt(i)), ...stages]) for (const e of L.events) for (const g of [...(e.gates || []), ...(e.split ? [...e.split.left, ...e.split.right] : [])]) assert.ok(!g || !(g.inc < 0)); });
test('a boss goes its own way instead of following you', () => {
  const s = new Sim(level({ length: 30, start: 1e6, boss: { name: 'x', look: 'crab', hp: 1e15, creep: 0, every: 3 } }), seeded(4).next || Math.random); s.dist = 0; let near = 0, n = 0;
  while (s.time < 40 && !s.over) { s.hazards = []; s.steer(3); s.step(1 / 60); if (s.boss?.here) { n++; near += Math.abs(s.boss.x - s.x) < 1; } } assert.ok(n > 500 && near / n < .5, near / n);
});

// node --test test/*.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../game/js/rules/sim.js'; import { add, mul } from '../game/js/rules/gates.js';
const boss = { name: 'x', hp: 1, creep: 0, every: 9 };
const run = (events, x, dist, n = 40) => { const s = new Sim({ start: n, speed: 10, length: 1e6, boss, bossGates: [], events }, () => .5); while (s.dist < dist && !s.over) { s.steer(x); s.step(1 / 60); } return s; };
const foes = o => ({ horde: { n: 6, type: 'grunt', hp: 5, power: 1, side: 0, width: 5, ...o } });
test('recruits join when touched, and only then', () => {
  const ev = [{ at: 30, pieces: [{ kind: 'recruit', x: 2, worth: 5 }] }];
  assert.equal(run(ev, 2, 40).n, 45); assert.equal(run(ev, -2.2, 40).n, 40);
});
test('a crate pays out if broken and costs if hit', () => {
  const ev = h => [{ at: 40, pieces: [{ kind: 'crate', x: 0, hits: h, gives: 30 }] }];
  assert.equal(run(ev(20), 0, 50).n, 70); assert.ok(run(ev(9999), 0, 50).n < 40);
});
test('a barrel clears the enemies around it', () => {
  const s = run([{ at: 30, ...foes({ hp: 1e6 }) }, { at: 30, pieces: [{ kind: 'barrel', x: 0, d: -1.5, hits: 1 }] }], 0, 8); assert.equal(s.enemies.length, 0);
});
test('no lane changes beside a wall', () => {
  const s = run([{ at: 10, split: { len: 40, left: [add(1)], right: [mul(2)] } }], 2, 14); for (let i = 0; i < 60; i++) { s.steer(-3); s.step(1 / 60); } assert.ok(s.x > 1); assert.equal(s.n, 80);
});
test('a fork locks you onto one road', () => {
  const on = { len: 100, roads: [{ name: 'A' }, { name: 'B' }] }, ev = [{ at: 10, fork: on }, { at: 40, on, road: 0, gates: [add(10)] }, { at: 40, on, road: 1, gates: [mul(3)] }];
  assert.equal(run(ev, -2, 60).n, 50); for (const e of ev) if (e.on) e.on.live = null; assert.equal(run(ev, 2, 60).n, 120);
});
test('a rocket only hurts where its circle is', () => {
  const ev = [{ at: 5, rockets: [[2, 0]] }]; assert.equal(run(ev, -2, 40).n, 40); assert.ok(run(ev, 2, 40).n < 40);
});
test('you can switch roads after the bend starts, but not once they part', () => {
  const make = () => { const on = { len: 100, roads: [{ name: 'A' }, { name: 'B' }] }; return new Sim({ start: 40, speed: 10, length: 1e6, boss, bossGates: [], events: [{ at: 10, fork: on }] }, () => .5); };
  const go = (s, until, dir) => { while (s.dist < until) { s.steer(s.aim + dir); s.step(1 / 60); } };
  let s = make(); go(s, 13, -1); assert.equal(s.fork.lean, 0); go(s, 30, 1); assert.equal(s.fork.pick, 1);
  s = make(); go(s, 25, -1); assert.equal(s.fork.pick, 0); go(s, 40, 1); assert.equal(s.fork.pick, 0); assert.ok(s.x <= 4);
});

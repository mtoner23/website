// node --test test/*.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { add, pct, mul, div, root, square, gun, short, result, label, perHit, helps } from '../game/js/rules/gates.js';
test('operations', () => {
  assert.equal(result(add(-8), { squad: 20, gun: 3 }), 12); assert.equal(result(add(-30), { squad: 20, gun: 3 }), 0); assert.equal(result(pct(50), { squad: 100, gun: 3 }), 150);
  assert.equal(result(mul(2 / 3), { squad: 90, gun: 3 }), 60); assert.equal(result(root(20), { squad: 100, gun: 3 }), 200); assert.equal(result(square(100), { squad: 200, gun: 3 }), 400); assert.equal(result(div(2), { squad: 9, gun: 3 }), 4);
  assert.ok(Math.abs(result(gun(60), { squad: 5, gun: 1.5 }) - 2.1) < 1e-9);
});
test('labels match the maths', () => {
  assert.equal(perHit(mul(1.2, .005)), '+0.005 per hit'); assert.equal(perHit(pct(5, 2)), '+2% per hit'); assert.equal(perHit(div(2)), 'Fixed');
  const g = add(-.5, .5); assert.equal(result(g, { squad: 10, gun: 3 }), 10); assert.equal(label(add(12.75)), '+12'); assert.equal(result(add(12.75), { squad: 10, gun: 3 }), 22);
});
test('a gate that shrinks the squad is marked as such', () => assert.ok(!helps(root(10), { squad: 100, gun: 3 })));
test('the gun has a first and a last level', () => { const s = { squad: 5, gun: 1.5 }; assert.equal(result(gun(-90), s), 1); assert.equal(result(gun(9000), s), 10); assert.equal(label(gun(40)), '+40%'); assert.ok(helps(gun(5), s) && !helps(gun(-5), s)); });
test('enormous squads have short names', () => { assert.equal(short(1e15), '1Qa'); assert.equal(short(2.5e22), '25Sx'); assert.equal(label(add(3e23)), '+300Sx'); });

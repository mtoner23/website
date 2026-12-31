import test from 'node:test'; import assert from 'node:assert/strict';
import { muster, rankFor, formation, WORTH } from '../game/js/rules/army.js';
test('the army shown always adds up to the squad number, and stays small', () => {
  for (let n = 1; n < 100000; n += n < 3000 ? 1 : 97) { const r = rankFor(n), c = muster(n, r); assert.equal(c.reduce((a, k, i) => a + k * WORTH[i], 0), n); assert.ok(c.every(k => Number.isInteger(k) && k >= 0)); assert.ok(formation(n, r).units.length <= 90, String(n)); }
});
test('just below a level still adds up', () => { for (const [n, r] of [[24, 2], [240, 3], [2400, 4]]) assert.equal(muster(n, r).reduce((a, k, i) => a + k * WORTH[i], 0), n); });

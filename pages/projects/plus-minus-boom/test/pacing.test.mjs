// Nothing hides behind a gate, and nobody drives for long with nothing to do. Checked along every route through every level.
import test from 'node:test'; import assert from 'node:assert/strict';
import { levelAt } from '../game/js/rules/levels/index.js'; import { Endless } from '../game/js/rules/endless.js'; import { clearOf } from '../game/js/rules/levels/chunks.js';
export function check(L) {
  const forks = L.events.filter(e => e.fork), k = Math.max(1, ...forks.map(f => f.fork.roads.length)), out = { close: Infinity, wait: 0, at: 0 };
  for (let r = 0; r < k; r++) {      // choosing a road counts as something to do
    const list = L.events.filter(e => !e.fork && (!e.on || e.road === Math.min(r, e.on.roads.length - 1))).sort((a, b) => a.at - b.at); let gate = -99, busy = 0;
    for (const e of [...list, ...forks].sort((a, b) => a.at - b.at)) {
      if (e.fork) { if (e.at - busy > out.wait) { out.wait = e.at - busy; out.at = e.at; } busy = Math.max(busy, e.at + 10); continue; }
      if (e.horde) out.close = Math.min(out.close, e.at - gate - clearOf(e));
      if (e.gates) gate = e.at; if (e.split) gate = e.at + e.split.len;
      const from = e.rockets ? e.at + 12 : e.at, long = e.split ? e.split.len : e.pieces ? Math.max(...e.pieces.map(p => p.d || 0)) : e.rockets ? 24 : 0;
      if (from - busy > out.wait) { out.wait = from - busy; out.at = from; } busy = Math.max(busy, from + long);
    }
    if (L.length - busy > out.last || !out.last) out.last = L.length - busy;
  }
  return out;
}
const idle = L => [...L.events.flatMap(e => e.gates || []), ...L.bossGates.flat()].filter(g => g && !g.inc && (g.op === 'mul' || g.op === 'div' ? g.v === 1 : g.v === 0));      // gates that do nothing
test('levels', () => { for (let i = 0; i < 200; i++) { const c = check(levelAt(i)); assert.ok(c.close >= -3.1, `level ${i + 1}: enemies ${c.close.toFixed(1)} m too close behind a gate`); if (i > 4) assert.ok(c.wait < 72, `level ${i + 1}: ${c.wait} m of nothing before ${c.at}`); } });
test('endless', () => { for (let k = 0; k < 40; k++) { const e = new Endless(k); for (let i = 0; i < 15; i++) { const L = i ? e.next({ n: 500, gun: 3 }) : e.first(), c = check(L); assert.deepEqual(idle(L), []); assert.ok(c.close >= -.01, `run ${k} stage ${i + 1}: ${c.close}`); assert.ok(c.wait < 80, `run ${k} stage ${i + 1}: ${c.wait} m before ${c.at}`); } } });

// Every level must be fair and well formed.
import test from 'node:test'; import assert from 'node:assert/strict'; import { levelAt } from '../game/js/rules/levels/index.js';
for (let i = 0; i < 200; i++) { const l = levelAt(i); test(`${i + 1} ${l.name}`, () => {
  const forks = l.events.filter(e => e.fork), end = f => f.at + f.fork.len;
  forks.forEach((f, i) => {
    if (i) assert.ok(f.at - end(forks[i - 1]) > 78, `fork at ${f.at} appears before the last one is over`);
    for (const e of l.events) if (!e.on && !e.fork) assert.ok(e.at < f.at || e.at > end(f), `main road event at ${e.at} is inside the fork at ${f.at}`);
    for (const e of l.events) if (e.gates && !e.on) assert.ok(e.at < f.at - 24 || e.at > end(f), `gates at ${e.at} crowd the fork at ${f.at}`);
  });
  for (const e of l.events.filter(e => e.on)) { const f = forks.find(f => f.fork === e.on); if (!e.rockets) assert.ok(e.at >= f.at + 20 && e.at <= end(f) - (f.fork.turn ? 4 : 14), `${e.at} is on a bend`); }
  for (const r of l.events.filter(e => e.rockets)) for (const w of l.events.filter(e => e.split)) { const land = r.at + l.speed * 2.1; assert.ok(land + 20 < w.at || land > w.at + w.split.len, `rockets at ${r.at} land inside the wall at ${w.at}`); }
  for (const e of l.events) { for (const g of [...(e.gates || []), ...(e.split?.left || []), ...(e.split?.right || [])]) assert.ok(!g || (Number.isFinite(g.v) && g.v !== 0 | g.inc > 0), `dead gate at ${e.at}`); if (e.horde) assert.ok(e.horde.hp >= 1 && e.horde.power >= 1); }
  assert.ok(l.events.every(e => e.at < l.length - 55), 'something is inside the boss arena');
}); }

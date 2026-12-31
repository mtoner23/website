// How far does each pretend player get in endless mode? node test/endless.mjs [names] [runs]
import { Sim } from '../game/js/rules/sim.js'; import { Endless } from '../game/js/rules/endless.js'; import { players, rng, helpers } from './players.mjs';
const names = (process.argv[2] || 'smart,skilled,person,random').split(','), N = +(process.argv[3] || 24);
export function run(name, seed, cap = 3600) {
  const e = new Endless(seed * 131 + 7), s = new Sim(e.first(), rng(seed * 77 + 5)), top = { enemies: 0, bullets: 0, pieces: 0, rows: 0, hazards: 0, route: 0, road: 0 }, log = [];
  let stage = 0; while (!s.over && s.time < cap) { helpers(s); s.steer(players[name](s)); s.step(1 / 20); for (const f of s.fx) if (f.type === 'beat') log.push([e.stage - 1, Math.round(s.time), s.n, +s.gun.toFixed(1), f.clean ? 'clean' : '']); s.fx.length = 0; for (const k in top) top[k] = Math.max(top[k], s[k].length); }
  return { s, e, top, log };
}
if (process.argv[1]?.endsWith('endless.mjs')) for (const n of names) {
  const out = Array.from({ length: N }, (_, k) => run(n, k)), mid = f => { const a = out.map(f).sort((x, y) => x - y); return [a[N >> 2], a[N >> 1], a[Math.floor(N * .75)], a[N - 1]].map(v => Math.round(v)).join(' / '); };
  console.log(`${n.padEnd(8)} stage ${mid(o => o.e.stage)}   score ${mid(o => o.e.score(o.s))}   seconds ${mid(o => o.s.time)}   died at boss ${out.filter(o => o.s.boss?.here).length}/${N}`);
  if (n === names[0]) { const top = {}; for (const o of out) for (const k in o.top) top[k] = Math.max(top[k] || 0, o.top[k]); console.log('   most at once:', JSON.stringify(top)); console.log('   ' + out[0].log.map(l => l.join(' ')).join(' | ')); }
}

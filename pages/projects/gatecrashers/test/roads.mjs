// How does each road at each fork turn out? Compares squad power before and after, and what happens next.
import { levelAt } from '../game/js/rules/levels/index.js'; import { play } from './players.mjs';
for (let li = +(process.argv[2] || 1) - 1; li < +(process.argv[3] || 5); li++) {
  const level = levelAt(li);
  const t = {};
  for (let k = 0; k < 30; k++) {
    const taken = []; let f = null;
    const s = play(level, 'skilled', k * 31 + 7, s => { if (s.fork?.pick != null && s.fork !== f) { f = s.fork; taken.push(`${Math.round(s.dist)} ${f.roads[f.pick].name}`); } });
    const outs = s.route.filter(r => r.road);
    taken.forEach((n, i) => { const e = t[n] ??= { runs: 0, died: 0, power: [], won: 0 }; e.runs++; if (outs[i]) e.power.push(outs[i].power); else e.died++; if (s.over === 'win') e.won++; });
  }
  console.log(`Level ${li + 1}`); for (const [n, e] of Object.entries(t).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) console.log(`  ${n.padEnd(20)} runs ${e.runs}  died on it ${e.died}  power ×${(e.power.reduce((a, b) => a + b, 0) / e.power.length || 0).toFixed(2)}  went on to win ${Math.round(e.won / e.runs * 100)}%`);
}

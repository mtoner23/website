// Win rates for each pretend player: node test/bots.mjs [names|all] [runs] [first level] [how many]
import { levelAt } from '../game/js/rules/levels/index.js';
import { players, play } from './players.mjs';
import { perLevel } from './parallel.mjs';
const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y) / a.length) : '-';

const from = +(process.argv[4] || 1) - 1, count = +(process.argv[5] || 5);
const out = await perLevel(import.meta.url, count, { from, only: process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, N: +(process.argv[3] || 30) }, (i, { only, N, from }) => {
  const level = levelAt(from + i), lines = [`Level ${from + i + 1}: ${level.name}`];
  for (const name of Object.keys(players)) {
    if (only && !only.includes(name)) continue;
    const hits = [], left = [], time = [], died = {}; let boss = 0, stars = 0;
    for (let k = 0; k < N; k++) {
      const s = play(level, name, k * 977 + 13);
      if (s.over === 'win') { left.push(s.n); time.push(s.time); hits.push(s.bossHits); stars += 1 + (s.bossHits <= 2) + (s.n >= level.par); }
      else { const at = s.boss?.here ? 'boss' : Math.round(s.dist / 40) * 40; died[at] = (died[at] || 0) + 1; }
      boss += !!s.boss?.here;
    }
    lines.push(`  ${name.padEnd(7)} wins ${String(Math.round(left.length / N * 100)).padStart(3)}%  boss ${String(Math.round(boss / N * 100)).padStart(3)}%  left ${mean(left)}  secs ${mean(time)}  boss hits ${mean(hits)}  stars ${left.length ? (stars / left.length).toFixed(1) : '-'}  died ${JSON.stringify(died)}`);
  }
  return lines.join('\n');
});
if (out) console.log(out.join('\n'));

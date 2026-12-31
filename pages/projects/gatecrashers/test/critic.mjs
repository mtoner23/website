// Where does the danger come from, and do choices matter? node test/critic.mjs [runs]
// For each source: share of all soldiers lost (weighted by how big a bite of the squad it took), and how often it touched the player when met.
import { Sim } from '../game/js/rules/sim.js'; import { Endless } from '../game/js/rules/endless.js'; import { players, rng, helpers } from './players.mjs';
const N = +(process.argv[2] || 40), add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
for (const name of ['skilled', 'person']) {
  const bite = {}, touch = {}, met = {}, seen = new Set(); let time = 0, quiet = 0, picks = 0, stages = 0, forks = [];
  for (let k = 0; k < N; k++) {
    const e = new Endless(k * 131 + 7), s = new Sim(e.first(), rng(k * 77 + 5)); let was = s.n;
    while (!s.over && s.time < 1500) {
      helpers(s); s.steer(players[name](s)); s.step(1 / 20);
      for (const p of s.pieces) if (!seen.has(p)) { seen.add(p); add(met, p.kind, 1); } for (const h of s.hazards) if (!seen.has(h)) { seen.add(h); add(met, h.by === 'boss' ? 'boss attack' : 'rocket', 1); } for (const x of s.enemies) if (!seen.has(x)) { seen.add(x); add(met, x.type, 1); }
      let src = null; for (const f of s.fx) { if (f.type === 'clash') { src = f.kind; add(touch, f.kind, 1); add(bite, f.kind, f.lost / was); } else if (f.type === 'cut') { src = 'saw'; add(touch, 'saw', 1); } else if (f.type === 'smash') { src = 'crate'; add(touch, 'crate', 1); } else if (f.type === 'slam' && !f.dodged) { src = f.by === 'boss' ? 'boss attack' : 'rocket'; add(touch, src, 1); } else if (f.type === 'hurt') add(bite, src || 'boss touch', f.lost / was); else if (f.type === 'take') { picks++; if (f.diff < 0 && f.g.stat === 'squad') add(bite, 'bad gate', -f.diff / was); } }
      s.fx.length = 0; was = Math.max(1, s.n); time += 1 / 20; if (!s.rows.some(w => w.d > 0 && w.d < 40) && !s.enemies.some(x => x.d < 34) && !s.pieces.some(p => p.d > 0 && p.d < 30) && !s.hazards.length && !s.boss?.here && !(s.fork && s.fork.d < 40 && s.fork.pick == null)) quiet += 1 / 20;
    }
    stages += e.stage;
  }
  const sum = Object.values(bite).reduce((a, b) => a + b, 0); console.log(`${name}: ${(picks / time * 60).toFixed(1)} gates a minute, nothing going on ${(quiet / time * 100).toFixed(0)}% of the time, average stage ${(stages / N).toFixed(1)}`);
  console.table(Object.fromEntries(Object.keys({ ...bite, ...met }).filter(k => k !== 'recruit' && k !== 'wall').map(k => [k, { 'share of losses %': +((bite[k] || 0) / sum * 100).toFixed(1), met: met[k] || 0, 'touched %': met[k] ? +((touch[k] || 0) / met[k] * 100).toFixed(1) : '' }]).sort((a, b) => b[1]['share of losses %'] - a[1]['share of losses %'])));
}

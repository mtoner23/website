// How fast does the game play itself? node [--cpu-prof] test/profile.mjs [step]
import { Sim } from '../game/js/rules/sim.js'; import { levelAt } from '../game/js/rules/levels/index.js'; import { players, rng } from './players.mjs';
const dt = eval(process.argv[2] || '1/20'); let played = 0, wins = 0; const t = performance.now();
for (let l = 0; l < 12; l++) for (let k = 0; k < 8; k++) { const s = new Sim(levelAt(l), rng(k * 77 + 5)); while (!s.over && s.time < 220) { s.steer(players.person(s)); s.step(dt); s.fx.length = 0; } played += s.time; wins += s.over === 'win'; }
const took = (performance.now() - t) / 1000; console.log(`${Math.round(played)} s of play in ${took.toFixed(1)} s = ${Math.round(played / took)}x real time, ${wins}/96 won`);

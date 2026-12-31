// Finds a horde strength for each level so a sloppy player's chances fall steadily from about 90% to 50%. Writes tune.js.
// node test/tune.mjs [levels=100]. Levels past the table still work; they just use the generator's own guess.
import { writeFileSync } from 'node:fs';
import { HANDMADE } from '../game/js/rules/levels/handmade.js'; import { generate } from '../game/js/rules/levels/generate.js'; import { build } from '../game/js/rules/levels/build.js';
import { play } from './players.mjs'; import { perLevel } from './parallel.mjs';
const goal = i => i < 5 ? .74 - i * .03 : .66 - Math.min(1, (i - 5) / 40) * .14, MOST = 40;
const out = await perLevel(import.meta.url, +(process.argv[2] || 100), {}, i => {
  const g = goal(i); let games = 0, top = null;
  // A level that can't be brought near its goal gets thrown out and rolled again.
  for (let roll = 0; roll < 6 && !(top && top[0] < .17); roll++) {
  const layout = HANDMADE[i] || generate(i + 1, roll);
  // Play until it's clear which side of the goal this strength falls on; only close calls get all the games.
  const wins = tune => { const level = build(layout, tune); let w = 0, k = 0; while (k < MOST) { w += play(level, 'person', k++ * 77 + 5).over === 'win'; if (k > 4 && Math.abs(w / k - g) > .8 / Math.sqrt(k)) break; } games += k; return [w / k, k]; };
  let lo = .3, hi = 3, best = [9, 1, 0];
  for (let n = 0; n < 6; n++) { const mid = Math.sqrt(lo * hi), [w, k] = wins(mid), off = Math.abs(w - g) + (k < MOST ? .1 : 0); if (off < best[0]) best = [off, mid, w]; if (w > g) lo = mid; else hi = mid; if (best[0] < .04) break; }
  // Some levels have cliffs that halving steps right over; for those, look all along the scale.
  if (best[0] > .1) for (const tune of [.35, .5, .65, .8, 1, 1.2, 1.5, 1.9, 2.4]) { const [w, k] = wins(tune), off = Math.abs(w - g) + (k < MOST ? .1 : 0); if (off < best[0]) best = [off, tune, w]; }
  if (!top || best[0] < top[0]) top = [...best, roll];
  if (HANDMADE[i]) break;
  }
  return [...top, games];
});
if (out) {
  writeFileSync(new URL('../game/js/rules/levels/tune.js', import.meta.url), '// Made by test/tune.mjs: horde strength for each level in turn. Rerun it after changing levels, blocks or rules.\nexport const TUNE = [' + out.map(b => +b[1].toFixed(2)).join(', ') + '];\n// Levels that needed another roll of the dice to be fair.\nexport const REROLL = ' + JSON.stringify(Object.fromEntries(out.map((b, i) => [i + 1, b[3]]).filter(b => b[1]))) + ';\n');
  console.log(out.reduce((a, b) => a + b[4], 0), 'games played');
  console.log('win rates:', out.map(b => Math.round(b[2] * 100)).join(' ')); console.log('strength:', out.map(b => b[1].toFixed(1)).join(' '));
}

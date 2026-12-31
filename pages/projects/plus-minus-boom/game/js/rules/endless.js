// Endless mode: stage after stage, each ending in a boss, each tougher than the last. Two mini bosses, then a full one.
// Stages are invented one at a time from how the squad is doing, so nothing piles up however long a run lasts.
import { seeded } from './random.js';
import { build } from './levels/build.js';
import { stageLayout, THEMES, LOOKS } from './levels/generate.js';
const CYCLE = 3, REST = 16;                                   // stages per full boss; metres of empty road after a boss
const isFull = stage => stage % CYCLE === 0;
export const bossPoints = (stage, clean) => (isFull(stage) ? 500 : 200) * stage * (clean ? 1.5 : 1);

export class Endless {
  constructor(seed) {
    Object.assign(this, { r: seeded(seed), stage: 0, points: 0, minis: 0, bosses: 0, hitsBefore: 0, expected: 12 });
    this.themes = this.r.shuffle(THEMES); this.theme = 'noon';
  }
  score(sim) { return Math.max(0, Math.floor(sim.dist)) + this.points; }
  // The next stretch of road, sized for these stats. `n` leans a little towards where a good player would be, so falling behind still costs.
  next({ n, gun }) {
    const stage = ++this.stage, full = isFull(stage);
    const layout = stageLayout(this.r, stage, full, { gun, look: this.look(), place: this.theme }), start = Math.max(4, n ** .8 * Math.max(n, Math.min(this.expected, n * 6)) ** .2);
    const level = build({ ...layout, start, gun, theme: this.theme }); this.expected = level.par * 2;
    return { ...level, start: Math.round(n), stage, endless: this };
  }
  // A different boss every time until all of them have had a turn.
  look() { this.looks = this.looks?.length ? this.looks : this.r.shuffle(LOOKS); return this.looks.pop(); }
  first() { return this.next({ n: 12, gun: 1 }); }
  // Called when a boss falls: bank the points, then roll out more road.
  beat(sim, B) {
    const clean = sim.bossHits === this.hitsBefore, points = bossPoints(this.stage, clean), full = isFull(this.stage);
    this.hitsBefore = sim.bossHits; this.points += points; full ? this.bosses++ : this.minis++;
    if (full) this.theme = this.themes[(this.bosses - 1) % this.themes.length];
    sim.emit('beat', { x: B.x, d: B.d, points, clean, full, theme: full ? this.theme : null });
    sim.extend(this.next({ n: Math.max(1, sim.n), gun: sim.gun }), sim.dist + REST);
  }
}

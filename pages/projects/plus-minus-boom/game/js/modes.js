// The two ways to play. Each says how to start, what the header and pause screen show, and what the end card says.
import { Sim } from './rules/sim.js';
import { Endless } from './rules/endless.js';
import { levelAt } from './rules/levels/index.js';
import { save, keep, addRun } from './save.js';
import { num } from './ui/hud.js';

export function levelMode(no) {
  const level = levelAt(no);
  return {
    meet: what => !save.seen.includes(what) && (save.seen.push(what), keep(), true),          // introduced once, ever
    theme: level.theme, badge: () => no + 1, intro: { over: `Level ${no + 1}`, name: level.name, tip: level.tip },
    paused: `Level ${no + 1}: ${level.name}. ${level.tip || ''}`,
    begin: () => new Sim(level), again: () => levelMode(no),
    finish(sim) {
      const won = sim.over === 'win', B = sim.boss, par = level.par;
      const goals = won ? [['Beat the boss', true], [`Take 2 boss hits or fewer (you: ${sim.bossHits})`, sim.bossHits <= 2], [`Finish with ${num(par)} soldiers (you: ${num(sim.n)})`, sim.n >= par]] : [];
      if (won) { save.stars[no] = Math.max(save.stars[no] || 0, goals.filter(g => g[1]).length); save.open = Math.max(save.open, no + 1); save.best[no] = Math.max(save.best[no] || 0, sim.n); keep(); }
      const lost = B?.here ? `${B.name} had ${Math.ceil(B.hp / B.max * 100)}% health left. Use the whole width of the arena, and leave the red areas before they fill.`
        : `You got ${Math.round(sim.dist / level.length * 100)}% of the way. Fell behind? Crates and stragglers help you catch up.`;
      return {
        title: won ? 'Boss down!' : 'Wiped out', goals, text: won ? `Next up: ${levelAt(no + 1).name}.` : lost, route: sim.route,
        stats: won ? [] : [['Biggest squad', num(sim.peak)], ['Enemies shot', num(sim.kills)], ['Reached', Math.min(100, Math.round(sim.dist / (level.length - 22) * 100)) + '%']],
        main: won ? 'Next level' : 'Try again', next: () => levelMode(won ? no + 1 : no),
      };
    },
  };
}

export function endlessMode() {
  const run = new Endless(Math.floor(Math.random() * 1e9)), best = save.runs[0]?.score || 0; let first;
  return {
    meet: what => what.startsWith('tier') || (!save.seen.includes(what) && (save.seen.push(what), keep(), true)),     // new armour is news every run
    theme: 'noon', endless: run, best, badge: () => run.stage, intro: { over: 'Endless', name: 'How far?', tip: best ? `Your best is ${num(best)}` : 'A mini boss, another, then a big one. Then it gets harder.' },
    get paused() { return `Endless, stage ${run.stage}. Your best is ${num(best)}.`; },
    begin: () => new Sim(first ||= run.first()),
    score: sim => run.score(sim),
    finish(sim) {
      const score = run.score(sim), mine = { score, stage: run.stage, when: Date.now() }, place = addRun(mine), B = sim.boss;
      return {
        title: place === 0 && best ? 'New best!' : 'Run over', big: num(score), route: sim.route,
        text: B?.here ? `${B.name} got you with ${Math.ceil(B.hp / B.max * 100)}% health left.` : `You fell on stage ${run.stage}.`,
        stats: [['Metres', num(sim.dist)], ['Mini bosses', run.minis], ['Bosses', run.bosses]], runs: save.runs.map((r, i) => ({ ...r, mine: i === place })),
        main: 'Go again', next: endlessMode,
      };
    },
  };
}

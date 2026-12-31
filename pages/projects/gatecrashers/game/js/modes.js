// The two ways to play. Each says how to start, what the header and pause screen show, and what the end card says.
import { Sim } from './rules/sim.js';
import { Endless } from './rules/endless.js';
import { PERKS } from './rules/perks.js';
import { SQUADS, unlocked } from './rules/squads.js';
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
        : `${GOT[sim.blame] ? GOT[sim.blame] + ' finished you off ' : 'You got '}${Math.round(sim.dist / level.length * 100)}% of the way${GOT[sim.blame] ? ' in' : ''}. Fell behind? Crates and stragglers help you catch up.`;
      return {
        title: won ? 'Boss down!' : 'Wiped out', goals, text: won ? `Next up: ${levelAt(no + 1).name}.` : lost, route: sim.route,
        stats: won ? [] : [['Biggest squad', num(sim.peak)], ['Enemies shot', num(sim.kills)], ['Reached', Math.min(100, Math.round(sim.dist / (level.length - 22) * 100)) + '%']],
        main: won ? 'Next level' : 'Try again', next: () => levelMode(won ? no + 1 : no),
      };
    },
  };
}

const GOT = { grunt: 'Grunts', runner: 'Runners', bat: 'Bats', bomber: 'A bomber', blob: 'Blobs', bit: 'Blobs', shield: 'The shield wall', brute: 'A brute', saw: 'A saw blade', rocket: 'A rocket', crate: 'Running into a crate', barrel: 'A barrel', 'a bad gate': 'A bad gate' };
const held = sim => Object.entries(sim.perks).filter(([, n]) => n > 0).map(([k, n]) => PERKS[k].name + (n > 1 ? ` ×${n}` : ''));
export const squadNow = () => SQUADS.find(q => q.id === save.squad && unlocked(q, save.totals)) || SQUADS[0];

export function endlessMode() {
  const squad = squadNow(), run = new Endless(Math.floor(Math.random() * 1e9), squad), best = save.runs[0]?.score || 0; let first, sim;
  return {
    meet: what => what.startsWith('tier') || (!save.seen.includes(what) && (save.seen.push(what), keep(), true)),     // new armour is news every run
    theme: 'noon', endless: run, best, badge: () => run.stage, intro: { over: 'Endless', name: 'How far?', tip: best ? `Your best is ${num(best)}` : 'A mini boss, another, then a big one. Then it gets harder.' },
    get paused() { return `Endless, stage ${run.stage}. Your best is ${num(best)}.`; }, perks: () => held(sim),
    begin: () => sim = run.equip(new Sim(first ||= run.first())),
    score: s => run.score(s),
    finish(s) {
      const score = run.score(s), mine = { score, stage: run.stage, squad: squad.name, when: Date.now() }, before = SQUADS.filter(q => unlocked(q, save.totals)), t = save.totals;
      t.stage = Math.max(t.stage, run.stage); t.bosses += run.minis + run.bosses; t.clean += run.clean; t.booms += s.booms;
      const place = addRun(mine), B = s.boss, fresh = SQUADS.filter(q => unlocked(q, t) && !before.includes(q)), got = s.blame === 'boss' ? B?.name || 'A boss' : GOT[s.blame];
      return {
        title: place === 0 && best ? 'New best!' : 'Run over', big: num(score), route: s.route, perks: held(s),
        text: [`${got ? got + ' finished you off' : 'You fell'} on stage ${run.stage}.`, B?.here && `${B.name} had ${Math.ceil(B.hp / B.max * 100)}% health left.`, fresh.length && `New squad: ${fresh.map(q => q.name).join(' and ')}!`].filter(Boolean).join(' '),
        stats: [['Metres', num(Math.max(0, s.dist))], ['Bosses beaten', run.minis + run.bosses], ['Biggest squad', num(s.peak)]], runs: save.runs.map((r, i) => ({ ...r, mine: i === place })),
        main: 'Go again', next: endlessMode,
      };
    },
  };
}

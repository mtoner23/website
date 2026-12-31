// Runs the game: which screen is up, starting and finishing runs, and the frame loop. What a run is comes from modes.js.
import { Sim } from './rules/sim.js';
import { levelAt } from './rules/levels/index.js';
import { Scene } from './view/scene.js';
import * as hud from './ui/hud.js';
import { listen } from './ui/input.js';
import { makeFeedback } from './ui/feedback.js';
import { sound, wake } from './ui/audio.js';
import { save, keep } from './save.js';
import { levelMode, endlessMode, squadNow } from './modes.js';
import { PERKS } from './rules/perks.js';
import { SQUADS, unlocked } from './rules/squads.js';

const $ = id => document.getElementById(id), stage = $('stage');
const game = { sim: null, mode: 'menu', run: null, pause, resume, blast: () => { if (game.mode === 'play') game.sim.blast(); } };
let view, feedback, held, ending = 0, owed = 0, choosing = 0;

function toMenu() {
  game.mode = 'menu'; hud.clear(); game.sim = new Sim({ ...levelAt(0), start: 34, events: [], length: 1e9 });
  view.setTheme('noon'); home();
}
const home = () => hud.menu({ save, squad: squadNow().name, onSquad: pickSquad, onEndless: () => start(endlessMode()), onLevels: pickLevel });
const pickLevel = () => hud.levels({ levelAt, save, onLevel: i => start(levelMode(i)), onBack: home });
const pickSquad = () => hud.squads({ list: SQUADS.map(q => ({ ...q, open: unlocked(q, save.totals), have: q.need?.(save.totals) })), now: squadNow().id, onBack: home, onPick: id => { save.squad = id; keep(); home(); } });
function start(run) {
  wake(); hud.clear(); view.setTheme(run.theme);
  Object.assign(game, { run, sim: run.begin(), mode: 'play' }); ending = choosing = 0;
  hud.screen('play'); hud.intro(run.intro); document.activeElement?.blur();
}
function pause() {
  if (game.mode !== 'play' || game.sim.over) return;
  game.mode = 'pause'; hud.card({ title: 'Paused', text: game.run.paused, perks: game.run.perks?.(), main: 'Keep going', onMain: resume });
}
function resume() { game.mode = 'play'; hud.screen('play'); }
// After a boss in endless mode: let it topple first, then stop the world until a perk is picked.
function choose() {
  game.mode = 'choose'; const { sim } = game;
  hud.offer(sim.offer.map(id => ({ id, ...PERKS[id], held: sim.has(id) })), id => { sim.take1(id); choosing = 0; resume(); const t = sim.level.twist; if (t) hud.shout(t.name, t.note); });
}
function finish() { game.mode = 'done'; const end = game.run.finish(game.sim); hud.card({ ...end, onMain: () => start(end.next()) }); }

let was = performance.now();
// One frame of play. `draw` is false only when a test skips ahead.
function tick(real, draw = true) {
  const { sim } = game;
  held(real);
  if (game.mode === 'menu') sim.steer(Math.sin(performance.now() / 900) * 1.6);
  if (sim.over && game.mode === 'play' && (ending += real) > 2.4) finish();
  if (sim.offer && game.mode === 'play' && !game.manual && (choosing += real) > 1.5) return choose();
  const dt = real * (sim.over && ending < .7 ? .35 : 1), steps = Math.max(1, Math.ceil(dt * 60 - .2));   // brief slow motion at the end
  for (let i = 0; i < steps; i++) sim.step(dt / steps);
  if (game.mode !== 'menu') feedback(sim.fx);
  sim.fx.length = 0;
  owed += dt; if (!draw) return;
  view.draw(sim, owed); owed = 0;
  if (game.mode !== 'menu') hud.meters(sim, game.run, view, real);
}
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.min(.05, (now - was) / 1000); was = now;
  if (game.mode !== 'pause' && game.mode !== 'choose' && !document.hidden && !game.manual) tick(real);
}

$('pause').onclick = pause; $('boom').onclick = game.blast; $('card-menu').onclick = () => { const levels = game.run && !game.run.endless; toMenu(); if (levels) pickLevel(); };      // back to where you came from
const showMute = () => $('mute').setAttribute('aria-pressed', sound.muted = save.muted);
$('mute').onclick = () => { save.muted = !save.muted; showMute(); keep(); };

try {
  view = new Scene($('view')); feedback = makeFeedback(game, view); held = listen(stage, game);
  const fit = () => view.resize(stage.clientWidth, stage.clientHeight), watch = new ResizeObserver(fit);
  watch.observe(stage); fit(); showMute(); toMenu(); requestAnimationFrame(frame);
  document.fonts?.load('40px "Lilita One"');
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__game = Object.assign(game, { choose, play: start, start: i => start(levelMode(i)), endless: () => start(endlessMode()), view, tick });      // for test/scenes.mjs
} catch (err) { console.error(err); $('trouble').hidden = false; }

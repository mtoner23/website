// Runs the game: which screen is up, starting and finishing runs, and the frame loop. What a run is comes from modes.js.
import { Sim } from './rules/sim.js';
import { levelAt } from './rules/levels/index.js';
import { Scene } from './view/scene.js';
import * as hud from './ui/hud.js';
import { listen } from './ui/input.js';
import { makeFeedback } from './ui/feedback.js';
import { sound, wake } from './ui/audio.js';
import { save, keep } from './save.js';
import { levelMode, endlessMode } from './modes.js';

const $ = id => document.getElementById(id), stage = $('stage');
const game = { sim: null, mode: 'menu', run: null, pause, resume };
let view, feedback, held, ending = 0;

function toMenu() {
  game.mode = 'menu'; hud.clear(); game.sim = new Sim({ ...levelAt(0), start: 34, events: [], length: 1e9 });
  view.setTheme('noon'); home();
}
const home = () => hud.menu({ save, onEndless: () => start(endlessMode()), onLevels: pickLevel });
const pickLevel = () => hud.levels({ levelAt, save, onLevel: i => start(levelMode(i)), onBack: home });
function start(run) {
  wake(); hud.clear(); view.setTheme(run.theme);
  Object.assign(game, { run, sim: run.begin(), mode: 'play' }); ending = 0;
  hud.screen('play'); hud.intro(run.intro); document.activeElement?.blur();
}
function pause() {
  if (game.mode !== 'play' || game.sim.over) return;
  game.mode = 'pause'; hud.card({ title: 'Paused', text: game.run.paused, main: 'Keep going', onMain: resume });
}
function resume() { game.mode = 'play'; hud.screen('play'); }
function finish() { game.mode = 'done'; const end = game.run.finish(game.sim); hud.card({ ...end, onMain: () => start(end.next()) }); }

let was = performance.now();
// One frame of play. `draw` is false only when a test skips ahead.
function tick(real, draw = true) {
  const { sim } = game;
  held(real);
  if (game.mode === 'menu') sim.steer(Math.sin(performance.now() / 900) * 1.6);
  if (sim.over && game.mode === 'play' && (ending += real) > 2.4) finish();
  const dt = real * (sim.over && ending < .7 ? .35 : 1), steps = Math.max(1, Math.ceil(dt * 60 - .2));   // brief slow motion at the end
  for (let i = 0; i < steps; i++) sim.step(dt / steps);
  if (game.mode !== 'menu') feedback(sim.fx);
  sim.fx.length = 0;
  if (!draw) return;
  view.draw(sim, dt);
  if (game.mode !== 'menu') hud.meters(sim, game.run, view, real);
}
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.min(.05, (now - was) / 1000); was = now;
  if (game.mode !== 'pause' && !document.hidden && !game.manual) tick(real);
}

$('pause').onclick = pause; $('card-menu').onclick = () => { const levels = game.run && !game.run.endless; toMenu(); if (levels) pickLevel(); };      // back to where you came from
const showMute = () => $('mute').setAttribute('aria-pressed', sound.muted = save.muted);
$('mute').onclick = () => { save.muted = !save.muted; showMute(); keep(); };

try {
  view = new Scene($('view')); feedback = makeFeedback(game, view); held = listen(stage, game);
  const fit = () => view.resize(stage.clientWidth, stage.clientHeight), watch = new ResizeObserver(fit);
  watch.observe(stage); fit(); showMute(); toMenu(); requestAnimationFrame(frame);
  document.fonts?.load('40px "Lilita One"');
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__game = Object.assign(game, { play: start, start: i => start(levelMode(i)), endless: () => start(endlessMode()), view, tick });      // for test/scenes.mjs
} catch (err) { console.error(err); $('trouble').hidden = false; }

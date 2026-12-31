// Turns things that happened in the sim into sparks, sounds, shakes, flying bodies and floating numbers.
import * as hud from './hud.js';
import { play, sound } from './audio.js';
import { gateColor } from '../view/gates-view.js';
import { GUNS } from '../rules/guns.js';
import { tierName } from '../rules/foes.js';
import { METALS } from '../view/foes.js';
const MEET = { runner: ['Runners', 'Fast'], bat: ['Bats', 'They swoop from side to side'], bomber: ['Bombers', 'Shoot them inside a crowd'], blob: ['Blobs', 'They split in two'], shield: ['Shield wall', 'Slow and very tough'], brute: ['Brutes', 'Big, slow, expensive'] };
// What each kind of attack sounds like when it lands, what flies up, and whether it explodes.
const DUST = ['#c9d1d8', '#8a93a0', '#fff'], HITS = {
  shell: ['boom', ['#ff1f35', '#fff', '#8a93a0'], 1], mine: ['clank', DUST], axe: ['chop', ['#dfe7ee', '#8b5a35', '#fff']], cleave: ['chop', ['#dfe7ee', '#c9d1d8', '#fff']], stomp: ['slam', ['#ff5c62', '#fff', '#8a93a0']], claw: ['chop', ['#ff6b38', '#ffc08a', '#fff']],
  bubble: ['pop', ['#8fe8ff', '#fff']], laser: ['zap', ['#ff5c3a', '#ffd21f', '#fff']], tentacle: ['slam', ['#8a5cff', '#b49bff', '#fff']], ink: ['splat', ['#2a1550', '#6a3dc9']], boulder: ['slam', DUST], rock: ['slam', ['#ff8a1f', '#7d8894', '#5f6974']], sword: ['chop', ['#dfe7ee', '#ffc21f', '#8a93a0']],
  bolt: ['zap', ['#59ffb0', '#f4fbff', '#ffef6b']], scythe: ['whoosh', ['#59ffb0']], charge: ['slam', ['#8b5a35', '#c9d1d8', '#fff']], fire: ['whoosh', ['#ff8a1f', '#ffd21f']], spike: ['chop', ['#c6ff4a', '#0f7a5f', '#fff']],
};
const RED = ['#ef2b3d', '#ff5c62', '#8d0f22'], GORE = { bat: ['#7b3fd6', '#c79bff'], blob: ['#2fc26a', '#7df0a4'], bit: ['#4fdc86', '#7df0a4'], runner: ['#ff8a1f', '#ffab4a'] }, PARTY = ['#ffd21f', '#1677ff', '#ef2b3d', '#7dff6b', '#fff'], WOOD = ['#c98a52', '#8b5a35', '#a06a3f'];

export function makeFeedback(game, view) {
  const fx = view.effects, wx = () => game.sim.x + game.sim.bend(0), last = {}, now = () => performance.now() / 1000;
  const every = (key, gap) => now() - (last[key] || 0) > gap && (last[key] = now(), true);       // rate limit
  const buzz = p => { if (!sound.muted) navigator.vibrate?.(p); };          // phones only; muting stops it too
  const jolt = v => { view.shake = Math.max(view.shake, v); };
  const say = (text, cls, y = 1.6, spread = 0) => { const [x, py] = view.project(wx(), y, 0); hud.pop(text, x + (Math.random() - .5) * spread, py, cls); };
  const scatter = k => { for (let i = 0; i < Math.min(14, k); i++) view.ragdolls.throw('soldier', wx() + (Math.random() - .5) * 2.6, (Math.random() - .5) * 2, { vy: 7, vz: 3 }); };
  view.actors.onPlate = (x, y, z) => { play.clank(); fx.burst(x, z, ['#c8d6e2', '#22303f', '#ff3b30'], 22, 8, y); jolt(.35); };
  let joined = 0, joinTimer, demoted, best = 0, bestIn;
  const gather = n => { joined += n; clearTimeout(joinTimer); joinTimer = setTimeout(() => { say('+' + hud.num(joined), 'good small', 3.6); joined = 0; }, 260); };

  const on = {
    shot: () => play.shot(),
    tick(f) { f.flip ? play.flip() : play.tick(Math.min(60, f.v / 1.5)); if (f.flip) { fx.burst(f.x, -f.d, ['#1677ff', '#fff'], 16, 5, 1.6); fx.ring(f.x, -f.d, '#4da6ff', 3); } },
    ping(f) { if (every('ping', .12)) { play.ping(); fx.burst(f.x, -f.d + .2, '#ffd21f', 2, 3); } },
    kill(f) {
      fx.burst(f.x, -f.d, GORE[f.kind] || RED, f.big ? 26 : 3, f.big ? 7 : 4);
      if (!f.big) view.ragdolls.throw(f.kind, f.x, -f.d, f.from ? { vx: (f.x - f.from.x) * 4, vy: 10, vz: -(f.d - f.from.d) * 4 } : { vz: -5 });
      if (every('kill', .05)) play.kill(); if (f.big) { jolt(.5); fx.ring(f.x, -f.d, '#ff5c62', 4); }
    },
    spark: f => { if (Math.random() < .35) fx.burst(f.x, -f.d, '#ffd21f', 1, 4, 2 + Math.random() * 2); },
    clash(f) {
      if (every('clash', .05)) play.clash(); fx.burst(f.x, -f.d, ['#1677ff', '#ef2b3d'], f.big ? 24 : 4, 5);
      if (!f.big) view.ragdolls.throw(f.kind, f.x, -f.d, { vz: -4 }); scatter(f.big ? 12 : 1);
      if (f.big) jolt(.8); if (f.lost > 9 || f.big) { if (every('lost', .12)) say('−' + hud.num(f.lost), 'bad small', 1.6, 90); }
    },
    take(f) {
      f.good ? play.good() : play.bad();
const d = Math.abs(f.diff), by = f.g.stat === 'gun' ? Math.round(d * 100) + '% gun' : hud.num(d);
      say((f.diff >= 0 ? '+' : '−') + by, f.good ? 'good' : 'bad', 4);
      if (f.pick != null) { const [cls, words] = f.toll && f.pick > .97 ? f.good ? ['best', ['Saved it!', 'Turned it around!']] : ['fine', ['Lesser evil', 'Could be worse']] : f.pick > .97 ? ['best', ['Best gate!', 'Perfect pick!', 'Great gate!']] : f.pick > .8 ? ['fine', ['Nice!', 'Good choice', 'Good gate']] : ['meh', ['Not the best one', 'Other gate was better']]; hud.verdict(words[Math.floor(Math.random() * words.length)], cls); }
      const c = gateColor(f.g); for (const y of [.6, 1.6, 2.6]) fx.burst(f.g.x + game.sim.bend(0) + (Math.random() - .5) * 2, -.4, [c, '#fff'], 11, 6, y);    // the panel shatters
      fx.ring(wx(), 0, c, 5, .5); if (f.good) view.kick = .9; else { hud.flash(); jolt(.5); scatter(-f.diff); }
    },
    rank(f) {
      if (!f.up) { clearTimeout(demoted); demoted = setTimeout(() => { if (game.mode === 'play' && !game.sim.over && every('demoted', 8)) say(`Soldiers down to level ${game.sim.rank}`, 'bad small', 3.6); }, 900); return; }      // once, after the losses settle
      clearTimeout(demoted); if (f.rank <= best) return; best = f.rank;          // winning a level back isn't news
      play.level(); hud.shout(`Soldiers level ${f.rank}`, `Each bullet now counts as ${f.rank} hits`); jolt(.4); view.kick = 1.2;
      fx.ring(wx(), 0, '#ffd21f', 6, .6); fx.ring(wx(), 0, '#fff', 4, .45); fx.burst(wx(), 0, ['#ffd21f', '#fff', '#4da6ff'], 36, 8, 1.2);
    },
    gun(f) {
      if (!f.up) return say(`Back to ${GUNS[f.level - 1].name}`, 'bad small', 3.6);
      play.level(); hud.shout(GUNS[f.level - 1].name, f.faster ? 'Shoots faster' : 'Shoots farther'); view.kick = 1; fx.ring(wx(), 0, '#e8730c', 6, .6); fx.burst(wx(), 0, ['#e8730c', '#ffd21f', '#fff'], 30, 8, 1.2);
    },
    crack(f) { fx.burst(f.x, -f.d, METALS[f.tier], f.kind === 'brute' ? 12 : 4, 5, 1.1); if (every('crack', .06)) play.clank(); },
    // A tougher kind of armour, or a new kind of enemy, has come into view.
    newfoe(f) { const [name, note] = f.tier ? [tierName(f.tier), 'Tougher enemies ahead'] : MEET[f.kind] || []; if (name && game.run?.meet(f.tier ? 'tier' + f.tier : f.kind)) { hud.shout(name, note); play.warn('foe'); } },
    miss: () => say('Missed', 'bad small', 2.8),
    join(f) { view.actors.arrive(f.x, f.d, f.n); if (every('join', .06)) play.join(); gather(f.n); fx.ring(f.x, -f.d, '#fff', 1.4, .25); },
    knock() { if (every('knock', .05)) play.knock(); },
    free(f) { play.free(); view.actors.arrive(f.x, f.d, f.n); fx.burst(f.x, -f.d, WOOD, 40, 8, 1.2); fx.ring(f.x, -f.d, '#4da6ff', 5); jolt(.45); say('+' + hud.num(f.n), 'good', 4); },
    smash(f) { play.slam(); fx.burst(f.x, -f.d, WOOD, 34, 7, 1); jolt(.7); },
    boom(f) { if (every('boom', .08)) { play.boom(); jolt(f.by === 'bomber' ? .45 : .75); } fx.blast(f.x, -f.d, 3.4); },
    cut(f) { play.cut(); fx.burst(f.x, 0, ['#dfe7ee', '#1677ff'], 24, 7, .8); jolt(.6); },
    // ---- Boom, near misses and boss contact
    ready() { play.ready(); if (game.run?.meet('boom')) hud.shout('Boom ready', 'Tap the bomb, or press space'); },
    close() { if (every('close', .5)) { play.near(); say('Close!', 'neat small', 3.6); } },
    nova() { play.nova(); buzz(60); jolt(1.1); view.kick = 1.4; view.world.flash = 1; fx.blast(wx(), -4, 4.5); for (const [c, r, t] of [['#ffd21f', 30, .7], ['#fff', 22, .55], ['#ff8a1f', 14, .4]]) fx.ring(wx(), 0, c, r, t); },
    scrap(f) { fx.burst(f.x, -f.d, ['#dfe7ee', '#8a93a0', '#ffd21f'], 18, 8, .8); },
    grab(f) { play.slam(); buzz([40, 40, 80]); jolt(1.1); fx.ring(f.x, -f.d, '#ff1f35', 9, .6); hud.shout('It got you!', "Don't let the boss reach you"); },
    revive() { play.level(); hud.shout('Second wind', 'Last chance'); view.kick = 1.2; fx.ring(wx(), 0, '#7dff6b', 8, .7); },
    twist(f) { if (!game.sim.offer) hud.shout(f.name, f.note); },
    hurt(f) { buzz(f.lost > game.sim.n * .2 ? 45 : 15); say('−' + hud.num(f.lost), 'bad', 1.6, 40); hud.flash(); scatter(f.lost); },
    warn: f => play.warn(f.by),
    lock(f) { play.lock(); fx.ring(f.x, -f.d, '#ff1f35', 3, .3); },
    slam(f) {
      jolt(f.kind === 'strip' ? 1 : .55);
      view.strikes.land(f); const [sound, bits, bang] = HITS[f.style] || HITS.stomp;
      if (f.kind === 'beam') play[sound]();
      else if (f.kind !== 'strip') { play[sound](); if (bang) fx.blast(f.x, 0, f.r * 1.25); fx.burst(f.x, 0, bits, 16, 8, .3); fx.ring(f.x, 0, bits[0], f.r * 1.8); if (f.style === 'bolt') view.world.flash = 1; }
      else { play[sound](); const x = (f.a + f.b) / 2; for (let d = 0; d < 7; d++) fx.burst(x + (Math.random() - .5) * (f.b - f.a), -d * 3 + 2, bits, 6, 7, .2); fx.ring(x, 0, bits[0], 5); fx.ring(x, -8, bits[0], 5); }
      if (f.dodged && f.by === 'boss' && every('dodge', .7)) say('Dodged!', 'neat small', 3.6);
    },
    lean() { play.lean(); },
    fork(f) { play.flip(); hud.hideFork(); view.kick = .7; if (f.road.place) view.fadeTo(f.road.place); },
    settle(f) { view.settle(f.by, f.turn, f.road); },
    boss(f) { play.slam(); play.boss(); jolt(1); fx.ring(0, -f.d, '#fff', 11, .7); fx.burst(0, -f.d, ['#c9d1d8', '#8a93a0', '#fff'], 50, 11, .3); hud.shout(game.sim.boss.name); },
    rage(f) { play.roar(); jolt(1); hud.flash(); fx.ring(f.x, -f.d, '#ff1f35', 12, .8); fx.burst(f.x, -f.d + 1, ['#ff1f35', '#ffd21f'], 40, 9, 3); hud.shout("Now it's angry"); },
    win(f) { play.win(); jolt(1); fx.blast(f.x, -f.d, 6); for (let i = 0; i < 6; i++) fx.burst(f.x + (Math.random() - .5) * 4, -f.d + 1, PARTY, 30, 10, 2 + i * .5); },
    // Endless mode: a boss falls and the road rolls on.
    beat(f) {
      play.win(); jolt(1); fx.blast(f.x, -f.d, f.full ? 6 : 3.5); for (let i = 0; i < (f.full ? 6 : 3); i++) fx.burst(f.x + (Math.random() - .5) * 4, -f.d + 1, PARTY, 28, 10, 2 + i * .5);
      hud.shout(`+${hud.num(f.points)}`, f.clean ? 'Untouched! ×1.5' : f.full ? 'Boss down' : 'Mini boss down'); if (f.theme) view.fadeTo(f.theme);
    },
    lose: () => play.lose(),
  };
  // While a beaten boss topples, keep the fireworks going.
  const celebrate = () => { const { sim } = game; if (sim.over === 'win' && every('party', .22)) { fx.blast(sim.boss.x + (Math.random() - .5) * 4, -sim.boss.d + 1, 2 + Math.random() * 1.5); fx.burst(sim.x + (Math.random() - .5) * 5, -2, PARTY, 16, 9, 3); play.boom(); } };
  return list => {
    if (bestIn !== game.sim) { bestIn = game.sim; best = game.sim.rank; clearTimeout(demoted); }
    for (const f of list) on[f.type]?.(f.x == null ? f : { ...f, x: f.x + game.sim.bend(f.d || 0) }); celebrate(); };
}

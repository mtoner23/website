// Boss behaviour. Its attacks are listed in hazards.js.
import { STOP } from './constants.js';
import { attack, MOVES } from './hazards.js';
export const makeBoss = (def, d) => ({ attacks: (MOVES[def.look] || MOVES.ogre).calm, rage: (MOVES[def.look] || MOVES.ogre).rage, ...def, max: def.hp, x: 0, d, t: 0, wait: 2.2, turn: 0, gateIn: 4, gateTurn: 0, raise: 0, hit: 0, here: false, angry: false, stun: 0, goal: 0, rest: .6 });
// How each kind moves: metres a second, and how long it stands still between moves. Bosses go where they like, not where you aim.
const ROAM = { ogre: [3, .7], crab: [5, .9], tank: [2.4, .2], kraken: [3.2, .6], golem: [2.6, .9], wraith: [6, 1.1], bull: [5.5, 1.2], beetle: [4, .5] };

export function stepBoss(sim, dt) {
  const B = sim.boss;
  B.hit = Math.max(0, B.hit - dt);
  if (!B.here) {
    B.d -= sim.speed * dt;
    if (B.d <= STOP) { B.here = true; sim.speed = 0; sim.emit('boss', { d: B.d }); }
    return;
  }
  B.t += dt;
  // At half health it loses its temper: a roar, a free moment to shoot, then a faster and nastier set of attacks.
  if (!B.calm && !B.angry && B.hp < B.max * .5) {
    B.angry = true; B.stun = 1.6; B.wait = 1.9; B.turn = 0; B.raise = 0; sim.hazards = [];
    B.attacks = B.rage || B.attacks; B.every *= .85; sim.emit('rage', { x: B.x, d: B.d });
  }
  B.stun = Math.max(0, B.stun - dt);
  if (!B.stun && !B.leap) B.d = Math.max(3, B.d - B.creep * (B.t > 50 ? 4 : 1) * dt);
  // It wanders the arena, and stands still while winding up an attack or roaring: that's the moment to line up.
  const [quick, pause] = ROAM[B.look] || ROAM.ogre, edge = Math.max(1, sim.half - 1.9 * (B.size || 1)), step = quick * (B.angry ? 1.2 : 1) * dt;
  if (B.raise <= 0 && !B.stun) {
    if (Math.abs(B.goal - B.x) > .05) B.x += Math.max(-step, Math.min(step, B.goal - B.x));
    else if ((B.rest -= dt) <= 0) { B.rest = pause * (.6 + sim.rand() * .8); B.goal = B.x + (B.x > 0 ? -1 : 1) * (sim.rand() < .75 ? 1 : -1) * (2.5 + sim.rand() * edge); B.goal = Math.max(-edge, Math.min(edge, B.goal)); }
  }
  B.raise = Math.max(0, B.raise - dt);
  // Let it get to you and it takes almost a third of the squad, then leaps back and comes faster, so a fight always ends.
  if (B.d < 5 && !B.leap) { B.leap = true; const n = sim.n; sim.hurt(Math.ceil(sim.n * .3), 'boss'); sim.emit('grab', { x: B.x, d: B.d, lost: n - sim.n }); }
  if (B.leap) { B.d = Math.min(STOP, B.d + 26 * dt); if (B.d >= STOP) { B.leap = false; B.t = 20; B.creep *= 1.6; } }
  if ((B.wait -= dt) <= 0) {
    const list = attack(B.attacks[B.turn % B.attacks.length], { x: sim.x, s: sim.x >= 0 ? 1 : -1, b: B.x, rand: sim.rand });
    const last = sim.launch(list, 'boss'); B.raise = Math.min(1.5, list[0].t); B.move = list[0].style;
    if (B.summon && B.turn % 2) sim.addHorde({ type: 'grunt', hp: 1, power: 1, width: 4, side: sim.rand() < .5 ? -2 : 2, ...B.summon }, B.d);
    B.turn++; B.wait = B.every + last - 1.2;
  }
  if ((B.gateIn -= dt) <= 0) {
    const list = sim.level.bossGates;
    sim.addRow(list[B.gateTurn++ % list.length], Math.min(18, B.d - 2), sim.level.speed * .45, { arena: true });
    B.gateIn = 6.5;
  }
}

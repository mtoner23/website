// Everything on the road that isn't a gate row or an enemy: recruits, crates, barrels, saws, dividing walls.
// Each has x, d and a kind. Kinds may define: half (width for bullets), shot(sim, p), tick(sim, p, dt), reach(sim, p) at the squad.
import { TYPES } from './constants.js';
const overlap = (sim, x, half) => Math.max(0, Math.min(sim.x + sim.r, x + half) - Math.max(sim.x - sim.r, x - half)) / (2 * sim.r);

export function explode(sim, x, d, by = 'barrel') {
  sim.emit('boom', { x, d, by });
  for (const e of sim.enemies) if (e.hp > 0 && sim.here(e) && Math.hypot(e.x - x, e.d - d) < 3.4) sim.damage(e, TYPES[e.type].heavy ? e.max * .6 : e.hp, { x, d });
  for (const p of sim.pieces) if (p.kind === 'barrel' && !p.gone && sim.here(p) && Math.hypot(p.x - x, p.d - d) < 3.4) { p.gone = true; p.fuse = .12; sim.fuses.push(p); }
}

export const KINDS = {
  // Lost soldiers waiting to be picked up. Steer over them.
  recruit: {
    tick(sim, p) {
      if (p.d > sim.r + .5 || p.d < -sim.r - .5 || Math.hypot(p.x - sim.x, p.d) > sim.r + .55) return;
      p.gone = true; sim.n += p.worth; sim.emit('join', { x: p.x, d: p.d, n: p.worth });
    },
  },
  // Breaks after `hits` bullets and frees the soldiers inside. Run into it and it costs you.
  crate: {
    half: 1.3,
    shot(sim, p) {
      p.hit = .1; if ((p.hits -= sim.rank) > 0) return sim.emit('knock', { x: p.x, d: p.d });
      p.gone = true; sim.n += p.gives; sim.emit('free', { x: p.x, d: p.d, n: p.gives });
    },
    reach(sim, p) { const f = overlap(sim, p.x, 1.3); if (f > .05) { p.gone = true; sim.emit('smash', { x: p.x, d: p.d }); sim.hurt(Math.ceil(sim.n * .22 * Math.min(1, f * 1.6))); } },
  },
  // Takes out everything near it. Don't let it reach you.
  barrel: {
    half: .55,
    shot(sim, p) { p.hit = .1; if ((p.hits -= sim.rank) <= 0) { p.gone = true; explode(sim, p.x, p.d); } },
    reach(sim, p) { if (overlap(sim, p.x, .5) > .02) { p.gone = true; explode(sim, p.x, p.d); sim.hurt(Math.ceil(sim.n * .2)); } },
  },
  // Slides across the road. Can't be shot.
  saw: {
    tick(sim, p) { p.x = p.cx + Math.sin(sim.time * p.speed + p.phase) * p.amp; },
    reach(sim, p) { const f = overlap(sim, p.x, 1.05); if (f > .08) { sim.emit('cut', { x: p.x }); sim.hurt(Math.ceil(sim.n * .3 * f) + 1); } },
  },
  // Splits the road for `len` metres. You can't change lanes once you're beside it.
  wall: { long: true },
};

export function stepPieces(sim, dt) {
  for (const p of sim.pieces) {
    const K = KINDS[p.kind];
    p.d -= sim.speed * dt; p.hit = Math.max(0, (p.hit || 0) - dt);
    if (p.gone) continue;
    if (!sim.here(p)) continue;
    K.tick?.(sim, p, dt);
    if (!p.gone && !p.passed && K.reach && p.d <= sim.r * .5) { p.passed = true; K.reach(sim, p); }
  }
  for (const f of sim.fuses) if ((f.fuse -= dt) <= 0) explode(sim, f.x, f.d);
  sim.fuses = sim.fuses.filter(f => f.fuse > 0);
  sim.pieces = sim.pieces.filter(p => !p.gone && p.d + (p.len || 0) > -9);
}
// The wall beside something at distance d, if there is one.
// The wall the squad itself is beside, counting the soldiers trailing behind.
export const wallHere = sim => sim.pieces.find(p => p.kind === 'wall' && sim.here(p) && p.d <= 1.5 && p.d + p.len >= -2.6);
export const wallAt = (sim, d) => sim.pieces.find(p => p.kind === 'wall' && sim.here(p) && p.d <= d && p.d + p.len >= d);

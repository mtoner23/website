// Everything on the road that isn't a gate row or an enemy: recruits, crates, barrels, saws, dividing walls.
// Each has x, d and a kind. Kinds may define: half (width for bullets), shot(sim, p), tick(sim, p, dt), reach(sim, p) at the squad.
import { TYPES } from './constants.js';
const overlap = (sim, x, half) => Math.max(0, Math.min(sim.x + sim.r, x + half) - Math.max(sim.x - sim.r, x - half)) / (2 * sim.r);

export function explode(sim, x, d, by = 'barrel') {
  sim.emit('boom', { x, d, by });
  for (const e of sim.enemies) if (e.hp > 0 && sim.here(e) && Math.hypot(e.x - x, e.d - d) < 3.4) sim.damage(e, TYPES[e.type].heavy ? e.max * .6 : e.hp, { x, d });
  if (by === 'bomber' && d < 5.5 && Math.abs(x - sim.x) < 3) sim.hurt(Math.ceil(sim.n * .16), 'bomber');          // shoot them early: up close the blast catches you too
  for (const p of sim.pieces) if (p.kind === 'barrel' && !p.gone && sim.here(p) && Math.hypot(p.x - x, p.d - d) < 3.4) { p.gone = true; p.fuse = .12; sim.fuses.push(p); }
}

const SAW = 1.05, HUNT = 9.5, EDGE = 2.9, BEAT = .95;
// Where a blade will be `t` seconds from now, and whether it's up.
export function sawAt(sim, p, t) {
  if (p.mode === 'hunt') return { x: p.set ? p.x : p.d - sim.speed * t > HUNT ? sim.x : p.x, up: true };
  if (p.mode === 'bounce') { let x = p.x + p.vx * t; while (Math.abs(x) > EDGE) x = Math.sign(x) * 2 * EDGE - x; return { x, up: true }; }
  // Four slots across the road. All but two neighbours are up, and the gap steps along with the beat.
  if (p.mode === 'pop') { const k = Math.floor((sim.time + t) / BEAT + p.phase) % 4, gap = [0, 1, 2, 1][(k + 4) % 4]; return { x: p.cx, up: p.slot !== gap && p.slot !== gap + 1 }; }
  return { x: p.cx + Math.sin((sim.time + t) * p.speed + p.phase) * p.amp, up: true };
}
export const KINDS = {
  // Lost soldiers waiting to be picked up. Steer over them.
  recruit: {
    tick(sim, p, dt) {
      if (sim.has('magnet') && p.d < 12 && p.d > 0) p.x += Math.max(-7 * dt, Math.min(7 * dt, sim.x - p.x));
      if (p.d > sim.r + .5 || p.d < -sim.r - .5 || Math.hypot(p.x - sim.x, p.d) > sim.r + .55) return;
      const n = Math.round(p.worth * (1 + .3 * sim.has('magnet'))); p.gone = true; sim.n += n; sim.emit('join', { x: p.x, d: p.d, n });
    },
  },
  // Breaks after `hits` bullets and frees the soldiers inside. Run into it and it costs you.
  crate: {
    half: 1.3,
    shot(sim, p) {
      p.hit = .1; if ((p.hits -= sim.rank * (1 + sim.has('locks'))) > 0) return sim.emit('knock', { x: p.x, d: p.d });
      const n = Math.round(p.gives * (1 + .4 * sim.has('locks'))); p.gone = true; sim.n += n; sim.emit('free', { x: p.x, d: p.d, n });
    },
    reach(sim, p) { const f = overlap(sim, p.x, 1.3); if (f > .05) { p.gone = true; sim.emit('smash', { x: p.x, d: p.d }); sim.hurt(Math.ceil(sim.n * .22 * Math.min(1, f * 1.6)), 'crate'); } },
  },
  // Takes out everything near it. Don't let it reach you.
  barrel: {
    half: .55,
    shot(sim, p) { p.hit = .1; if ((p.hits -= sim.rank) <= 0) { p.gone = true; explode(sim, p.x, p.d); } },
    reach(sim, p) { if (overlap(sim, p.x, .5) > .02) { p.gone = true; explode(sim, p.x, p.d); sim.hurt(Math.ceil(sim.n * .2), 'barrel'); } },
  },
  // Can't be shot (only Boom clears them). `mode` decides how it moves; see sawAt.
  saw: {
    tick(sim, p, dt) {
      if (p.mode === 'hunt') {                         // follows you, then commits: step aside at the last moment
        if (p.d > HUNT) p.x += Math.max(-4.2 * dt, Math.min(4.2 * dt, sim.x - p.x)); else if (!p.set) { p.set = true; sim.emit('lock', { x: p.x, d: p.d }); }
      } else if (p.mode === 'bounce') {                // rolls at you, off one kerb and then the other
        p.x += p.vx * dt; if (Math.abs(p.x) > EDGE) { p.x = Math.sign(p.x) * EDGE; p.vx = -p.vx; }
      } else { const at = sawAt(sim, p, 0); p.x = at.x; p.up = at.up; }
    },
    reach(sim, p) {
      const f = p.up === false ? 0 : overlap(sim, p.x, SAW);
      if (f > .08) { sim.emit('cut', { x: p.x }); sim.hurt(Math.ceil(sim.n * .4 * Math.min(1, f * 1.3)) + 1, 'saw'); } else if (p.up !== false && Math.abs(p.x - sim.x) < sim.r + SAW + 1.1) sim.near(p.x);
    },
  },
  // Splits the road for `len` metres. You can't change lanes once you're beside it.
  wall: { long: true },
};

export function stepPieces(sim, dt) {
  for (const p of sim.pieces) {
    const K = KINDS[p.kind];
    p.d -= (sim.speed + (p.pace || 0)) * dt; p.hit = Math.max(0, (p.hit || 0) - dt);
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

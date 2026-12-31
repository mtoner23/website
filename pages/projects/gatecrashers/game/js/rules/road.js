// The shape of the causeway: where it forks into separate roads, and where it widens into the boss arena.
// Everything on a fork keeps a local x (-ROAD..ROAD, as if its road were the only one). bend() says how far that road has swung aside.
import { ROAD, STOP } from './constants.js';
export const ARENA = 7, SPREAD = 11, RAMP = 15;
// A turn-off: from the fork on, each road curves away through SWING radians over ARC metres. The curve eases in and out, like a real
// bend, so nothing jerks. In the rules the road simply carries straight on; the view does the turning (view/corner.js).
export const SWING = 1.25, ARC = 21, TURN = 74, APART = 400;
export const swing = (fork, road) => fork.turn ? Math.sign(road - (fork.roads.length - 1) / 2) * SWING : 0;
export const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const bend = (fork, road, d) => {
  const s = d - fork.d; if (s <= 0 || (s >= fork.len && !fork.turn)) return 0;
  if (fork.turn) return 0;
  return (road - (fork.roads.length - 1) / 2) * SPREAD * smooth(s / RAMP) * smooth((fork.len - s) / RAMP);
};
// `wideUntil` is where the last arena ends, in endless mode.
export const halfWidth = (level, at) => ROAD + (ARENA - ROAD) * Math.max(smooth((at - (level.length - STOP - 18)) / 14), level.wideUntil == null ? 0 : 1 - smooth((at - level.wideUntil) / 14));
// You can change your mind until you're this far past the first bend, where the wedge between the roads finally reaches you.
export const LOCK = 10;
// Which road you're lined up with, from where you are across the whole width. The lines between roads move apart as they do.
export function leaning(fork, across) {
  if (fork.roads.length === 2) return +(across >= 0);
  const line = fork.turn ? 1.33 : Math.max(1.3, (bend(fork, 1, 0) - bend(fork, 0, 0)) / 2); return across < -line ? 0 : across > line ? 2 : 1;
}

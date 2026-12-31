// Soldier levels. The squad number never changes when soldiers level up: ten of one level simply stand as one of the next.
// `rank` is the army's level (1 upwards). Each bullet counts as `rank` hits on gates, crates, barrels and enemy gates.
export const WORTH = [1, 10, 100, 1000, 10000], SIZE = [.92, 1.06, 1.2, 1.36, 1.52];
const TOP = 60, need = rank => 3 * 10 ** (rank - 1);            // squad needed for a rank: 30, 300, 3,000...
export const LOOKS = 5;                                  // only this many sizes are ever drawn; past that, each body stands for ten times more
export function rankFor(n, now = 1) {
  while (now < TOP && n >= need(now + 1)) now++;
  while (now > 1 && n < need(now) * .4) now--;      // only a heavy loss costs you the level, so it doesn't flicker on the edge
  return now;
}
// How many of each level to show. Every level below the top keeps 5 to 14, so the army always looks like an army.
export function muster(n, rank) {
  if (rank > LOOKS) { n = Math.max(1, Math.floor(n / 10 ** (rank - LOOKS))); rank = LOOKS; }
  const out = []; let left = n;
  for (let i = 0; i < rank; i++) {
    if (i === rank - 1) { out.push(left); break; }
    const keep = left < 5 ? left : 5 + (left - 5) % 10;
    out.push(keep); left = (left - keep) / 10;
  }
  return out;
}
// Biggest in the middle, spiralling out by area. Returns places as [level, x, z] plus the half-width bullets and hazards use.
let last = null;
export function formation(n, rank) {
  rank = rankFor(n, rank);                          // a sudden jump can leave the old rank far behind, which would mean drawing millions
  if (last?.n === n && last.rank === rank) return last;
  const counts = muster(n, rank), units = []; let area = 0;
  for (let i = counts.length - 1; i >= 0; i--) for (let k = 0; k < counts[i]; k++) {
    const a = SIZE[i] ** 2 * .235, q = Math.sqrt((area + a / 2) / Math.PI), t = units.length * 2.39996; area += a;
    units.push([i, Math.cos(t) * q * (units.length > 0 || n > 1), Math.sin(t) * q * (units.length > 0 || n > 1)]);
  }
  const full = Math.sqrt(area / Math.PI) + .12, r = Math.max(.35, Math.min(1.7, full)), wide = Math.min(1, 1.6 / full), long = 1 / wide;
  // A huge army is drawn smaller rather than swallowing the road.
  const fit = Math.min(1, 1.9 / full);
  for (const u of units) { u[1] *= wide * fit ** .5; u[2] = (u[2] * long + full * (long - 1) * .8) * fit; }
  return last = { n, rank, units, counts, r, fit: Math.max(.62, fit) };
}

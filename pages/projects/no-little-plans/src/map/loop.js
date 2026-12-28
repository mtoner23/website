// The square Loop, the runway, and what counts as too close to the tracks.

// the Loop is a square on the ground, lined up with the streets, so it reads as a diamond from here
const LOOP_HALF = 204;
const LOOP_CORNER = 34;
const LOOP_SIDE = LOOP_HALF * Math.SQRT2 - 2 * LOOP_CORNER;
const HALF_CORNER = (LOOP_CORNER * PI) / 4;
const LOOP_R = (4 * LOOP_SIDE + 8 * HALF_CORNER) / (2 * PI);
const CORNER_ANGLE = HALF_CORNER / LOOP_R; // half width, corner radius, straight, half corner, and the radius of a circle just as long
// a point on the Loop. Angles still work like a clock: 0 is the right corner, then bottom, left, top
const onLoop = a => {
  const n = (2 * PI * LOOP_R) / 4,
    s0 = (((a % (2 * PI)) + 2 * PI) % (2 * PI)) * LOOP_R,
    k = Math.min(3, Math.floor(s0 / n)),
    q = s0 - k * n,
    cn = k => {
      const f = (k * PI) / 2,
        c = LOOP_HALF - LOOP_CORNER * Math.SQRT2;
      return [LOOP.x + Math.cos(f) * c, LOOP.y * 2 + Math.sin(f) * c, f];
    };
  let c = cn(k),
    f;
  if (q < HALF_CORNER) f = c[2] + q / LOOP_CORNER;
  else if (q > HALF_CORNER + LOOP_SIDE) {
    c = cn(k + 1);
    f = c[2] - PI / 4 + (q - HALF_CORNER - LOOP_SIDE) / LOOP_CORNER;
  } else {
    f = c[2] + PI / 4;
    const d = q - HALF_CORNER;
    return [
      c[0] + LOOP_CORNER * Math.cos(f) - Math.sin(f) * d,
      c[1] + LOOP_CORNER * Math.sin(f) + Math.cos(f) * d,
      TRACK_Z,
    ];
  }
  return [c[0] + LOOP_CORNER * Math.cos(f), c[1] + LOOP_CORNER * Math.sin(f), TRACK_Z];
};
const loopXY = a => {
  const q = onLoop(a);
  return [q[0], q[1] / 2];
};
const RUNWAY_A = [-8, 315];
const RUNWAY_B = [-198, 410];
const runwayPoint = (k, o = 0) => [mix(RUNWAY_A[0], RUNWAY_B[0], k) + o, mix(RUNWAY_A[1], RUNWAY_B[1], k) + o / 2]; // the runway, west of the Loop
// how far a spot is from the three branches and the airport, so nothing gets planted there
const nearTracks = (x, y) =>
  (x > 420 && Math.abs(y - 283 + (x - 430) / 2) < 28) ||
  (x < 445 && Math.abs(y - 487 - (430 - x) / 2) < 32) ||
  (x > -20 && x < 240 && Math.abs(y - 385 + (235 - x) / 2) < 26) ||
  (x > -250 && x < 80 && y > 228 && y < 436);
const RUNWAY_XS = [0.2, 0.5, 0.8].map(k => runwayPoint(k));

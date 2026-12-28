// Every line a train can take, as distance along it -> [x, 2y, height].

// ----- tracks
// ----- train path in ground units (u=x, v=2y), with height z
const cum = P => {
  const C = [0];
  for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return C;
};
// ----- transit: in from the south, round the square, and straight out of the corners to the north and west
const LAP = 2 * PI * LOOP_R;
const TRAIN_SPEED = LOOP_R;
const CAR_GAP = 64;
const DIAG = Math.SQRT1_2;
const JOIN_CURVE = 70;
const LOOP_ENTRY = PI / 2 + (HALF_CORNER + JOIN_CURVE - LOOP_CORNER) / LOOP_R; // FIL: how wide the curve from the south line onto the Loop is
const HAUL_EXIT = -CORNER_ANGLE;
const WEST_EXIT = PI - CORNER_ANGLE;
const NORTH_EXIT = (3 * PI) / 2 - CORNER_ANGLE;
const NORTH_LEN = 766;
const STUB = -((JOIN_CURVE * PI) / 2 + 6); // where the first line stops, beside the station
const LOOP_START_S = (LOOP_ENTRY - WEST_EXIT - 2000 * PI) * LOOP_R;
const HAUL_S = 1e7;
const alongPath = (P, C, s) => {
  let a = 0,
    b = C.length - 1;
  if (s <= 0) return P[0];
  if (s >= C[b]) return P[b];
  while (b - a > 1) {
    const m = (a + b) >> 1;
    C[m] <= s ? (a = m) : (b = m);
  }
  const f = (s - C[a]) / (C[b] - C[a]);
  return [0, 1, 2].map(j => mix(P[a][j], P[b][j], f));
};
// the south line runs along the ground. When the Loop is built, the last stretch is jacked up into a ramp.
// rampUp says how far that has got, from 0 to 1. draw/train.js moves it.
let rampUp = 1;
const GROUND_Z = 6;
const RAMP_FROM = -480;
const rampZ = (d, up) => {
  const q = clamp((d - RAMP_FROM) / (STUB - RAMP_FROM));
  return GROUND_Z + (TRACK_Z - GROUND_Z) * q * q * (3 - 2 * q) * up;
};
const southAt = (d, up = rampUp) => {
  const cx = LOOP.x - JOIN_CURVE * DIAG * 2,
    cy = LOOP.y * 2 + LOOP_HALF;
  if (d > (-JOIN_CURVE * PI) / 2) {
    const t = PI / 2 + Math.min(0, d) / JOIN_CURVE;
    return [
      cx + JOIN_CURVE * (DIAG * Math.cos(t) + DIAG * Math.sin(t)),
      cy + JOIN_CURVE * (DIAG * Math.cos(t) - DIAG * Math.sin(t)),
      rampZ(d, up),
    ];
  }
  const q = -d - (JOIN_CURVE * PI) / 2 + JOIN_CURVE;
  return [LOOP.x - q * DIAG, LOOP.y * 2 + LOOP_HALF + q * DIAG, rampZ(d, up)];
};
// the north line shrinks away to nothing at the horizon
const northStart = onLoop(NORTH_EXIT);
const northAt = d => {
  const w = 1 - 0.88 * clamp(d / NORTH_LEN);
  return [northStart[0] + d * DIAG, northStart[1] - d * DIAG, TRACK_Z * w, w];
};
const LOOP_TO_NORTH = (NORTH_EXIT - LOOP_ENTRY) * LOOP_R;
const EXPRESS_LEN = LOOP_TO_NORTH + NORTH_LEN;
const expressAt = d =>
  d <= 0 ? southAt(d) : d < LOOP_TO_NORTH ? onLoop(LOOP_ENTRY + d / LOOP_R) : northAt(d - LOOP_TO_NORTH);
function makePath(pts, home, A, JA = 0) {
  const V = pts.map(([x, y, z]) => [x, y * 2, z]),
    pre = loopXY(A - 0.25),
    l = V[V.length - 1],
    k = V[V.length - 2],
    post = home ? [...loopXY(JA + 0.25)] : 0;
  V.unshift([pre[0], pre[1] * 2, TRACK_Z]);
  V.push(home ? [post[0], post[1] * 2, TRACK_Z] : [2 * l[0] - k[0], 2 * l[1] - k[1], l[2]]);
  const P = [];
  for (let i = 1; i < V.length - 2; i++)
    for (let k = 0; k < 30; k++) {
      const t = k / 30;
      P.push(
        [0, 1, 2].map(j => {
          const a = V[i - 1][j],
            b = V[i][j],
            c = V[i + 1][j],
            d = V[i + 2][j];
          return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
        }),
      );
    }
  P.push(V[V.length - 2]);
  const C = cum(P),
    LF = C[C.length - 1],
    tab = [];
  let S = 0;
  for (let x = 0; x < 40; x += 0.01) {
    tab.push(S);
    let v = x < 1.4 ? TRAIN_SPEED : Math.min(440, TRAIN_SPEED + (x - 1.4) * 170);
    if (S < LF)
      v = Math.min(v, home ? Math.sqrt(TRAIN_SPEED * TRAIN_SPEED + 150 * (LF - S)) : Math.sqrt(90 * (LF - S)) + 1);
    else v = home ? TRAIN_SPEED : 0;
    S += v * 0.01;
  }
  return { P, C, LF, tab, home };
}
// the flight, and what happens to a train that reaches the runway without a pilot
const LAND_ANGLE = 0.25;
const WEST_RUN = [
  [...loopXY(WEST_EXIT), TRACK_Z],
  [196, 366, 44],
  [150, 343, 43],
  [110, 323, 36],
  [72, 305, 24],
  [42, 297, 12],
  [16, 303, 4],
  [...RUNWAY_A, 3],
];
const FLY = makePath(
  [
    ...WEST_RUN,
    [...runwayPoint(0.35), 3],
    [...runwayPoint(0.68), 4],
    [-164, 394, 18],
    [-214, 428, 62],
    [-226, 490, 112],
    [-178, 566, 150],
    [-50, 640, 180],
    [160, 690, 195],
    [430, 700, 200],
    [710, 650, 205],
    [940, 560, 208],
    [1066, 440, 205],
    [1040, 322, 195],
    [934, 266, 168],
    [822, 287, 122],
    [738, 330, 78],
    [658, 372, 52],
    [...loopXY(LAND_ANGLE), TRACK_Z],
  ],
  true,
  WEST_EXIT,
  LAND_ANGLE,
);
const SWIM = makePath(
  [
    ...WEST_RUN,
    [...runwayPoint(0.35), 3],
    [...runwayPoint(0.68), 3],
    [-164, 394, 3],
    [-226, 424, 2],
    [-300, 474, 0],
    [-356, 526, 0],
    [-420, 560, 0],
  ],
  false,
  WEST_EXIT,
);
const distanceAt = (P_, x, y) => {
  let b = 0,
    m = 1e9;
  P_.P.forEach((q, i) => {
    const d = (q[0] - x) ** 2 + (q[1] - y * 2) ** 2 + (q[2] > 60 ? 1e6 : 0);
    if (d < m) {
      m = d;
      b = i;
    }
  });
  return P_.C[b];
};
// a borrowed bit of track out to the lake, for one afternoon of hauling
const HAUL = makePath(
  [
    [...loopXY(HAUL_EXIT), TRACK_Z],
    [690, 413, 28],
    [750, 436, 11],
    [825, 441, 6],
    [905, 425, 6],
    [970, 404, 6],
    [1034, 382, 6],
  ],
  false,
  HAUL_EXIT,
);
const pos = S => {
  if (S > HAUL_S / 2) {
    const s = S - HAUL_S;
    return s <= 0 ? onLoop(HAUL_EXIT + s / LOOP_R) : alongPath(HAUL.P, HAUL.C, s);
  }
  if (S < LOOP_START_S) return southAt(S - LOOP_START_S);
  if (S <= 0) return onLoop(WEST_EXIT + S / LOOP_R);
  const { P, C, LF, home } = PATH;
  return S >= LF ? (home ? onLoop(LAND_ANGLE + (S - LF) / LOOP_R) : P[P.length - 1]) : alongPath(P, C, S);
};
const haulS = T => {
  let v = 0;
  for (const [t, d, a, b] of haulKeys) {
    if (T < t) break;
    v = mix(a, b, EASE.io(clamp((T - t) / d)));
  }
  return v;
};
const trainAt = T =>
  T < loopT
    ? LOOP_START_S +
      (T < loopGoT
        ? mix(-1500, STUB, EASE.out(clamp((T - trainInT) / 3.6)))
        : Math.min(0, STUB + 0.5 * ((TRAIN_SPEED * TRAIN_SPEED) / (2 * -STUB)) * (T - loopGoT) ** 2))
    : T < flightT
      ? T < haulT
        ? LOOP_START_S + (T - loopT) * LOOP_R
        : T < haulEndT
          ? HAUL_S + haulS(T)
          : (T - haulEndT + HAUL_EXIT - WEST_EXIT - 1000 * PI) * LOOP_R
      : PATH.tab[Math.min(PATH.tab.length - 1, Math.floor((T - flightT) * 100))];
const timeAtDistance = S => flightT + PATH.tab.findIndex(s => s >= S) / 100;
const nextAngle = (T, a) => {
  const th = T < haulT ? T - loopT + LOOP_ENTRY : T - haulEndT + HAUL_EXIT,
    m = (((a - th) % (2 * PI)) + 2 * PI) % (2 * PI);
  return T + m;
}; // when the train is next at angle a
const RUNWAY_S = distanceAt(FLY, ...RUNWAY_A);
const expressDist = t => (t < 0 ? -9999 : -1500 + t * 430);

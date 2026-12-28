// Houses, two-flats, towers, the airport terminal and the sprawl at the end.

// the main hot dog, char-grilled into a very tall tower of bundled tubes
const tube = (x, h, w = 22) =>
  rc(x - w / 2, -h, w, h, w / 2, '#1d1a22') +
  rc(x - w / 2, -h, w * 0.72, h, w * 0.36, '#34303d') +
  rc(x - w / 2 + 3, -h + 9, 2.5, h - 20, 1.2, '#5a5566');
const lights = (x, h) => {
  let q = '';
  for (let y = -h + 20; y < -14; y += 12)
    for (const d of [-6, 0, 6])
      q += `<rect class="sl" x="${x + d - 1.8}" y="${y}" width="3.6" height="6" rx="1" fill="#ffe58a"/>`;
  return q;
};
const sears = ink(
  el(0, 2, 70, 25, '#2f6b3466') +
    ln('M-9-270V-332M9-270V-332', '#f3f7f9', 4) +
    ln('M-9-300V-310M9-300V-310', '#d8122f', 4.5) +
    tube(-9, 278) +
    tube(9, 278) +
    tube(-30, 232) +
    tube(30, 205) +
    lights(-9, 278) +
    lights(9, 278) +
    lights(-30, 232) +
    lights(30, 205) +
    tube(-20, 160) +
    tube(20, 135) +
    lights(-20, 160) +
    lights(20, 135) +
    rc(-42, -96, 84, 7, 3, '#0f0d13') +
    rc(-40, -204, 20, 6, 3, '#0f0d13') +
    rc(-19, -240, 38, 6, 3, '#0f0d13') +
    rc(-58, -74, 30, 74, 15, '#d98f3d') +
    rc(-58, -72, 25, 70, 12, '#efb35d') +
    rc(28, -74, 30, 74, 15, '#d98f3d') +
    rc(33, -72, 24, 70, 12, '#e8a94f') +
    ln('M-7-62L7-52-7-42 7-32-7-22 7-12', '#ffcf24', 7),
);
// the hot dogs that sprout around it
const cob = (x, h) => {
  let q = rc(x - 9, -h - 13, 18, 30, 9, '#c4482a') + rc(x - 6, -h - 9, 4, 12, 2, '#ef8a64');
  for (let y = -h; y < -30; y += 8)
    q +=
      [-10, -3.5, 3.5, 10].map((d, i) => el(x + d, y + 4, 5, 4.6, i > 2 ? '#c98a3c' : '#f0bb68')).join('') +
      rc(x - 12, y + 6, 24, 2, 1, '#8a5a2a');
  for (let y = -30; y < -3; y += 6) q += rc(x - 14, y, 28, 4, 2, '#e0a85a') + rc(x - 13, y + 4, 26, 2, 1, '#6b4426');
  return q;
};
let BLD = [
  el(0, 2, 40, 14, '#2f6b3466') + rc(-34, -10, 68, 12, 3, '#d9c7a0') + cob(-17, 92) + cob(17, 92),
  el(0, 2, 34, 12, '#2f6b3466') +
    ln('M-9-122V-150M9-122V-156', '#f3f7f9', 3) +
    p_('M-26 2L-17-112Q0-134 17-112L26 2Z', '#5a2114') +
    p_('M-26 2L-17-112Q-6-128 5-124L8 2Z', '#7c3020') +
    ln('M-24-2L21-40-19-76 16-110M24-2L-21-40 19-76-16-110M-22-40H22M-19-76H19', '#ffcf24', 3.5),
  el(0, 2, 34, 12, '#2f6b3466') +
    rc(-22, -66, 44, 68, 4, '#d98f3d') +
    rc(-22, -66, 31, 68, 4, '#efb35d') +
    p_('M-22-64L4-104 22-70 10-52Z', '#fff3da') +
    p_('M-8-68L4-92 12-72 4-60Z', '#c4482a') +
    ln('M-15-50H16M-15-38H16M-15-26H16M-15-14H16', '#5b3a2c', 4),
  el(0, 2, 30, 11, '#2f6b3466') +
    rc(-24, -24, 48, 26, 2, '#f1dba9') +
    rc(-10, -66, 20, 68, 2, '#e2c588') +
    rc(-10, -66, 13, 68, 2, '#f7e6bd') +
    [
      [-22, -24],
      [22, -24],
      [-9, -64],
      [9, -64],
    ]
      .map(([x, y]) => rc(x - 3.5, y - 13, 7, 16, 3.5, '#c4482a'))
      .join('') +
    rc(-6, -86, 12, 24, 6, '#c4482a') +
    rc(-3, -54, 6, 11, 3, '#5b3a2c') +
    rc(-4, -12, 8, 14, 4, '#5b3a2c'),
];
const sides = () =>
  LANDMARKS.map((q, i) =>
    g(
      'sd' + i,
      g('sa' + i, `<g transform="scale(.21)">${dogArt}</g>`, { s: 0 }) +
        rise(
          'sb' + i,
          bk(`<g transform="scale(${q[3]})">${BLD[i]}</g>`, [-46 * q[3], -170 * q[3], 46 * q[3], 20 * q[3]]),
          Math.round(16 * q[3]),
          [130, 175, 120, 105][i] * q[3] + 20,
          {},
        ),
      { x: q[0], y: q[1] },
    ),
  ).join('');
// the critters
// shacks, flames, snow things, the market, the museum and the airport's bad night
const shack = ink(
  box(0, 0, 17, 15, 17, '#b98654', '#8d6038', '#a5744a') +
    p_('M-20-14L-3-34 19-22 17-17Z', '#7a5230') +
    p_('M-20-14L-3-34 1-31-14-11Z', '#94683f') +
    rc(-10, -11, 6, 9, 1, '#4a2f1c') +
    rc(5, -14, 5, 5, 1, '#ffe08a'),
  3,
);
const museum = ink(
  el(0, 6, 82, 16, '#2f6b3444') +
    p_('M-72 0H72L78 8H-78Z', '#d9c7a0') +
    p_('M-68-6H68L72 0H-72Z', '#f1dba9') +
    rc(-62, -46, 124, 41, 2, '#c9a96a') +
    rc(-26, -48, 52, 43, 1, '#8a6a3c') +
    [-55, -41, -20, -7, 7, 20, 41, 55]
      .map(x => rc(x - 4.5, -46, 9, 41, 4.5, '#c4482a') + rc(x - 3, -43, 2.5, 34, 1, '#ef8a64'))
      .join('') +
    rc(-66, -54, 132, 9, 3, '#efb35d') +
    rc(-66, -47, 132, 3, 1, '#c98a3c') +
    p_('M-32-54L0-76 32-54Z', '#f0c078') +
    p_('M-22-56L0-71 22-56Z', '#d98f3d'),
);
const cabin = ink(
  el(0, 3, 46, 15, '#2f6b3444') +
    box(0, 0, 34, 28, 26, '#b98654', '#8d6038', '#a5744a') +
    [6, 13, 20].map(z => ln(`M-30 ${-z}L-4 ${13 - z}`, '#94683f', 1.5)).join('') +
    p_('M-37-24L-6-56 36-34 31-26-2-9Z', '#7a5230') +
    p_('M-37-24L-6-56 3-51-6-7Z', '#94683f') +
    rc(-20, -19, 9, 15, 1, '#4a2f1c') +
    rc(8, -14, 9, 9, 1, '#ffe08a') +
    rc(12, -60, 8, 17, 1, '#8b97a1'),
);
const flat2 = ink(
  el(0, 4, 50, 16, '#2f3b3444') +
    box(0, 0, 38, 34, 66, '#b5533b', '#8a3a28', '#c9c2b4') +
    box(0, -66, 42, 38, 5, '#eee3cc', '#cdbf9f', '#f7efdc') +
    box(-13, 7, 13, 12, 58, '#c4634a', '#99432f', '#dcd3c0') +
    [14, 40]
      .map(
        z =>
          rc(-23, -z - 9, 8, 15, 1, '#ffe9a8') +
          rc(-12, -z - 4, 6, 15, 1, '#ffd98a') +
          rc(8, -z - 2, 8, 14, 1, '#ffe9a8') +
          rc(21, -z - 9, 7, 14, 1, '#ffd98a'),
      )
      .join('') +
    p_('M-2 20L10 14 18 18 6 25Z', '#d9d2c3') +
    p_('M0 17L9 12 9-4 0 0Z', '#4a2f1c') +
    rc(-24, -37, 16, 2.5, 0, '#f7efdc'),
);
// two-flats, three-flats and long narrow cottages: flat fronts, stone trim, a bay, a stoop
const BRK = [
  ['#b5533b', '#8a3a28', '#d8cdb8'],
  ['#d9b070', '#b08848', '#efe0c0'],
  ['#a9aca6', '#7f837e', '#d9dbd5'],
  ['#8a4a3a', '#653226', '#cdbfae'],
  ['#c4704a', '#984e30', '#e6d3b8'],
  ['#6f8a94', '#4f6871', '#d3dcdf'],
];
const flatv = (kind, ci_) => {
  const [a, b, st] = BRK[ci_ % 6],
    w = kind === 2 ? 13 : 17,
    d = kind === 2 ? 34 : 28,
    fl = kind === 1 ? 3 : 2,
    h = kind === 2 ? 19 : fl * 19 + 5;
  const L = (u, z) => [(-w + 2 * w * u - d) * 0.5, (-w + 2 * w * u + d) * 0.25 - z],
    R = (v, z) => {
      const q = d - 2 * d * v;
      return [(w - q) * 0.5, (w + q) * 0.25 - z];
    },
    Q = (F, u0, u1, z0, z1, c) => p_(`M${F1(F(u0, z0))}L${F1(F(u1, z0))}L${F1(F(u1, z1))}L${F1(F(u0, z1))}Z`, c);
  const W_ = '#ffe9a8',
    W2 = '#e8bd66';
  let s = el(2, (w + d) * 0.12, (w + d) * 0.62, (w + d) * 0.3, '#2a4a2f33') + box(0, 0, w, d, h, a, b, st);
  if (kind === 2) {
    // cottage: one long room after another, under a gable
    const p = (x, y, z) => F1([(x - y) * 0.5, (x + y) * 0.25 - z]),
      t = h + 15;
    s +=
      p_(`M${p(-w, d, h)}L${p(w, d, h)}L${p(0, d, t)}Z`, a) +
      p_(`M${p(w + 3, d + 2, h - 2)}L${p(w + 3, -d, h - 2)}L${p(0, -d, t + 1)}L${p(0, d + 2, t + 1)}Z`, '#4a4f58') +
      p_(
        `M${p(-w - 3, d + 2, h - 2)}L${p(0, d + 2, t + 1)}L${p(0, d - 1, t + 1)}L${p(-w - 3, d - 1, h - 2)}Z`,
        '#646a75',
      ) +
      Q(L, 0.12, 0.4, 7, 15, W_) +
      Q(L, 0.6, 0.86, 0, 14, '#4a2f1c') +
      [0.12, 0.36, 0.6, 0.82].map(v => Q(R, v, v + 0.1, 7, 15, W2)).join('') +
      Q(L, 0.52, 0.94, -3, 1, st);
    return [s, Math.round((w + d) / 4) + 5, h + 34];
  }
  for (let f = 0; f < fl; f++) {
    const z = f * 19;
    s += [0.16, 0.42, 0.68].map(v => Q(R, v, v + 0.13, z + 7, z + 17, W2)).join('');
    if (f) s += Q(L, 0.68, 0.88, z + 7, z + 17, W_) + Q(L, 0.64, 0.92, z + 17, z + 19, st);
  }
  s += Q(L, 0.68, 0.9, 3, 16, '#4a2f1c') + Q(L, 0.66, 0.92, 16, 18.5, st);
  // the bay out front
  const bx = -w * 0.42,
    by = d + 3,
    B = box((bx - by) * 0.5, (bx + by) * 0.25, w * 0.44, 4, h - 4, a, b, st);
  s += B;
  for (let f = 0; f < fl; f++) {
    const z = f * 19 + 7,
      x0 = (bx - w * 0.3 - (by + 4)) * 0.5,
      y0 = (bx - w * 0.3 + (by + 4)) * 0.25,
      x1 = (bx + w * 0.3 - (by + 4)) * 0.5,
      y1 = (bx + w * 0.3 + (by + 4)) * 0.25;
    s += p_(`M${F1([x0, y0 - z])}L${F1([x1, y1 - z])}L${F1([x1, y1 - z - 10])}L${F1([x0, y0 - z - 10])}Z`, W_);
  }
  // cornice and front steps
  s +=
    box(0, -h, w + 2, d + 2, 4, st, dark(st, 0.8), dark(st, 0.93)) +
    [0, 1, 2]
      .map(k => {
        const y = d + 3 + k * 3,
          z = 5 - k * 2.2,
          x = w * 0.58;
        return box((x - y) * 0.5, (x + y) * 0.25, w * 0.3, 2, Math.max(0.8, z), st, dark(st, 0.8), '#f4efe4');
      })
      .join('');
  return [s, Math.round((w + d) / 4) + 9, h + 22];
};
const town = () =>
  TOWN.map((b, i) => {
    const [a, f, H] = flatv([0, 2, 1, 0, 2, 0, 1, 0, 2, 0, 1, 2][i], i),
      k = 1.12;
    return rise(
      'tw' + i,
      bk(`<g transform="scale(${k})">${ink(a, 2.8)}</g>`, [-52, -H * k - 6, 52, 34]),
      Math.round(f * k),
      H * k,
      { x: b[0], y: b[1] },
    );
  }).join('');
// ----- runway and terminal
const rw = (a, b, w) => {
  const u = k => [mix(RUNWAY_A[0], RUNWAY_B[0], k), mix(RUNWAY_A[1], RUNWAY_B[1], k)],
    A = u(a),
    B = u(b),
    n = [w * 0.7, w * 0.35];
  return `M${A[0] - n[0]} ${A[1] - n[1]}L${B[0] - n[0]} ${B[1] - n[1]}L${B[0] + n[0]} ${B[1] + n[1]}L${A[0] + n[0]} ${A[1] + n[1]}Z`;
};
// a long glass hall under a row of curved roofs, with two jet bridges reaching out to the planes
const term = (() => {
  const P = (a, b, z) => [(a - b) * 0.5, (a + b) * 0.25 - z],
    poly_ = (q, c) => p_('M' + q.map(F1).join('L') + 'Z', c),
    W = 100,
    D = 38,
    H = 26;
  let s = box(0, 0, W, D, H, '#dfeaf0', '#b4c7d2', '#f7fbfd');
  // glass along the front, with thin white frames
  s += poly_([P(-W + 4, D, 3), P(W - 4, D, 3), P(W - 4, D, H), P(-W + 4, D, H)], '#58b4dc');
  for (let a = -W + 20; a < W; a += 20) s += ln(`M${F1(P(a, D, 3))}L${F1(P(a, D, H))}`, '#eef6fa', 2);
  s += poly_([P(W, D - 6, 3), P(W, -D + 6, 3), P(W, -D + 6, H - 6), P(W, D - 6, H - 6)], '#3b8db3');
  // four curved roofs
  for (let k = 0; k < 4; k++) {
    const arc_ = b =>
      Array.from({ length: 9 }, (_, i) => P(-W - 4 + 52 * (k + i / 8), b, H + 20 * Math.sin((i / 8) * PI)));
    s +=
      poly_([...arc_(D + 5), ...arc_(-D - 5).reverse()], k % 2 ? '#ffffff' : '#eef3f6') + poly_(arc_(D + 5), '#8fd0ea');
    s += ln(
      'M' +
        arc_(D + 5)
          .map(F1)
          .join('L'),
      '#d8122f',
      3,
    );
  }
  const bridge_ = a => box(...P(a, D + 14, 0), 6, 15, 17, '#c3ccd3', '#9aa7b0', '#eef3f6');
  return ink(s + bridge_(-56) + bridge_(36), 3.4);
})();
const apron = 'M-262 344L-176 300-52 346-150 397Z';
const apronMarks = ln('M-232 346L-160 384M-196 326L-112 366', '#ffd24a', 2.4);
const windsock = ink(
  ln('M0 0V-44', '#c3ccd3', 3) + p_('M0-46L32-41V-33L0-30Z', '#ff7a2b') + p_('M10-44.500L20-43V-32L10-31Z', '#fff'),
  3,
);
const runwayLights = Array.from({ length: 9 }, (_, i) =>
  [-1, 1]
    .map(d => {
      const [x, y] = runwayPoint(i / 8, d * 21);
      return ci(x, y, 2.6, i % 8 ? '#ffd24a' : '#5cf07a');
    })
    .join(''),
).join('');
BLD = BLD.map(q => ink(q));
const SPRAWL = [];
{
  for (let n = 0; n < 1400 && SPRAWL.length < 74; n++) {
    const x = dice(-820, 1330),
      y = dice(56, 860);
    if (
      !clear(x, y) ||
      SPRAWL.some(q => Math.hypot(q[0] - x, (q[1] - y) * 2) < 74) ||
      FARMS.some(([X, Y, w, h]) => Math.abs(x - X) / (w + 20) + Math.abs(y - Y) / (h + 14) < 1) ||
      TREES.some(q => Math.hypot(q[0] - x, (q[1] - y) * 2) < 44) ||
      LANDMARKS.some(q => Math.hypot(q[0] - x, (q[1] - y) * 2) < 30 + 34 * q[3]) ||
      TOWN.some(q => Math.hypot(q[0] - x, (q[1] - y) * 2) < 60) ||
      LOTS.some(q => Math.hypot(q[0] - x, (q[1] - y) * 2) < 60) ||
      (x > 870 && y > 330)
    )
      continue;
    const j = SPRAWL.length,
      s = mix(0.62, 1.15, clamp((y - 50) / 600));
    {
      const v = flatv([0, 2, 1, 0, 1, 2, 0][j % 7], (j % 14) % 6);
      SPRAWL.push([x, y, s * 1.05, () => bk(ink(v[0], 2.8), [-52, -v[2] - 6, 52, 34]), v[2], v[1]]);
    }
  }
}
const pkC = () =>
  '<g class="pkc">' +
  p_(
    'M-32-44Q-30-62-18-62-16-84 2-84 20-82 20-64 34-62 33-44 25-52 17-46 8-56 0-47-10-56-17-46-25-53-32-44Z',
    '#ffffff',
  ) +
  ln('M-24-46q4 5 8 0M4-47q5 5 9 1', '#cfe2ee', 2) +
  '</g>';
const pkA = [
  () => treeL[0] + pkC(),
  () => treeL[2] + pkC(),
  () => treeL[1] + pkC(),
  () =>
    ink(
      el(0, 0, 38, 15, '#2f8fd8') +
        el(-6, -2, 22, 6, '#7cc7f0') +
        ci(14, -5, 6, '#fff') +
        ci(19, -11, 4, '#fff') +
        p_('M23-12l5 2-5 1z', '#f2803a'),
      3,
    ),
  () =>
    ink(
      rc(-20, -12, 40, 5, 1, '#a8693f') +
        rc(-20, -22, 40, 5, 1, '#c98a5a') +
        ln('M-15-7V2M15-7V2M-15-22V-8M15-22V-8', '#5d707e', 3),
      3,
    ),
  () =>
    ink(
      el(0, 2, 46, 18, '#b9ab8a') +
        el(0, -3, 42, 15, '#efe6d2') +
        el(0, -4, 35, 11.5, '#4bb0dd') +
        rc(-5, -20, 10, 16, 2, '#d8cdb8') +
        el(0, -20, 19, 6, '#efe6d2') +
        el(0, -21, 15, 4, '#7cc7f0') +
        rc(-2.5, -32, 5, 11, 1, '#d8cdb8'),
      3.2,
    ) + ln('M0-32Q-3-50-14-44M0-32Q3-50 14-44M0-32V-54M-14-22Q-24-28-28-10M14-22Q24-28 28-10', '#e9f7ff', 3),
];

// the first station: a platform beside the track, a brick waiting room, and a green roof with a clock
const station = (() => {
  const at_ = (a, b, z) => F1([(a - b) * 0.5, (a + b) * 0.25 - z]),
    quad = (p, c) => p_('M' + p.map(q => at_(...q)).join('L') + 'Z', c),
    wall = (b0, b1, z0, z1, c) =>
      quad(
        [
          [20, b0, z0],
          [20, b1, z0],
          [20, b1, z1],
          [20, b0, z1],
        ],
        c,
      );
  return ink(
    el(0, 3, 46, 21, '#2a4a2f') +
      box(4, 1, 30, 62, 6, '#d8cdb8', '#b9ab8a', '#efe6d2') +
      box(0, -6, 20, 52, 24, '#b5533b', '#8a3a28', '#c9c2b4') +
      [-40, -18, 26, 44].map(b => wall(b - 7, b + 7, 13, 25, '#ffe58a')).join('') +
      wall(-4, 12, 6, 26, '#3a2415') +
      box(2, -30, 30, 62, 4, '#2f8f6a', '#24704f', '#3fae84') +
      box(0, -34, 15, 30, 11, '#2f8f6a', '#24704f', '#4cc095') +
      ci(-9, -41, 6.5, '#fff') +
      ln('M-9-45V-41H-6', INK, 1.8),
    3.4,
  );
})();
const rubbleHeap = ink(
  p_('M-46 6C-44-12-26-16-20-30-8-44 8-40 16-28 26-20 42-14 46 6 20 16-20 16-46 6Z', '#6b5440') +
    p_('M8-38C18-34 28-18 46 6 30 13 14 14 4 14 20-2 18-22 8-38Z', '#57432f') +
    ln('M-30 0L-12-26M-4-6L20-30M10 4L34-10M-22 8L-2-8', '#2f2622', 5) +
    ci(-16, -8, 5, '#8a6a4c') +
    ci(6, -20, 6, '#a08468') +
    ci(24, 2, 5, '#8a6a4c') +
    ci(-32, 4, 4, '#a08468'),
  3.6,
);
// the white bars at each end of a runway
const thresholdBar = (k, o) => {
  const [x, y] = runwayPoint(k, o),
    [u, v] = runwayPoint(k + 0.035, o);
  return `M${x - 1.6} ${y - 0.8}L${u - 1.6} ${v - 0.8}L${u + 1.6} ${v + 0.8}L${x + 1.6} ${y + 0.8}Z`;
};

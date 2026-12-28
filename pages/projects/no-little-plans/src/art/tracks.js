// Elevated track, cut into short pieces so it can be laid one length at a time.

// the track is one flat ribbon: deck, side, ties, two rails
const TRACK_W = 14;
const ribbon_ = (P, from = 0, skip) => {
  const Z = P[P.length >> 1]?.[3] ?? 1; // P: ground points [x, 2y, z]
  const n = P.length;
  if (n < 2) return ['', ''];
  const N = P.map((q, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n - 1, i + 1)],
        m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const z = (P[i][3] ?? 1) / m;
      return [-(b[1] - a[1]) * z, (b[0] - a[0]) * z];
    }),
    o = (k, w, z = 0) => [P[k][0] + N[k][0] * w, (P[k][1] + N[k][1] * w) / 2 - P[k][2] - z],
    L = w => P.map((_, k) => o(k, w)),
    pl = A => 'M' + A.map(F1).join('L');
  let side = '';
  for (const w of [-TRACK_W, TRACK_W]) {
    let run = [];
    const fl = () => {
      if (run.length > 1)
        side +=
          p_(
            pl(run) +
              'L' +
              run
                .slice()
                .reverse()
                .map(q => F1([q[0], q[1] + 8 * Z]))
                .join('L') +
              'Z',
            '#5b3a2c',
          ) + ln(pl(run.map(q => [q[0], q[1] + 8 * Z])), INK, 2.4 * Z);
      run = [];
    };
    P.forEach((_, k) => {
      if (N[k][1] * w > -1 * Z && !(skip && w > 0 && skip(k))) run.push(o(k, w));
      else fl();
    });
    fl();
  }
  const brk = w => {
    let d = '',
      on = 0;
    P.forEach((_, k) => {
      if (skip(k)) {
        on = 0;
        return;
      }
      d += (on ? 'L' : 'M') + F1(o(k, w));
      on = 1;
    });
    return d;
  };
  const cutA = A => A.slice(from);
  let ties = '',
    acc = 0;
  for (let k = 1; k < n; k++) {
    acc += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
    if (acc > 13 * Math.max(0.35, Z)) {
      acc = 0;
      ties += `M${F1(o(k, -10.5))}L${F1(o(k, 10.5))}`;
    }
  }
  return [
    side +
      p_(pl(L(TRACK_W)) + 'L' + L(-TRACK_W).reverse().map(F1).join('L') + 'Z', '#a8714f') +
      (from < n - 1
        ? ln(skip ? brk(TRACK_W) : pl(cutA(L(TRACK_W))), INK, 2.4 * Z) + ln(pl(cutA(L(-TRACK_W))), INK, 2.4 * Z)
        : ''),
    ln(ties, '#6d4634', 3 * Z) +
      ln(pl(L(6.5)), '#5b3a2c', 4.4 * Z) +
      ln(pl(L(-6.5)), '#5b3a2c', 4.4 * Z) +
      ln(pl(L(6.5)), '#e6edf1', 2.4 * Z) +
      ln(pl(L(-6.5)), '#e6edf1', 2.4 * Z),
  ];
};
// Track goes down one length at a time. Each length is its own little picture with a post under it, sorted by how near it is.
const trackPieces = {};
const layPieces = (id, fn, a, b, step) => {
  const n = Math.round((b - a) / step);
  trackPieces[id] = [];
  return Array.from({ length: n }, (_, i) => {
    const q0 = mix(a, b, i / n),
      q1 = mix(a, b, (i + 1) / n),
      md = (q0 + q1) / 2,
      m = fn(md),
      e = 0.8,
      N = Math.max(3, Math.ceil((q1 - q0) / 7)),
      P = Array.from({ length: N + 1 }, (_, k) => fn(mix(q0 - (i ? e : 0), q1 + e, k / N))),
      x = m[0],
      y = m[1] / 2,
      z = m[2],
      w = m[3] ?? 1;
    trackPieces[id].push(md);
    const post =
        z > 10
          ? ink(
              el(0, 0, 9 * w, 4 * w, '#2a4a2f') +
                rc(-4 * w, -z + 4 * w, 8 * w, z - 3 * w, 2, '#7a5140') +
                ln(`M${-10 * w} ${-z + 9 * w}L0 ${-z + 22 * w} ${10 * w} ${-z + 9 * w}`, '#5b3a2c', 3 * w),
              3 * w,
            )
          : Math.hypot(RIVER[nearI(x, y)][0] - x, RIVER[nearI(x, y)][1] - y) < 40
            ? ink(rc(-13, -4, 6, 17, 1, '#7a5140') + rc(7, -8, 6, 17, 1, '#7a5140'), 3) // a low trestle over the water
            : '',
      t = ribbon_(P),
      xs = P.map(p => p[0]),
      ys = P.map(p => p[1] / 2 - p[2]);
    return g(
      id + i,
      bk(post + `<g transform="translate(${-x} ${-y})">${t[0] + t[1]}</g>`, [
        Math.min(...xs) - x - 20,
        Math.min(...ys) - y - 14,
        Math.max(...xs) - x + 20,
        Math.max(8, Math.max(...ys) - y + 20),
      ]),
      { x, y, s: 0, g: y },
    );
  }).join('');
};
const dropPiece = (id, i, t, d = 0.32) => {
  K(id + i, t, d, { s: 1 }, 'back');
};
const stopA = ink(
  rc(-13, -17, 26, 7, 2, '#d8122f') + rc(-9, -12, 5, 12, 1, '#5d707e') + rc(5, -12, 5, 12, 1, '#5d707e'),
  3,
);
const tracks = () =>
  layPieces('tS', d => southAt(d, 1), -1500, 0, 60) +
  layPieces('tG', d => southAt(d, 0), RAMP_FROM, STUB + 16, 60) +
  layPieces('tL', a => onLoop(a / LOOP_R), 0, LAP, 55) +
  layPieces('tN', northAt, 0, NORTH_LEN, 42) +
  layPieces('tW', s => alongPath(FLY.P, FLY.C, s), 0, RUNWAY_S - 6, 46) +
  layPieces('tH', s => alongPath(HAUL.P, HAUL.C, s), 0, HAUL.LF, 46) +
  (() => {
    const q = southAt(STUB + 14);
    return g('bst', `<g transform="translate(0 ${-GROUND_Z})">${stopA}</g>`, {
      x: q[0],
      y: q[1] / 2,
      s: 0,
      g: q[1] / 2 + 30,
    });
  })();

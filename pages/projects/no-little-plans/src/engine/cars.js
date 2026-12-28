// Train cars: solids bent along the track.

function car(S, i, T, route = pos) {
  const len = 54,
    n = 6,
    z0 = 0,
    L = [],
    R = [],
    h = 22,
    w = 11.5;
  let mid;
  const bob = 0;
  for (let k = 0; k <= n; k++) {
    const s = S - (i * CAR_GAP + (len * k) / n) * (route(S)[3] ?? 1),
      a = route(s),
      b = route(s - 2),
      c = route(s + 2),
      dx = c[0] - b[0],
      dy = c[1] - b[1],
      m = Math.hypot(dx, dy) || 1,
      nx = (-dy / m) * w,
      ny = (dx / m) * w;
    const w_ = a[3] ?? 1,
      z = a[2] + z0 + 4 * w_ + bob;
    L.push([a[0] + nx * w_, a[1] + ny * w_, z, w_]);
    R.push([a[0] - nx * w_, a[1] - ny * w_, z, w_]);
    if (k === 3) mid = { a, z, t: [dx / m, dy / m], w: w_ };
  }
  const P = (q, z) => `${f1(q[0])} ${f1(q[1] / 2 - q[2] - z * (q[3] ?? 1))}`,
    strip = (A, lo, hi, f) =>
      p_(
        'M' +
          A.map(q => P(q, lo)).join('L') +
          'L' +
          A.slice()
            .reverse()
            .map(q => P(q, hi))
            .join('L') +
          'Z',
        f,
      );
  const near = L[3][1] > R[3][1] ? L : R,
    far = near === L ? R : L,
    end = (k, f) => p_(`M${P(L[k], 0)}L${P(R[k], 0)}L${P(R[k], h)}L${P(L[k], h)}Z`, f),
    fr = L[0][1] + R[0][1] > L[n][1] + R[n][1] ? 0 : n;
  let s = '';
  const wg = clamp((T - wingsT) / 0.5) * (T < landedT + 0.1 ? 1 : 1 - clamp((T - landedT - 0.1) / 0.4));
  if (wg > 0 && i !== 1) {
    const q = mid.a,
      [tx, ty] = mid.t,
      B = EASE.back(wg) * (i ? 46 : 104),
      z = mid.z + 9,
      pt = (f, o, dz) => `${f1(q[0] + tx * f - ty * o)} ${f1((q[1] + ty * f + tx * o) / 2 - z - dz)}`;
    for (const d of tx > 0 ? [-1, 1] : [1, -1])
      s +=
        p_(`M${pt(20, 0, 0)}L${pt(-16, B * d, 14)}L${pt(-34, B * d, 14)}L${pt(-20, 0, 0)}Z`, '#b8102a') +
        p_(`M${pt(20, 0, 4)}L${pt(-16, B * d, 18)}L${pt(-34, B * d, 18)}L${pt(-20, 0, 4)}Z`, '#ee3049');
  }
  s +=
    strip(far, 0, h, '#8fa1ae') + end(n - fr, '#8fa1ae') + strip(near, 0, h, '#c9d6de') + strip(near, 2, 6, '#2f8fd0');
  for (let k = 0; k < n; k++) {
    const a = near[k],
      b = near[k + 1],
      q = f => [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f), a[3]];
    s += strip([q(0.18), q(0.82)], 11, 20, '#24405a');
  }
  s +=
    end(fr, '#aebfca') +
    (fr === 0 && !i
      ? (() => {
          const q = f => [mix(L[0][0], R[0][0], f), mix(L[0][1], R[0][1], f), L[0][2]];
          return (
            strip([q(0.15), q(0.85)], 11, 20, '#24405a') +
            strip([q(0.1), q(0.28)], 3, 8, '#ffe58a') +
            strip([q(0.72), q(0.9)], 3, 8, '#ffe58a')
          );
        })()
      : '');
  if (!i && fr === 0 && T > plowT) {
    const f = q => [q[0] + mid.t[0] * 12, q[1] + mid.t[1] * 12, q[2]];
    s += p_(
      `M${P(L[0], -2)}L${P(f(L[0]), -4)}L${P(f(R[0]), -4)}L${P(R[0], -2)}L${P(R[0], 13)}L${P(f(R[0]), 9)}L${P(f(L[0]), 9)}L${P(L[0], 13)}Z`,
      '#ff8a2b',
    );
  }
  s +=
    p_(
      'M' +
        L.map(q => P(q, h)).join('L') +
        'L' +
        R.slice()
          .reverse()
          .map(q => P(q, h))
          .join('L') +
        'Z',
      '#eef4f7',
    ) +
    ln('M' + L.map((q, k) => P([(q[0] + R[k][0]) / 2, (q[1] + R[k][1]) / 2, q[2]], h)).join('L'), '#c1ced6', 5 * mid.w);
  if (route === pos)
    for (const q of loads) {
      const full = clamp((T - q.from) / (q.full - q.from)) * (1 - clamp((T - q.dump - i * 0.35) / 0.3));
      if (full <= 0) continue;
      for (let k = 0; k < n; k++) {
        const at_ = f =>
            P([mix(L[k][0], R[k][0], f), mix(L[k][1], R[k][1], f), L[k][2]], h + 3)
              .split(' ')
              .map(Number),
          [x, y] = at_(0.5),
          b = (5 + 6 * full) * (k ? 1 : 0.8);
        s += ci(...at_(0.2), b * 0.7, '#6b5440') + ci(...at_(0.8), b * 0.7, '#3a3230');
        s +=
          ci(x, y - 5 * full, b, ['#5a4a3c', '#8a6a4c', '#6b5440'][k % 3]) +
          ci(x + 4, y - 9 * full, b * 0.55, '#a08468');
      }
    }
  return { s: ink(s, 3 * mid.w), x: mid.a[0], y: mid.a[1] / 2, z: mid.z, dx: mid.t[0] };
}

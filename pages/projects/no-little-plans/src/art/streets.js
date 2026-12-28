// The street grid, the burned ground and the snow cover.

// each street is solid through town and breaks into fainter lengths as it leaves
const fadeAt = ([x, y]) => clamp((0.97 - Math.hypot(x - 480, (y - 385) * 2) / 900) / 0.41);
const street = STREETS.map(([ax, v], i) => {
  const [lo, hi] = ax ? STREET_ENDS_B[i - STREETS_A.length] : STREET_ENDS_A[i],
    at_ = q => (ax ? gridPoint(mix(lo, hi, q), v) : gridPoint(v, mix(lo, hi, q))),
    N = 24,
    runs = [];
  for (let k = 0; k < N; k++) {
    const o = Math.round(fadeAt(at_((k + 0.5) / N)) * 6) / 6,
      last = runs[runs.length - 1];
    if (last && last.o === o) last.b = (k + 1) / N;
    else runs.push({ o, a: k / N, b: (k + 1) / N });
  }
  const line = (c, w) =>
    runs
      .filter(q => q.o)
      .map(
        q =>
          `<path d="M${F1(at_(q.a))}L${F1(at_(q.b))}" stroke="${c}" stroke-width="${w}" stroke-opacity="${q.o.toFixed(2)}" fill="none"/>`,
      )
      .join('');
  return g('st' + i, line('#cfdbe4', 19) + line('#5c6771', 13) + line('#7b8791', 1.5), { o: 0 });
}).join('');
const snowG =
  g(
    'char',
    p_(LAND, '#43382f') +
      [
        [150, 410],
        [300, 330],
        [420, 470],
        [560, 300],
        [620, 480],
        [760, 430],
        [520, 590],
        [860, 410],
      ]
        .map(([x, y]) => el(x, y, 46, 18, '#5a4a3c'))
        .join(''),
    { o: 0 },
  ) +
  [
    [520, 512],
    [585, 488],
    [648, 452],
    [712, 432],
    [770, 446],
    [820, 376],
    [610, 262],
  ]
    .map(([x, y], i) => g('ash' + i, el(0, 0, 34, 14, '#4a3d32') + el(6, -2, 16, 6, '#6b5a4b'), { x, y, s: 0 }))
    .join('') +
  Array.from({ length: 34 }, (_, i) => {
    const [x, y] = gridPoint(rnd(-1.4, 0.9), rnd(-1.25, 1.25));
    return g('cb' + i, el(0, 0, 86, 39, '#e4eff6') + el(-4, -3, 78, 34, '#f3f9fc'), { x, y, s: 0 });
  }).join('') +
  g(
    'cov',
    p_(LAND, '#eef6fb') +
      [
        [200, 380],
        [360, 300],
        [640, 300],
        [820, 400],
        [700, 500],
        [420, 560],
        [560, 420],
      ]
        .map(([x, y]) => el(x, y, 70, 20, '#ffffff'))
        .join('') +
      [
        [260, 340],
        [740, 350],
        [600, 540],
        [330, 560],
      ]
        .map(([x, y]) => el(x, y, 44, 12, '#dbe8f1'))
        .join(''),
    { o: 0 },
  ) +
  street +
  '<g id="cars"></g>';

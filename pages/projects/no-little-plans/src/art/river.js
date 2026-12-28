// The river: one ribbon that narrows to nothing at the horizon.

// ----- river
// ----- river: one ribbon, narrow at the horizon, widening until it opens into the lake
const spl = (P, n) => {
  const o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i],
      b = P[i],
      c = P[i + 1],
      d = P[i + 2] || c;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      o.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
        ),
      );
    }
  }
  o.push(P[P.length - 1]);
  return o;
};
const RIVER = spl(
  [
    [-52, -34],
    [-54, -14],
    [-34, -5],
    [-8, 3],
    [-40, 13],
    [-104, 25],
    [-122, 40],
    [-78, 58],
    [-40, 82],
    [-62, 112],
    [-74, 140],
    [-44, 166],
    [4, 186],
    [66, 204],
    [128, 228],
    [170, 266],
    [186, 314],
    [186, 360],
    [190, 410],
    [214, 460],
    [266, 500],
    [330, 526],
    [400, 537],
    [470, 541],
    [548, 560],
    [612, 598],
    [668, 650],
  ],
  12,
);
const RIVER_N = RIVER.length;
const ribbon = e => {
  const L = [],
    Q = [];
  RIVER.forEach((p, i) => {
    const a = RIVER[Math.max(0, i - 1)],
      b = RIVER[Math.min(RIVER_N - 1, i + 1)],
      m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      q = i / (RIVER_N - 1),
      far_ = clamp((p[1] + 14) / 300),
      w = mix(1.6, 23, Math.pow(far_, 0.85)) + Math.max(0, q - 0.93) * 470 + e * mix(0.12, 1, Math.min(1, far_ * 1.25)),
      nx = (-(b[1] - a[1]) / m) * w,
      ny = ((b[0] - a[0]) / m) * w;
    L.push([p[0] + nx, p[1] + ny]);
    Q.push([p[0] - nx, p[1] - ny]);
  });
  return 'M' + L.concat(Q.reverse()).map(F1).join('L') + 'Z';
};
const poly = P => 'M' + P.map(F1).join('L');
const RIV = poly(RIVER);
const nearI = (x, y) =>
  RIVER.reduce(
    (b, p, i) => {
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
      return d < b[1] ? [i, d] : b;
    },
    [0, 1e9],
  )[0];
const DYE_POINT = nearI(186, 384);
const two = (i, c, w) => ln(poly(RIVER.slice(i)), c, w, dash) + ln(poly(RIVER.slice(0, i + 1).reverse()), c, w, dash);
const farK = y => mix(0.12, 1, Math.pow(clamp((y + 14) / 270), 0.85));
const riv =
  `<path id="rivp" d="${RIV}" fill="none"/><clipPath id="rvb"><path d="${ribbon(8)}"/></clipPath><clipPath id="rvi"><path d="${ribbon(5)}"/></clipPath><clipPath id="rvw"><path d="${ribbon(0)}"/></clipPath>` +
  '<g clip-path="url(#top)"><g clip-path="url(#rvb)">' +
  g('bank', ln(RIV, INK, 150, dash), { p: 0 }) +
  '</g><g clip-path="url(#rvi)">' +
  g('bnk2', ln(RIV, '#6b4426', 150, dash), { p: 0 }) +
  '</g></g>' +
  '<clipPath id="wcl"><path d="' +
  LAND +
  '"/><rect x="-3000" y="330" width="7000" height="2400"/></clipPath><g clip-path="url(#wcl)"><g clip-path="url(#rvw)">' +
  g('water', ln(RIV, '#2f8fd8', 150, dash), { p: 0 }) +
  '<g clip-path="url(#top)">' +
  g('green', two(DYE_POINT, '#14c458', 150), { p: 0 }) +
  '</g>' +
  g('licm', `<path d="${ribbon(2)}" fill="#dff0f8"/>`, { o: 0 }) +
  '<g clip-path="url(#top)">' +
  g('ice', ln(RIV, '#e3f3fb', 150) + ln(RIV, '#ffffff', 5, 'stroke-dasharray="30 46"'), { o: 0 }) +
  '</g>' +
  g(
    'flow',
    `<path id="flowp" d="${poly(RIVER.filter(p => p[1] > 60))}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="26 40"/><path id="flowq" d="${poly(RIVER.filter(p => p[1] > 60).map((p, i) => [p[0] + 7 * clamp((p[1] - 20) / 260), p[1] + 9 * clamp((p[1] - 20) / 260)]))}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 60"/>`,
    { o: 0 },
  ) +
  '</g></g>' +
  // the dye fans out into the lake
  g('plG', el(664, 636, 165, 78, 'url(#gg)'), { o: 0 }) +
  '<g id="shm"></g>';
const brTow = (x, y) =>
  rc(x - 7, y - 30, 14, 32, 2, '#a90d23') +
  rc(x - 7, y - 30, 8, 32, 1, '#d8122f') +
  p_(`M${x - 9} ${y - 29}L${x} ${y - 40}L${x + 9} ${y - 29}Z`, '#5b2a20') +
  rc(x - 3, y - 22, 5, 7, 1, '#ffe8a0');

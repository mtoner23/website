// The corn at every size, the popcorn and the bare cob.

// ----- the corn: one kernel, then one ridiculous cob, then (only if everything else is right) popcorn
const COB_H = 236;
const cobW = z => 46 * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, z - 34) / (COB_H - 26), 2.3)));
const popcornArt = (R, c) => {
  const d = c === '#c9772b' ? '#9c5517' : '#f09a1c',
    h = c === '#c9772b' ? '#eab068' : '#fff0b0';
  return (
    ink(ci(-R * 0.5, R * 0.15, R * 0.62, d) + ci(R * 0.52, R * 0.12, R * 0.6, c) + ci(0, -R * 0.38, R * 0.68, c), 2.4) +
    ci(-R * 0.18, -R * 0.5, R * 0.3, h) +
    ci(R * 0.42, -R * 0.05, R * 0.2, h)
  );
};
const POP_COLORS = ['#ffb938', '#c9772b'];
const kern = f => {
  let s = '';
  for (let r = 0, z = 16; z < COB_H - 6; z += 12.4, r++) {
    const w = cobW(z);
    for (let k = 0; k < 7; k++) {
      const a = (k - 3 + (r % 2 ? 0.25 : -0.25)) * 0.42;
      if (Math.abs(a) > 1.45) continue;
      s += f(w * Math.sin(a) * 1.02, -z, Math.max(2.2, w * 0.235 * Math.cos(a)), 6.6, k, r);
    }
  }
  return s;
};
const cobShape =
  'M-46-20' +
  Array.from({ length: 20 }, (_, i) => {
    const z = 20 + (i * (COB_H - 20)) / 19;
    return `L${(-cobW(z) - 1).toFixed(1)}-${z.toFixed(1)}`;
  }).join('') +
  Array.from({ length: 20 }, (_, i) => {
    const z = COB_H - (i * (COB_H - 20)) / 19;
    return `L${(cobW(z) + 1).toFixed(1)}-${z.toFixed(1)}`;
  }).join('') +
  'Q40 10 0 12T-46-20Z';
const cobArt =
  ink(p_(cobShape, '#e09a12')) +
  kern(
    (x, y, a, b, k, r) =>
      el(x.toFixed(1), y.toFixed(1), a.toFixed(1), b, k > 4 ? '#f0b01c' : k < 2 ? '#ffe25a' : '#ffd21f') +
      (a > 6 ? el((x - a * 0.3).toFixed(1), (y - 2.4).toFixed(1), (a * 0.3).toFixed(1), 1.8, '#fff3a8') : ''),
  );
const husk =
  ink(
    p_('M-30 8C-86-10-104-74-92-128-66-98-44-70-26-14Z', '#5fae24') +
      p_('M30 8C86-10 100-66 96-112 68-90 44-66 26-14Z', '#4d9420') +
      p_('M-40 6C-64-26-56-80-34-108-16-70-8-34 0 10Z', '#7cc93a') +
      p_('M40 6C60-26 54-70 36-96 16-66 8-34 0 12Z', '#6db82a'),
  ) + ln('M-84-108Q-66-50-32-6M84-94Q66-48 34-6M-34-92Q-30-40-14 0M34-80Q30-36 14 0', '#3f7d18', 2.4);
const silk = ln('M-6-232C-14-252-26-250-30-262M0-234C0-256-8-262-4-276M5-233C12-252 22-250 26-266', '#b8782a', 5);
const cface =
  g(
    'cey',
    ci(-15, -156, 12, '#fff') +
      ci(15, -156, 12, '#fff') +
      ci(-12, -155, 5.6, INK) +
      ci(18, -155, 5.6, INK) +
      ci(-14, -158, 1.9, '#fff') +
      ci(16, -158, 1.9, '#fff'),
    { y: 0 },
  ) +
  g('cmo', ln('M-9-134Q0-125 10-134', INK, 3.4), {}) +
  g('cmo2', el(1, -131, 6, 8, INK), { s: 0 });
const toast =
  kern((x, y, a, b, k, r) =>
    (k * 5 + r * 3) % 4 < 3
      ? el(x.toFixed(1), y.toFixed(1), a.toFixed(1), b, ['#8a4a18cc', '#b56a1ecc', '#6b3712cc'][(k + r) % 3])
      : '',
  ) +
  p_('M-30 8C-86-10-104-74-92-128-66-98-44-70-26-14Z', '#3a2a1ccc') +
  p_('M30 8C86-10 100-66 96-112 68-90 44-66 26-14Z', '#33251acc');
let cornSeed = 77;
const cornDice = (a = 0, b = 1) => {
  cornSeed = (cornSeed * 48271) % 2147483647;
  return a + ((b - a) * cornSeed) / 2147483647;
};
// what is left once it has popped: a bare cob that folds in the middle, and a heap of popcorn
const cobBit = (a, b) => {
  const L = [],
    R = [];
  for (let i = 0; i <= 12; i++) {
    const z = mix(a, b, i / 12),
      w = z < 20 ? 46 : cobW(z);
    L.push([-w * 0.8, -(z - a)]);
    R.unshift([w * 0.8, -(z - a)]);
  }
  let q = p_('M' + L.concat(R).map(F1).join('L') + 'Z', '#ead2a0');
  for (let z = a + 9, r = 0; z < b - 6; z += 12.4, r++) {
    const w = cobW(Math.max(20, z)) * 0.8;
    for (let k = 0; k < 6; k++) {
      const f = (k - 2.5 + (r % 2 ? 0.25 : -0.25)) * 0.42;
      if (Math.abs(f) > 1.2) continue;
      q += el(
        (w * Math.sin(f) * 1.02).toFixed(1),
        (-(z - a)).toFixed(1),
        (w * 0.16 * Math.cos(f)).toFixed(1),
        3.6,
        k > 3 ? '#c49b5c' : '#d3ac6c',
      );
    }
  }
  return q;
};
const face2 = ln('M-23-52l14 14m0-14l-14 14M9-52l14 14m0-14l-14 14', INK, 4) + ln('M-10-20q5-6 10 0t10 0', INK, 3.4);
const popPile = (() => {
  const P = [];
  for (let i = 0; i < 128; i++) {
    const a = cornDice(0, 2 * PI),
      r = Math.sqrt(cornDice());
    P.push([
      Math.cos(a) * r * 140,
      Math.sin(a) * r * 60 + 12 - (1 - r) * 30,
      cornDice(12, 18),
      POP_COLORS[i % 3 === 1 ? 1 : 0],
      Math.sin(a) * r * 60,
    ]);
  }
  return P.sort((a, b) => a[4] - b[4])
    .map(
      q =>
        `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) rotate(${cornDice(0, 360).toFixed()})">${popcornArt(q[2], q[3])}</g>`,
    )
    .join('');
})();
const teasers = [
  [-26, -70],
  [20, -104],
  [-8, -196],
  [30, -60],
  [-30, -128],
  [8, -214],
  [26, -168],
]
  .map(([x, y], i) => g('tz' + i, popcornArt(12, POP_COLORS[i % 2]), { x, y, s: 0 }))
  .join('');
const sproutA =
  ink(el(0, 0, 26, 9, '#6b4426') + el(-4, -3, 16, 5, '#8a5a34'), 3) +
  ink(
    p_('M0-4C-4-20-24-26-34-20-28-6-12-2 0-2ZM0-6C2-26 20-34 32-28 28-12 12-4 0-2Z', '#7cc93a') +
      ln('M0-2V-16', '#5fae24', 5),
    3,
  ) +
  ink(p_('M-8-14C-12-30-4-38 0-38S12-30 8-14Q0-8-8-14Z', '#ffd21f'), 3) +
  ci(-3, -25, 2, INK) +
  ci(4, -25, 2, INK);
const cornNode = () =>
  g(
    'corn',
    el(0, 6, 92, 34, '#2a4a2f44') +
      g('cspr', sproutA, { s: 0 }) +
      g(
        'ccob',
        bk(husk + cobArt + silk, [-112, -284, 112, 22], 3) +
          g('ctst', bk(toast, [-112, -250, 112, 22], 3), { o: 0 }) +
          cface +
          teasers +
          g(
            'cold',
            ink(
              p_(
                'M-40-176C-38-214-22-246 0-248 24-246 40-212 42-174 30-184 26-168 14-178 4-160-6-182-18-168-26-184-40-176Z',
                '#fff',
              ),
              3,
            ),
            { s: 0 },
          ),
        { s: 0 },
      ) +
      g(
        'ccore',
        bk(ink(cobBit(0, 112)), [-54, -120, 54, 20], 3) +
          g('cup', bk(ink(cobBit(112, COB_H)) + face2, [-52, -136, 52, 14], 3), { y: -112 }),
        { s: 0 },
      ) +
      g('cpop', bk(popPile, [-164, -100, 164, 96], 3), { s: 0 }),
    { x: LOOP.x, y: LOOP.y, g: LOOP.y },
  );
const cornIcon = () => STKG.stk0; // one stalk out of the fields

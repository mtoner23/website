// The lake, the ground, the bluff, fields, trees and swamp.

// ----- the land: runs off every side of the page, with a hand-drawn shoreline
let diceSeed = 91;
const dice = (a = 0, b = 1) => {
  diceSeed = (diceSeed * 48271) % 2147483647;
  return a + ((b - a) * diceSeed) / 2147483647;
}; // its own dice, so the rest of the scenery stays put
let tuft = '';
for (let i = 0; i < 130; i++) {
  const a = rnd(-1.46, 0.96),
    b = rnd(-1.31, 1.3),
    x = 500 + (a - b) * 235,
    y = 420 + (a + b) * 117.5;
  tuft += ln(`M${x.toFixed()} ${y.toFixed()}l-3-6m3 6l0-8m0 8l3-6`, i % 3 ? '#6aa81f' : '#c3e34a', 2);
}
const SLINE = curve(SHORE);
const FOOT = SHORE.map(q => [q[0], q[1] + q[2]]);
const FLINE = curve(FOOT);
const pen = (dy = 0) => curve([...PENINSULA, PENINSULA[0]].map(q => [q[0], q[1] + dy])) + 'Z';
const LAND0 = SLINE + curve(HORIZON, 'L') + 'L-2700 2650Z';
const BEACH = curve(SHORE.slice(8, 16));
const LAND = LAND0;
const cliff = (top, bot, c, d) => {
  let s = p_(
    curve(top) + curve(bot.slice().reverse(), 'L') + 'Z',
    c,
    `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`,
  );
  for (let i = 0; i < top.length - 1; i++) {
    const L = Math.hypot(top[i + 1][0] - top[i][0], top[i + 1][1] - top[i][1]),
      n = Math.min(22, Math.max(1, Math.round(L / 30)));
    for (let k = 0; k < n; k++) {
      const q = (k + 0.5) / n,
        x = mix(top[i][0], top[i + 1][0], q),
        y = mix(top[i][1], top[i + 1][1], q),
        h = mix(bot[i][1] - top[i][1], bot[i + 1][1] - top[i + 1][1], q);
      if (h < 9) continue;
      const j = dice(-5, 5);
      if ((k + i) % 3 === 0)
        s += p_(
          `M${x - 9} ${y + h * 0.16}Q${x - 6 + j} ${y + h * 0.5} ${x - 8} ${y + h * 0.9}H${x + 9}Q${x + 5 + j} ${y + h * 0.5} ${x + 9} ${y + h * 0.16}Z`,
          d,
        );
      s += ln(`M${x} ${y + h * 0.12}q${j} ${h * 0.3} ${j * 0.3} ${h * (0.5 + dice(0, 0.32))}`, INK, 1.7);
    }
  }
  return s;
};
const PLAT = curve(BLUFF_EDGE) + curve(HORIZON.slice(6), 'L') + 'Z';
const LFOOT = BLUFF_EDGE.map(q => [q[0], q[1] + q[2]]);
const blob = (x, y, w, f) => {
  const P = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 8) * 2 * PI,
      k = i === 8 ? 1 : dice(0.82, 1.15);
    return [x + Math.cos(a) * w * k, y + Math.sin(a) * w * 0.36 * k];
  });
  P[8] = P[0];
  return p_(curve(P) + 'Z', f);
};
const inCity = (x, y) => {
  const u = (x - 500) / 235,
    v = (y - 420) / 117.5,
    a = (u + v) / 2,
    b = (v - u) / 2;
  return a > -1.62 && a < 1.1 && Math.abs(b) < 1.5;
};
const onLand = (x, y) => {
  for (let i = 0; i < SHORE.length - 1; i++) {
    const a = SHORE[i],
      b = SHORE[i + 1];
    if (y <= a[1] && y >= b[1]) return x < mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)) - 26;
  }
  return y > 22;
};
const lipAt = x => {
  for (let i = 0; i < BLUFF_EDGE.length - 1; i++)
    if (x >= BLUFF_EDGE[i][0] && x <= BLUFF_EDGE[i + 1][0]) {
      const q = (x - BLUFF_EDGE[i][0]) / (BLUFF_EDGE[i + 1][0] - BLUFF_EDGE[i][0]);
      return [mix(BLUFF_EDGE[i][1], BLUFF_EDGE[i + 1][1], q), mix(LFOOT[i][1], LFOOT[i + 1][1], q)];
    }
  return [0, 0];
};
const clear = (x, y) => {
  if (nearTracks(x, y)) return false;
  const l = lipAt(x);
  return onLand(x, y) && !inCity(x, y) && !(y > l[0] - 6 && y < l[1] + 8) && !(x > -90 && x < 110 && y > 10 && y < 300);
};
let far = '';
let wild = '';
for (let i = 0; i < 460; i++) {
  const x = dice(-1500, 1650),
    y = dice(40, 1300);
  if (clear(x, y))
    far +=
      i % 7
        ? ln(`M${x.toFixed()} ${y.toFixed()}l-3-6m3 6l0-8m0 8l3-6`, i % 3 ? '#6aa81f' : '#c3e34a', 2)
        : ln(`M${x.toFixed()} ${y.toFixed()}q8-5 17-1`, '#5c961b', 2.4);
}
for (const [X, Y, w] of [
  [-330, 610, 95],
  [1090, 215, 80],
  [-760, 330, 150],
  [-60, 860, 90],
  [590, 62, 60],
  [-1050, 700, 190],
  [-250, 70, 70],
])
  for (let i = 0; i < w * 0.9; i++) {
    const a = dice(0, 2 * PI),
      r = Math.sqrt(dice()) * w,
      x = X + Math.cos(a) * r,
      y = Y + Math.sin(a) * r * 0.4;
    if (clear(x, y))
      wild += ci(x.toFixed(), y.toFixed(), dice(1.6, 3.4).toFixed(1), ['#fff', '#fff', '#ffd9ec', '#fff3a0'][i % 4]);
  }
const STALKS = [];
const FLD = FARMS.map(() => '');
FARMS.forEach(([X, Y, w, h], f) => {
  FLD[f] += p_(
    `M${X - w} ${Y}L${X + 10} ${Y - h}L${X + w} ${Y}L${X - 10} ${Y + h}Z`,
    '#a9793f',
    `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`,
  );
  const n = h < 60 ? [7, 5] : [8, 6];
  for (let k = 0; k < n[0]; k++) {
    const u = (k + 0.5) / n[0];
    FLD[f] += ln(
      `M${X - w + (w + 10) * u + 8} ${Y - h * u + 4}L${X - 10 + (w + 10) * u - 8} ${Y + h - h * u - 4}`,
      '#8f602e',
      4,
    );
    for (let j = 0; j < n[1]; j++) {
      const v = (j + 0.5) / n[1];
      STALKS.push([
        X - w + (w + 10) * u + (w - 10) * v + dice(-3, 3),
        Y - h * u + h * v,
        (h < 60 ? 0.72 : 1) * dice(0.9, 1.12),
        f,
        (k * 5 + j * 3 + f) % 17 === 4 ? 1 : 0,
      ]);
    }
  }
});
STALKS.sort((a, b) => a[1] - b[1]);
// one tall stalk with two fat cobs. Now and then a cob looks back.
const cobs = (x, y, a, face) =>
  `<g transform="translate(${x} ${y}) rotate(${a})">${ink(el(0, -9, 6, 11, '#ffd21f') + p_('M-8 3C-10-6-6-8-1 1 2-9 9-7 8 3 4 8-4 8-8 3Z', '#6db82a'), 2.6) + ln('M-3-15v9M1-17v10', '#e8a51a', 1.4) + (face ? ci(-2, -11, 2.3, '#fff') + ci(3.4, -11, 2.3, '#fff') + ci(-1.5, -11, 1.1, INK) + ci(3.9, -11, 1.1, INK) : '')}</g>`;
const stalk = face =>
  ink(
    ln('M0 2V-50', '#4d8f1c', 5) +
      p_(
        'M0-10C-14-24-22-20-25-8-16-14-8-10 0-2ZM0-22C14-38 24-33 26-20 16-26 8-22 0-13ZM0-34C-12-48-20-44-23-34-14-38-7-34 0-26Z',
        '#6db82a',
      ) +
      ln('M0-48L-6-61M0-48V-64M0-48L6-61', '#e0b04a', 2.6),
    3,
  ) +
  cobs(-7, -22, -24, face) +
  cobs(8, -34, 22, 0);
const STKG = {
  stk0: stalk(0),
  stk1: stalk(1),
  stkS: `${p_('M-26-12Q-20-26-6-22 2-26 8-34 20-42 27-22 16-28 8-24 0-22-4-14-18-22-26-12ZM-9-60Q0-72 9-60 4-54 0-56-4-54-9-60Z', '#fff')}`,
  stkP: ink(
    [
      [-10, -20],
      [9, -34],
      [-3, -46],
      [6, -14],
      [0, -30],
    ]
      .map(
        ([x, y], i) => ci(x - 5, y + 1, 6, '#ffd46b') + ci(x + 5, y + 2, 6, '#ffc23d') + ci(x, y - 5, 6.5, '#fff0a8'),
      )
      .join(''),
    2.8,
  ),
};
const crop = (id, f) =>
  STALKS.filter(q => q[3] === f)
    .map(
      q =>
        `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) scale(${q[2].toFixed(2)})">${STKG[id || 'stk' + q[4]]}</g>`,
    )
    .join('');
// one field: bare rows and corn, then the same crop popped, then under snow. Each grows from its own middle
const fields = () =>
  FARMS.map(([X, Y, w, h], f) => {
    const b = [X - w - 8, Y - h - 62, X + w + 8, Y + h + 8],
      I = `<g transform="translate(${-X} ${-Y})">`;
    return g(
      'fm' + f,
      I +
        bk(FLD[f] + crop('', f), b) +
        g('fp' + f, bk(crop('stkP', f), b), { o: 0 }) +
        g('fv' + f, bk(crop('stkS', f), b), { o: 0 }) +
        '</g>',
      { x: X, y: Y, s: 0 },
    );
  }).join('');
const BL_ = [
  [-420, 360, 190],
  [60, 760, 170],
  [860, 140, 150],
  [-900, 520, 300],
  [1180, 120, 120],
];
const bog = k => {
  const P = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14) * 2 * PI,
      c = Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)),
      z = ((i === 14 ? 1 : dice(0.95, 1.07)) * k) / Math.pow(c, 0.75);
    return [440 + Math.cos(a) * 690 * z, 392 + Math.sin(a) * 345 * z];
  });
  P[14] = P[0];
  return curve(P) + 'Z';
};
const BOG = bog(1.03);
const BOG2 = bog(0.96);
const water =
  p_('M-2700 24H4000V2700H-2700Z', '#2f8fd8') +
  p_('M900 24H4000V60Q2200 76 900 60Z', '#5bb0e6') +
  ln('M900 24H4000', INK, 2.5);
const foam =
  ln(FLINE, '#ffffff', 66) +
  merge(
    (() => {
      let s = '';
      for (let i = 0; i < FOOT.length - 1; i++) {
        const a = FOOT[i],
          b = FOOT[i + 1],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (a[1] > 1500) continue;
        for (let k = 0; k < L / 8; k++) {
          const q = dice(),
            d = dice(20, 36),
            nx = (b[1] - a[1]) / L,
            ny = -(b[0] - a[0]) / L;
          s += ci(
            (mix(a[0], b[0], q) - nx * d).toFixed(1),
            (mix(a[1], b[1], q) - ny * d).toFixed(1),
            (dice(1.5, 5) * (d / 30)).toFixed(1),
            '#2f8fd8',
          );
        }
      }
      return s;
    })(),
  );
const isle = `<g transform="translate(1345 330)">${ink(p_('M-74 6Q-50-20-14-22 8-46 40-22 66-14 76 6 0 26-74 6Z', '#e9cf95') + p_('M-60 0Q-40-18-12-20 8-42 38-20 20-12-8-10-36-8-60 0Z', '#9ccc1f') + ln('M-30-14V-34', '#7a4a2a', 5) + ci(-38, -42, 11, '#3f9a3a') + ci(-24, -46, 13, '#4fae46') + ci(16, -34, 9, '#4fae46') + rc(14, -28, 4, 10, 1, '#7a4a2a'), 4)}</g>`;
const lake =
  water +
  isle +
  g(
    'icv',
    `<g transform="translate(1345 330)">${p_('M-66 3Q-46-20-14-22 8-46 40-22 62-14 68 4 40 10 0 6-40 8-66 3Z', '#eef6fb') + ci(-38, -45, 9.5, '#fff') + ci(-24, -50, 11, '#fff') + ci(16, -37, 7.5, '#fff')}</g>`,
    { o: 0 },
  ) +
  '<g id="wav"></g>' +
  g(
    'lice',
    p_('M-2700 24H4000V2700H-2700Z', '#dff0f8') +
      ln(
        'M600 668L690 640 740 660M860 560L900 520 960 530M720 600L790 610M1150 520L1230 480 1300 500M980 700L1100 660 1160 690M1350 330L1430 310',
        '#b5d8e8',
        3,
      ),
    { o: 0 },
  ) +
  foam +
  ln(BEACH, INK, 43) +
  ln(BEACH, '#f0d9a0', 38) +
  '<radialGradient id="gg"><stop offset=".25" stop-color="#14c458"/><stop offset="1" stop-color="#14c458" stop-opacity="0"/></radialGradient>';
const slab =
  g(
    'penB',
    '<g transform="translate(-1036 -396)">' +
      ln(pen(9), '#ffffff', 30) +
      p_(pen(11), '#8a6a4c', `stroke="${INK}" stroke-width="3"`) +
      ln('M940 588v8M1000 573v9M1050 550v9M1110 523v9M1170 503v8M1212 494v8', INK, 1.6) +
      p_(pen(), '#96cf1f', `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"`) +
      '</g>',
    { x: 1036, y: 396, s: 0 },
  ) +
  cliff(SHORE, FOOT, '#a9713f', '#8f5a34') +
  p_(LAND0, '#96cf1f', `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"`) +
  '<g clip-path="url(#top)">' +
  ln(SLINE, '#7da616', 30) +
  BL_.map(q => blob(...q, '#a6dc36')).join('') +
  merge(far) +
  merge(wild) +
  '</g>' +
  '<g clip-path="url(#top)">' +
  p_(BOG, '#7f9a2c') +
  p_(BOG2, '#8a9446') +
  [
    [300, 330, 150],
    [620, 420, 170],
    [800, 300, 110],
  ]
    .map(q => blob(...q, '#969f55'))
    .join('') +
  g(
    'gr',
    p_(BOG, '#96cf1f') +
      ln(SLINE, '#7da616', 30) +
      [
        [300, 330, 170],
        [620, 420, 190],
      ]
        .map(q => blob(...q, '#a6dc36'))
        .join('') +
      merge(tuft),
    { o: 0 },
  ) +
  '</g>' +
  p_(PLAT, '#8dc61d') +
  [
    [-500, 90, 120],
    [-900, 130, 170],
  ]
    .map(q => blob(...q, '#a0d832'))
    .join('') +
  g(
    'penT',
    '<g transform="translate(-1036 -396)">' +
      p_(pen(), '#96cf1f') +
      ln('M936 577Q1000 566 1082 526L1160 498 1208 486', '#7da616', 6) +
      ln('M1034 402L1200 474M1166 478Q1090 512 1000 548L934 566', '#d9c7a0', 9) +
      g(
        'penR',
        p_(pen(), '#8a6a4c') +
          (() => {
            let q = '';
            for (let i = 0; i < 90; i++)
              q += ci(
                (884 + dice(0, 350)).toFixed(),
                (376 + dice(0, 215)).toFixed(),
                dice(2, 6).toFixed(1),
                ['#5a4a3c', '#a08468', '#6b5440'][i % 3],
              );
            return '<clipPath id="pnc"><path d="' + pen() + '"/></clipPath><g clip-path="url(#pnc)">' + q + '</g>';
          })(),
        { o: 1 },
      ) +
      g('pcha', p_(pen(), '#43382f'), { o: 0 }) +
      g('pcov', p_(pen(), '#eef6fb'), { o: 0 }) +
      '</g>',
    { x: 1036, y: 396, s: 0 },
  );
const bluff = cliff(BLUFF_EDGE, LFOOT, '#b57a45', '#965f37');
const crown = (a, b, c) =>
  ci(-15, -44, 17, a) +
  ci(15, -46, 18, a) +
  ci(0, -62, 20, a) +
  ci(2, -40, 17, a) +
  ci(-5, -66, 13, b) +
  ci(-18, -48, 9, b) +
  ci(12, -52, 8, b) +
  ln('M-2-38q6 5 12 1M8-62q6 1 8-5', c, 2.2);
const treeA = (a, b, c) => ink(rc(-4, -34, 8, 36, 3, '#8a5a34') + ln('M0-22L9-32', '#8a5a34', 4) + crown(a, b, c), 4.4);
const treeL = [
  treeA('#3f9a3a', '#5cb84a', '#2c7030'),
  treeA('#5aa838', '#7cc653', '#3b7a28'),
  treeA('#2f8550', '#4aa568', '#1f6038'),
];
const put = (s, q) => `<g transform="translate(${q[0]} ${q[1]}) scale(${q[2]})">${s}</g>`;
const rock = ink(
  p_('M-20 2L-16-12-4-19 10-15 20 2Q0 8-20 2Z', '#a9b0b5') + p_('M-4-19L10-15 20 2Q12 5 5 5L2-9Z', '#868e95'),
  3.4,
);
const TB4 = [-48, -96, 50, 14];
const TRI = treeL.map(t => bk(el(0, 1, 24, 8, '#2a4a2f44') + t, TB4));
const TRC = bk(
  ink(ln('M0 2V-44M0-22L13-38M0-30L-14-46M0-42L9-60', '#4a3a30', 6), 2) +
    ci(-14, -46, 3, '#ff8a2b') +
    ci(9, -60, 2.6, '#ffb347'),
  TB4,
);
const TRS = bk(
  p_(
    'M-32-44Q-30-62-18-62-16-84 2-84 20-82 20-64 34-62 33-44 25-52 17-46 8-56 0-47-10-56-17-46-25-53-32-44Z',
    '#ffffff',
  ) + ln('M-24-46q4 5 8 0M4-47q5 5 9 1', '#cfe2ee', 2),
  TB4,
);
const woods =
  fields() +
  [
    [-240, 440, 0.8],
    [1090, 320, 0.9],
    [-140, 640, 0.9],
    [-380, 770, 1.2],
    [-700, 690, 1.4],
  ]
    .map(q => put(rock, q))
    .join('') +
  TREES.map((q, i) => put(TRI[i % 3], q)).join('') +
  g('tchar', TREES.map(q => put(TRC, [q[0], q[1], q[2] * 1.02])).join(''), { o: 0 }) +
  g('tcov', TREES.map(q => put(TRS, q)).join(''), { o: 0 });
const swamp = PUDDLES.map((q, i) =>
  g(
    'sw' + i,
    g('sm_' + i, el(0, 0, 64, 25, '#4e5f35') + el(0, 1, 56, 20, '#5d6b3c')) +
      g(
        'ww' + i,
        el(0, 2, 59, 21, '#5f7f52') +
          el(-12, -3, 26, 6, '#7fa06a') +
          el(26, 6, 10, 4.5, '#8ccf5a') +
          el(-30, 8, 8, 3.5, '#8ccf5a') +
          (i % 2 ? ci(26, 3, 3, '#f3a6c8') : ''),
      ) +
      g(
        'wr' + i,
        ln('M44-2L47-26M50 0L56-20M-50-2L-54-24', '#4d7a2f', 3) +
          ln('M47-22L46.500-32M-54-20L-54.500-29', '#7a4a2a', 6),
      ),
    { x: q[0], y: q[1], s: q[2] },
  ),
).join('');

// Puts the scene on the page and finds the parts that move.

const world = $('world');
world.innerHTML = SCENE;
NODES.brth = { b: { ...NODE_DEFAULTS, s: 0 }, k: {}, v: 1 };
const bind = id => {
  const n = NODES[id];
  if (n.v) return;
  n.el = $(id);
  n.in = n.H ? n.el.querySelector('.in') : null;
  if (n.in) {
    n.cu ??= n.el.firstElementChild.getAttribute('clip-path');
    n.cl = n.el.firstElementChild.hasAttribute('clip-path');
  }
  n.ds = [...n.el.children].filter(c => c.getAttribute('pathLength'));
  n.key = '';
};
for (const id in NODES) bind(id);
const STATIC = new Set(Object.keys(NODES));
const riverPath = $('rivp');
const riverLen = riverPath.getTotalLength();
const RIVER_PTS = [];
for (let i = 0; i <= 200; i++) {
  const q = riverPath.getPointAtLength((riverLen * i) / 200);
  RIVER_PTS.push([q.x, q.y]);
}
const BITE_WINDOW_EL = [...world.querySelectorAll('.lit')];
const WINDOW_EL = [...world.querySelectorAll('.sl')];
const BOATS = [0.02, 0.16, 0.3, 0.44, 0.58, 0.72, 0.86];
$('boats').innerHTML = BOATS.map(
  (b, i) =>
    `<g>${popcornArt(17, POP_COLORS[i % 2])}${ln('M0-1V-27', '#5c3d25', 2.5)}${p_('M1-27L17-19 1-12Z', i % 2 ? '#fff' : '#ffd24a', 'class="flag"')}<g transform="translate(-8 0) scale(1.1)">${man(['#1f77b4', '#7a3fa0', '#f08a24'][i % 3], i)}</g></g>`,
).join('');
const BOAT_EL = [...$('boats').children];
// friends' boats: where each one stops, who gets off, and what it carries
const nearest = (x, y) => {
  let b = 0,
    m = 1e9;
  RIVER_PTS.forEach((q, i) => {
    const d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
    if (d < m) {
      m = d;
      b = i;
    }
  });
  return b / 200;
};
const FRIEND_BOATS = [
  [372, 530, ['#ffcf4a', '#fff0a8'], 14.5, undefined],
  [322, 526, ['#e23b2e', '#ff7d66'], 0, 7],
  [274, 500, ['#4f9a3c', '#8fd061'], 0, 3],
  [232, 470, ['#d8412f', '#a5281c'], 0, 0],
  [208, 436, ['#ffcf4a', '#f5a623'], 0, undefined],
].map(([x, y, col, , who], i) => {
  const q = nearest(x, y);
  return { q, xy: RIVER_PTS[Math.round(q * 200)], col, who, at: i * 0.35 };
});
$('tboats').innerHTML = FRIEND_BOATS.map(
  (b, i) =>
    `<g>${el(0, 4, 23, 8, '#1d5f8c55')}${p_('M-24-6Q0-1 24-6L17 7H-16Z', '#a8693f')}${p_('M-24-6Q0-1 24-6L22-2Q0 3-22-2Z', '#d09a68')}<g class="cargo">${
      [
        p_('M-14-5V-15L12-18 14-5Z', '#ffcf4a') +
          p_('M-14-15L12-18 14-14-12-11Z', '#ffe58a') +
          ci(-5, -8, 2, '#e0a526') +
          ci(5, -9, 2.4, '#e0a526'),
        [
          [-10, -8],
          [-1, -9],
          [8, -8],
          [-5, -15],
          [4, -15],
        ]
          .map(q => ci(...q, 5.5, '#e23b2e') + ci(q[0] - 1.5, q[1] - 2, 1.6, '#ff9d86'))
          .join(''),
        [
          [-9, -9],
          [2, -9],
          [10, -8],
        ]
          .map(q => rc(q[0] - 5, q[1] - 6, 10, 12, 5, '#4f9a3c') + ln(`M${q[0]} ${q[1] - 6}v-4`, '#2c6b24', 2))
          .join(''),
        [
          [-9, -7],
          [2, -8],
          [10, -7],
          [-3, -13],
          [6, -13],
        ]
          .map(q => el(...q, 7, 4, '#a5281c') + el(q[0], q[1] - 1.5, 7, 4, '#d8412f'))
          .join(''),
        p_('M-14-5V-15L12-18 14-5Z', '#ffcf4a') + p_('M-14-15L12-18 14-14-12-11Z', '#ffe58a'),
      ][i]
    }</g>${b.who === undefined ? '' : `<g class="pas" transform="translate(-19 -2) scale(1.35)">${man(FOLK[b.who][2], b.who)}</g>`}</g>`,
).join('');
const FRIEND_EL = [...$('tboats').children].map(e => [e, e.querySelector('.cargo'), e.querySelector('.pas')]);
const CAR_LANES = [
  [0, 1, 0.1, 0.05, '#d8122f'],
  [0, 3, 0.6, -0.06, '#ffcf24'],
  [0, 5, 0.3, 0.055, '#1f77b4'],
  [0, 6, 0.8, -0.05, '#fff'],
  [0, 7, 0.5, 0.045, '#7a3fa0'],
  [0, 0, 0.7, -0.05, '#1f8a4c'],
  [1, 0, 0.2, 0.06, '#ff8a2b'],
  [1, 2, 0.5, -0.05, '#7a3fa0'],
  [1, 5, 0.9, -0.05, '#ffcf24'],
  [1, 6, 0.4, 0.05, '#1f8a4c'],
  [1, 7, 0.7, 0.045, '#d8122f'],
  [1, 8, 0.45, 0.05, '#fff'],
  [1, 4, 0.15, -0.055, '#1f77b4'],
  [0, 2, 0.25, 0.05, '#ff8a2b'],
];
$('cars').innerHTML = CAR_LANES.map(
  q =>
    `<g>${box(0, 0, q[0] ? 9 : 5, q[0] ? 5 : 9, 6, q[4], '#00000055', q[4])}${box(0, -6, q[0] ? 5 : 4, q[0] ? 4 : 5, 4, '#24405a', '#1a2f44', q[4])}</g>`,
).join('');
const CAR_EL = [...$('cars').children];
const FLAME_EL = FLAMES.map((_, i) => [$('fk' + i), 'fl' + i]);
const leaf = a =>
  `<path d="M0 0C-9-4-9-13-4-13-1-13 0-10 0-10 0-10 1-13 4-13 9-13 9-4 0 0Z" transform="rotate(${a})"/>`;
const SHAMROCKS = Array.from({ length: 24 }, (_, i) => [
  i / 24 + ((i * 37) % 11) / 200,
  (((i * 53) % 7) - 3) * 3.4,
  0.8 + ((i * 29) % 5) * 0.1,
]);
$('shm').innerHTML = SHAMROCKS.map(
  () =>
    `<g fill="#0a6b30" stroke="#d6ffd9" stroke-width="1.6" paint-order="stroke">${ln('M0 0Q2 7 6 10', '#0a6b30', 2.6)}${leaf(0)}${leaf(118)}${leaf(-118)}</g>`,
).join('');
const SHAMROCK_EL = [...$('shm').children];
$('fg').innerHTML = [150, 190, 150, 130].map(q => `<ellipse rx="${q}" ry="26" fill="#eef5e6"/>`).join('');
const MIST_EL = [...$('fg').children];
const WAVES = [
  [690, 640],
  [760, 600],
  [860, 545],
  [1100, 606],
  [1190, 566],
  [1050, 650],
  [840, 590],
  [720, 660],
  [900, 565],
  [610, 700],
  [560, 730],
  [1260, 540],
  [980, 700],
  [700, 690],
];
$('wav').innerHTML = WAVES.map(
  () => '<path d="M0 0q9-5 18 0t18 0" fill="none" stroke="#d6f3ff" stroke-width="3" stroke-linecap="round"/>',
).join('');
const WAVE_EL = [...$('wav').children];
const TRAIN_EL = [0, 1, 2].map(() => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  return e;
});
const EXPRESS_EL = [0, 1, 2].map(() => document.createElementNS('http://www.w3.org/2000/svg', 'g'));
const dry_ = P => {
  let m = 1e9;
  for (let i = 0; i <= 200; i += 2) {
    const d = (RIVER_PTS[i][0] - P[0]) ** 2 + ((RIVER_PTS[i][1] - P[1]) * 1.4) ** 2;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
};
let idle = 0;
let clock = 0;
let flow = 0;
const trainS = T => {
  const S = trainAt(T);
  if (T < loopT || S > HAUL_S / 2) return S; // laps run while waiting only count on the Loop, not on the haul track
  return S <= 0 || (PATH.home && S >= PATH.LF) ? S + (S <= 0 ? (idle % 1) * LAP : idle * LAP) : S;
};
const kids = (id, html, n) => {
  $(id).innerHTML = Array.from({ length: n }, (_, i) => html(i)).join('');
  return [...$(id).children];
};
const lobes = (R, c) => puffy(R, c);
const STEAM_EL = kids('stm', i => `<g>${lobes(13, i % 2 ? '#ffffff' : '#f1f5f7')}</g>`, 9);
const GONDOLA_EL = [...$('gon').children];

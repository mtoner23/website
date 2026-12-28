// Fire, snow things, the market, bulldozers and jets.

const FIRE =
  '<path fill="#f2552c"/><path fill="#ff9a2e"/><path fill="#ffe27a"/><circle r="2.600" fill="#ffb347"/><circle r="1.900" fill="#ffe27a"/>';
const lamp = ink(
  rc(-7, -20, 14, 17, 3, '#ffd24a') +
    rc(-9, -5, 18, 5, 2, '#3a4048') +
    p_('M-9-20L0-29 9-20Z', '#3a4048') +
    ln('M-5-28Q0-38 5-28', '#3a4048', 2.5) +
    el(0, -11, 3.5, 5, '#ff6b3d'),
  3,
);
const chair = ink(
  ln('M-9 0L7-15M9 0L-9-15M7-15L11-34', '#c3ccd3', 2.5) +
    p_('M-11-17H8L12-34 15-33 10-13H-11Z', '#2fa36b') +
    ln('M-7-15H8M9-20L12-30', '#fff', 2),
  3,
);
const heap = ink(
  el(0, 2, 62, 18, '#c7d8e3') +
    p_('M-60 2Q-50-34-20-40-4-64 20-44 48-40 60 2 0 18-60 2Z', '#fff') +
    p_('M8-50Q46-40 60 2 30 12 0 11 34-10 8-50Z', '#d5e4ee'),
);
let hut = (c, i) =>
  el(0, 2, 26, 8, '#8fa3b155') +
  rc(-20, -22, 40, 23, 2, '#8a5a34') +
  rc(-16, -19, 32, 11, 1, '#ffe7a3') +
  rc(-20, -8, 40, 4, 1, '#b67a48') +
  [-24, -14, -4, 6, 16].map((x, k) => p_(`M${x + (k - 2) * -1.5}-36h9l1 14h-10z`, k % 2 ? '#fff' : c)).join('') +
  rc(-20, -39, 40, 4, 2, '#fff') +
  [-16, -6, 4, 14].map((x, k) => ci(x, -21, 2.2, ['#ffcf24', '#ee3049', '#4fc779'][(k + i) % 3])).join('') +
  (i % 2
    ? ci(-7, -12, 3, '#c4482a') + ci(4, -12, 3, '#c4482a')
    : rc(-9, -15, 5, 6, 1, '#d8122f') + rc(2, -15, 5, 6, 1, '#1f77b4'));
const tree = ink(
  el(0, 2, 30, 9, '#8fa3b155') +
    rc(-5, -10, 10, 12, 2, '#6b4426') +
    [
      [34, -8, 40],
      [27, -32, 36],
      [19, -54, 32],
    ]
      .map(
        ([w, y, h]) =>
          p_(`M${-w} ${y}Q0 ${y + 9} ${w} ${y}L0 ${y - h}Z`, '#1f7a43') +
          p_(`M0 ${y + 4.5}Q${w * 0.6} ${y + 3} ${w} ${y}L0 ${y - h}Z`, '#165c32'),
      )
      .join('') +
    [
      [-20, -12],
      [0, -9],
      [19, -13],
      [-12, -34],
      [10, -35],
      [-6, -56],
      [8, -58],
      [0, -22],
      [-1, -46],
      [0, -70],
    ]
      .map(([x, y], i) => ci(x, y, 3, ['#ffcf24', '#ee3049', '#fff', '#5fb7d9'][i % 4]))
      .join('') +
    `<g transform="translate(0 -90)">${p_(STAR(11), '#d8122f')}</g>`,
);
const rink =
  el(0, 0, 40, 17, '#fff') +
  el(0, -1, 34, 13, '#a9dcf3') +
  ln('M-20-2Q0 6 16-4M-8 5Q8 4 22 0', '#fff', 1.6) +
  `<g id="sk0">${man('#d8122f')}</g><g id="sk1">${man('#7a3fa0')}</g>`;
const dozer = ink(
  el(0, 1, 34, 7, '#00000033') +
    rc(-24, -14, 44, 15, 7.5, '#2b2f35') +
    [-16, -5, 6, 14].map(x => ci(x, -6.5, 4, '#7b8791')).join('') +
    p_('M-22-14V-26H-4V-42H14V-14Z', '#ffc21a') +
    rc(-1, -39, 12, 12, 1, '#bfe8f7') +
    p_('M-38-22Q-28-12-36 2H-31L-25-12-30-24Z', '#8b97a1') +
    ln('M-30-9H-20', '#ffc21a', 4) +
    p_('M-38-14L-96 2-96-26Z', '#fff3b055'),
  3.4,
);
const jet = ink(
  p_('M-34 0C-34-9-20-10 24-8 36-7 40-2 40 1 36 6 24 6-20 6-34 4Z', '#fff') +
    p_('M-34-1L-44-20H-34L-22-8Z', '#d8122f') +
    p_('M-6 1L-24 18H-13L12 3Z', '#c3d0d8') +
    ln('M-14-3H22', '#2f8fd0', 2.5) +
    p_('M29-6Q35-5 37-2H28Z', '#24405a'),
);
const splat =
  p_(
    'M-46 0C-34-6-30-10-14-11-6-16 0-13 4-11 18-10 30-4 38 2 28 9 10 10-4 10-8 16-14 14-16 9-30 8-32 4-46 6Z',
    '#3d2a1c',
  ) + ln('M-44 3Q-60 6-64-2', '#3d2a1c', 4);
let sailB = c =>
  p_('M-16 0H16Q12 9 4 9H-8Q-14 8-16 0Z', '#fff') +
  ln('M0 0V-34', '#5c3d25', 2.5) +
  p_('M2-34Q18-20 17-4H2Z', c) +
  p_('M-2-28Q-11-14-12-4H-2Z', '#fff');
let umb = c => ln('M0 0V-20', '#fff', 2.5) + p_('M-13-17Q0-33 13-17Z', c) + p_('M-4-17Q0-33 4-17Z', '#fff');
const cloud = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${p_('M-50 14a16 16 0 0 1 4-31 26 26 0 0 1 48-8 20 20 0 0 1 34 16 13 13 0 0 1 2 23Z', '#fff')}</g>`;
// ----- fire, snow and streets
const flame = (x = 0, y = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">` +
  p_('M24 3C28 13 39 17 39 30a15 15 0 0 1-30 0C9 22 15 20 16 12c4 2 6 5 6 9 3-5 4-11 2-18Z', '#ff6b3d') +
  p_('M24 23c2 6 8 7 8 13a8 8 0 0 1-16 0c0-5 6-7 8-13Z', '#ffd24a') +
  '</g>';
umb = (
  f => c =>
    ink(f(c), 3)
)(umb);
sailB = (
  f => c =>
    ink(f(c), 3)
)(sailB);
hut = (
  f => (c, i) =>
    ink(f(c, i), 3)
)(hut);
// A few pairs of pieces lead to something when one is played right after the other, and only when there is a plain reason for it.
// The movers build each one on the edge of town. None of this changes the levels.
const wg = (k, x, y, s) => `<g data-w="${k}" data-c="${x},${y}">${s}</g>`;
const sign = (x, y, w, t, c = '#fff', f = '#172a3a', z = 11) =>
  rc(x - w / 2, y, w, z + 7, 3, c) +
  `<text x="${x}" y="${y + z}" text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" font-size="${z}" fill="${f}">${t}</text>`;

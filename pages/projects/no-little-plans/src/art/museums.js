// The museum campus and The Bean.

// the dinosaur dig: a hole with a skull coming out of it. The rink goes on top of it later
const digSite = () =>
  ink(el(0, 0, 46, 17, '#8a5a38'), 3) +
  el(0, -1, 34, 11, '#2a1a14') +
  g(
    'skl',
    `<g transform="translate(-22 44) scale(.62)">${ink(
      p_('M8-86C6-109 30-115 46-107L73-99Q80-92 73-85L48-81 18-77Z', BONE) +
        ci(30, -97, 6, '#3a2f28') +
        ci(66, -93, 2.4, '#3a2f28') +
        p_('M8-86L18-66H46L62-82Z', BONE),
      5,
    )}</g>`,
    { y: 0, s: 0 },
  ) +
  p_('M-45 1A46 17 0 0 0 45 1L34 0A34 11 0 0 1-34 0Z', '#a87148');

// ----- The Bean
const beanA0 = (() => {
  const d = 'M-78-8C-90-50-46-74 0-74S90-50 78-8C70 8 52 2 44-10 30-30-30-30-44-10-52 2-70 8-78-8Z';
  return (
    el(0, 4, 96, 20, '#2a4a2f44') +
    ink(p_(d, '#cfe3ef'), 9) +
    p_('M-74-40C-62-62-34-71 0-71S62-62 74-40C40-52-40-52-74-40Z', '#8fd2f3') +
    [
      [-46, 14],
      [-36, 22],
      [-26, 30],
      [-15, 42],
      [-5, 34],
      [5, 25],
      [15, 31],
      [26, 20],
      [36, 13],
    ]
      .map(([x, h], i) =>
        rc(x, -33 + x * x * 0.003 - h * 0.62, 8, h * 0.62, 1, i === 3 ? '#1d2835' : i % 2 ? '#5b7a92' : '#3f5d74'),
      )
      .join('') +
    p_(
      'M-80-24C-50-38 50-38 80-24 82-12 74 0 66-2 54-4 50-14 40-20 24-30-24-30-40-20-50-14-54-4-66-2-74 0-82-12-80-24Z',
      '#a9b8a0',
    ) +
    ln('M-66-44Q-54-62-24-66', '#ffffff', 6)
  );
})();
// the museum campus: an aquarium, a planetarium out at the tip, and the stadium
const octo = (x, y, R, h, a, b, c) => {
  const P = Array.from({ length: 8 }, (_, i) => {
    const f = ((i + 0.5) * PI) / 4;
    return [x + Math.cos(f) * R, y + (Math.sin(f) * R) / 2];
  });
  return (
    p_(
      `M${P.slice(-1).concat(P.slice(0, 4)).map(F1).join('L')}L${P.slice(-1)
        .concat(P.slice(0, 4))
        .reverse()
        .map(q => F1([q[0], q[1] - h]))
        .join('L')}Z`,
      a,
    ) +
    p_(`M${[P[0], P[1]].map(F1).join('L')}L${[P[1], P[0]].map(q => F1([q[0], q[1] - h])).join('L')}Z`, b) +
    p_(`M${[P[7], P[0]].map(F1).join('L')}L${[P[0], P[7]].map(q => F1([q[0], q[1] - h])).join('L')}Z`, b) +
    p_('M' + P.map(q => F1([q[0], q[1] - h])).join('L') + 'Z', c)
  );
};
const shedd = ink(
  el(0, 4, 54, 22, '#2a4a2f') +
    octo(0, 0, 46, 18, '#efe6d2', '#cfc2a4', '#f7f0e0') +
    [-30, -18, -6, 6, 18].map(x => rc(x - 2, 2 - Math.abs(x + 6) * 0.12, 4, 14, 1, '#b9ab8a')).join('') +
    octo(0, -18, 27, 13, '#e4d8bd', '#c4b694', '#5fae9a') +
    p_('M-20-34L0-54 20-34Q0-24-20-34Z', '#3f8f7f') +
    p_('M0-54L20-34Q12-29 2-28Z', '#2f7568') +
    ci(0, -55, 2.6, '#ffd24a'),
  3.4,
);
const adler = ink(
  el(0, 4, 46, 19, '#2a4a2f') +
    octo(0, 2, 40, 10, '#a56a52', '#84503c', '#c98a70') +
    octo(0, -8, 31, 11, '#a56a52', '#84503c', '#c98a70') +
    octo(0, -19, 22, 10, '#a56a52', '#84503c', '#c98a70') +
    p_('M-18-28C-18-54 18-54 18-28 10-22-10-22-18-28Z', '#3f9a8a') +
    p_('M4-47C16-44 18-36 18-28 14-25 9-24 4-23Z', '#2f7568') +
    ln('M0-48V-57', '#ffd24a', 3),
  3.4,
);
const soldier =
  ink(
    el(0, 4, 72, 31, '#2a4a2f') +
      p_('M-66-2V-18A66 27 0 0 1 66-18V-2A66 27 0 0 1-66-2Z', '#e6dcc4') +
      el(0, -18, 66, 27, '#c3ccd3') +
      el(0, -15, 48, 17, '#8b97a1') +
      el(0, -12, 36, 11, '#5cb84a'),
    3.4,
  ) +
  ln('M-16-18v12M0-20v16M16-18v12', '#ffffff', 1.6) +
  ink(
    [-1, 1]
      .map(
        d =>
          rc(d * 52 - 11, -30, 22, 5, 1, '#f7f0e0') +
          [-8, -3, 2, 7].map(x => rc(d * 52 + x - 1.5, -26, 3, 16, 1, '#d8cba8')).join(''),
      )
      .join(''),
    2.4,
  );

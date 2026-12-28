// Drawing shorthand. p_ = filled shape, el = oval, ci = dot, ln = line, rc = rectangle, box = a block on the ground.
// inkd outlines come from ink(). Every drawing is a string of SVG, with its feet at 0,0.

const p_ = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const el = (x, y, a, b, f, q = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${q}/>`;
const ci = (x, y, r, f) => el(x, y, r, r, f);
const ln = (d, s, w, x = '') =>
  `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const rc = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const STAR = (r, q = 0.55) => {
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6 - PI / 2,
      k = i % 2 ? r * q : r;
    s += (i ? 'L' : 'M') + (Math.cos(a) * k).toFixed(1) + ' ' + (Math.sin(a) * k).toFixed(1);
  }
  return s + 'Z';
};
// part() marks a piece that turns around a joint. The pose functions further down move them every frame.
// A dark copy of each drawing sits right behind it and peeks out as a hand-inked outline.
const INK = '#1c1a20';
const flatOf = s => {
  let d = 0,
    o = '';
  for (const k of s.split(/(<g\b[^>]*>|<\/g>)/)) {
    if (k.startsWith('<g')) {
      if (d) d++;
      else if (/data-n|\bid=|class="held\b/.test(k))
        d = 1; // these bring their own outline
      else o += k;
    } else if (k === '</g>') {
      if (d) d--;
      else o += k;
    } else if (!d) o += k;
  }
  return o;
};
const ink = (s, w = 4) =>
  '<g>' +
  flatOf(s)
    .replace(/<text[\s\S]*?<\/text>/g, '')
    .replace(/ (id|class|data-rig)="[^"]*"/g, '')
    .replace(/<(path|ellipse|rect|circle)\b[^>]*?\/>/g, m =>
      /="#[0-9a-f]{8}"/i.test(m)
        ? ''
        : /fill="none"/.test(m)
          ? m
              .replace(/stroke="[^"]*"/, `stroke="${INK}"`)
              .replace(/stroke-width="([\d.]+)"/, (_, a) => `stroke-width="${+a + w}"`)
          : m
              .replace(/ stroke(-width|-linejoin)?="[^"]*"/g, '')
              .replace(/fill="[^"]*"/, `fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`),
    ) +
  '</g>' +
  s;
const part = (n, x, y, s) =>
  `<g data-n="${n}" data-c="${x},${y}"${n === 'wfF' || n === 'wfB' ? ' style="display:none"' : ''}>${n === 'eyes' ? s : ink(s, 2.6)}</g>`;
const rigg = (k, s) => `<g data-rig="${k}">${s}</g>`;
const dark = (h, k = 0.78) => {
  if (h.length === 4) h = '#' + [1, 2, 3].map(i => h[i] + h[i]).join('');
  return (
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(parseInt(h.substr(i, 2), 16) * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
// a box on the ground, turned 45 degrees to match the slab. (x,y) is its middle.
const box = (x, y, w, d, h, c1, c2, c3) => {
  const q = [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ].map(([a, b]) => [x + (a - b) * 0.5, y + (a + b) * 0.25]),
    P = (i, z) => `${q[i][0].toFixed(1)} ${(q[i][1] - z).toFixed(1)}`;
  return (
    p_(`M${P(3, 0)}L${P(2, 0)}L${P(2, h)}L${P(3, h)}Z`, c1) +
    p_(`M${P(2, 0)}L${P(1, 0)}L${P(1, h)}L${P(2, h)}Z`, c2) +
    p_(`M${P(0, h)}L${P(1, h)}L${P(2, h)}L${P(3, h)}Z`, c3)
  );
};
const curve = (P, m = 'M') => {
  let s = m + F1(P[0]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i],
      b = P[i],
      c = P[i + 1],
      d = P[i + 2] || c;
    s += `C${F1([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${F1([c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6])} ${F1(c)}`;
  }
  return s;
};
const dash = 'pathLength="1" stroke-dasharray="1 2"';
const F1 = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
const f1 = n => n.toFixed(1);

// The whole game is a film worked out ahead of time. g() makes a node, K() gives it a keyframe,
// and at() says what a node is doing at any moment. Nothing is ever simulated, so replays always match.

// Every picture is a pure function of time, so replaying and scrubbing always match.
const EASE = {
  lin: p => p,
  st: p => {
    const n = 5,
      q = p * n,
      i = Math.min(n - 1, Math.floor(q)),
      f = Math.min(1, (q - i) * 1.7);
    return Math.min(1.02, (i + 1 + 2.7 * (f - 1) ** 3 + 1.7 * (f - 1) ** 2) / n);
  },
  in: p => p * p,
  out: p => 1 - (1 - p) ** 2,
  io: p => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2),
  back: p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  el: p => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2 ** (-9 * p) * Math.sin(((p * 8 - 0.75) * 2 * PI) / 3)),
  bo: p =>
    p < 0.364
      ? 7.56 * p * p
      : p < 0.727
        ? 7.56 * (p -= 0.545) * p + 0.75
        : p < 0.909
          ? 7.56 * (p -= 0.818) * p + 0.9375
          : 7.56 * (p -= 0.955) * p + 0.984,
};
const NODES = {};
const NODE_DEFAULTS = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1, p: 1, g: NaN };
const g = (id, inner, base = {}) => {
  NODES[id] = { b: { ...NODE_DEFAULTS, ...base }, k: {} };
  return `<g id="${id}">${inner}</g>`;
};
const at = (n, q, T) => {
  const k = n.k[q];
  if (k)
    for (let i = k.length - 1; i >= 0; i--) {
      const s = k[i];
      if (T >= s.t) return s.d <= 0 || T >= s.t + s.d ? s.b : s.a + (s.b - s.a) * s.e((T - s.t) / s.d);
    }
  return n.b[q];
};
const MIRRORS = {
  penT: 'penB',
  tcov: 'pcov',
  pcov: 'fv0',
  fv0: 'fv1',
  fv1: 'fv2',
  fv2: 'fv3',
  fv3: 'fv4',
  fv4: 'icv',
  tchar: 'pcha',
  lice: 'licm',
  cov: 'tcov',
  char: 'tchar',
};
let warp = null;
const wt = t => (warp ? warp[0] + (t - warp[0]) * warp[1] : t);
const slow = (t, f, fn) => {
  warp = [t, f];
  const e = wt(fn());
  warp = null;
  return e;
};
const K = (id, t, d, to, e = 'out') => {
  if (MIRRORS[id]) K(MIRRORS[id], t, d, to, e);
  if (id === 'char' && to.o > 0.6) popFarms(t + 0.5);
  if (warp) {
    t = wt(t);
    d *= warp[1];
  }
  const n = NODES[id];
  for (const q in to) {
    const a = at(n, q, t);
    const k = (n.k[q] ??= []);
    k.push({ t, d, a: a === a ? a : n.b.y, b: to[q], e: EASE[e] });
    if (k.length > 1 && k[k.length - 2].t > t) k.sort((x, y) => x.t - y.t);
  }
};
const arc = (id, t, d, x, y, h, gy = y) => {
  const n = NODES[id],
    top = Math.min(at(n, 'y', wt(t)), y) - h;
  K(id, t, d, { x, g: gy }, 'lin');
  K(id, t, d * 0.45, { y: top }, 'out');
  K(id, t + d * 0.45, d * 0.55, { y }, 'in');
};
// walk or drive along the ground
const go = (id, t, d, x, y, e = 'io') => K(id, t, d, { x, y, g: y }, e);
const shake = (id, t, d, a) => {
  const n = Math.round(d / 0.05);
  for (let i = 0; i < n; i++)
    K(
      id,
      t + i * 0.05,
      0.05,
      { x: at(NODES[id], 'x', t + i * 0.05) * 0 + (i % 2 ? -a : a) * (1 - (i / n) * 0.6) },
      'lin',
    );
  K(id, t + d, 0.05, { x: 0 }, 'lin');
};
// things that rise out of the ground are cut off along the front edge of their own footprint
const riseClips = new Set();
const rise = (id, inner, f, H, base) => {
  riseClips.add(f);
  const s = g(id, `<g clip-path="url(#up${f})"><g class="in">${inner}</g></g>`, { ...base, u: 0 });
  NODES[id].H = H;
  return s;
};

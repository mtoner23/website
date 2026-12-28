// Who walks where and who builds what. People use the bridge once there is one.

const WALK_SPEED = 420;
const job = (i, a, b, how, f = 0) => jobs.push([i, wt(a), wt(b), how, f]);
const hands = () => [15, 7].filter(i => here.has(i));
const west = (x, y) => {
  const i = Math.min(RIVER_N - 2, Math.max(1, nearI(x, y))),
    a = RIVER[i - 1],
    b = RIVER[i + 1];
  return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0;
};
// walk around the loop, or just around the corn while there is no loop yet
const clearOfLoop = (a, b, r) => {
  for (let k = 0; k <= 12; k++) {
    const x = mix(a[0], b[0], k / 12) - LOOP.x,
      y = (mix(a[1], b[1], k / 12) - LOOP.y) * 2;
    if (Math.hypot(x, y) < r) return false;
  }
  return true;
};
const way = (a, b, t) => {
  const loop = t >= rampT - 1,
    r = loop ? 226 : 90;
  if (clearOfLoop(a, b, loop ? 176 : 70)) return [b];
  const an = p => Math.atan2((p[1] - LOOP.y) * 2, p[0] - LOOP.x),
    A = an(a);
  let d = an(b) - A;
  if (d > PI) d -= 2 * PI;
  if (d < -PI) d += 2 * PI;
  const n = Math.ceil(Math.abs(d) / 0.4),
    o = [];
  for (let k = 1; k < n; k++)
    o.push([LOOP.x + Math.cos(A + (d * k) / n) * r, LOOP.y + (Math.sin(A + (d * k) / n) * r) / 2]);
  o.push(b);
  return o;
};
const route = (a, b, t) => {
  if (t < riverT || west(...a) === west(...b)) return way(a, b, t);
  const L = [
      [300, 574],
      [452, 590],
    ],
    E_ = [452, 500];
  if (t < bridgeT) return [b];
  return west(...a) ? [...L, E_, ...way(E_, b, t)] : [...way(a, E_, t), L[1], ...(b[0] < 380 ? [L[0]] : []), b];
};
// rubber ring on at one bank, off at the other
const swimAcross = (i, t, d, a, b) => {
  const wet = Array.from({ length: 41 }, (_, k) => k / 40).filter(q => {
    const [x, y] = RIVER[nearI(mix(a[0], b[0], q), mix(a[1], b[1], q))];
    return Math.hypot(x - mix(a[0], b[0], q), y - mix(a[1], b[1], q)) < 30;
  });
  if (!wet.length) return;
  K('rg' + i, t + d * wet[0] - 0.05, 0.1, { s: 1 }, 'back');
  K('rg' + i, t + d * wet[wet.length - 1], 0.1, { s: 0 });
};
const walkTo = (i, t, x, y, v = WALK_SPEED) => {
  const id = 'mn' + i,
    n = NODES[id];
  let p = [at(n, 'x', wt(t)), at(n, 'y', wt(t))];
  for (const q of route(p, [x, y], wt(t))) {
    const d = Math.max(0.05, Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.5) / v);
    if (wt(t) > riverT && wt(t) < bridgeT && west(...p) !== west(...q)) swimAcross(i, t, d, p, q);
    go(id, t, d, q[0], q[1], 'lin');
    t += d;
    p = q;
  }
  if (onLand(x, y) && at(NODES['rg' + i], 's', wt(t)) > 0.5) K('rg' + i, t, 0.15, { s: 0 }); // back from a swim
  return t;
};
// walk over, hammer, and it goes up floor by floor while they do
const buildUp = (t, id, x, y, w, d = 1.8, who = hands(), dep = t) => {
  const a = Math.max(
    t,
    ...who.map((i, k) => walkTo(i, Math.max(dep, busyUntil[i] || 0), k ? x + w : x - w, y + (k ? 10 : 8))),
  );
  who.forEach(i => (busyUntil[i] = wt(a + d)));
  who.forEach((i, k) => job(i, a, a + d, 'hammer', k ? -1 : 1));
  raise(id, a, d);
  rubble(a, x, y, w, d);
  return a + d;
};
const crew = (t, x, y, n, must) => {
  const cut_ = wt(t) > riverT && wt(t) < bridgeT,
    sd = west(x, y),
    o = [...here]
      .filter(
        i => i !== must && (!cut_ || west(at(NODES['mn' + i], 'x', wt(t)), at(NODES['mn' + i], 'y', wt(t))) === sd),
      )
      .map(i => [
        Math.max(0, (busyUntil[i] || 0) - wt(t)) * 330 +
          Math.hypot(at(NODES['mn' + i], 'x', wt(t)) - x, (at(NODES['mn' + i], 'y', wt(t)) - y) * 1.5),
        i,
      ])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1]);
  return (must !== undefined && here.has(must) ? [must, ...o] : o).slice(0, n);
};
const joy = (a, b) => hands().forEach(i => job(i, a, b, 'cheer'));

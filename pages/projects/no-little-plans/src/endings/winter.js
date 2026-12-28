// Trolls, frozen commuters and a dragon in a hat.

FINALES.winter = t => {
  freezeT = Math.min(freezeT, t);
  say(t + 0.2, ENDINGS.winter[1]);
  K('flk', t, 0.8, { o: 1 });
  blanket(t);
  K('cov', t + 0.6, 1.3, { o: 1 });
  K('ice', t + 0.2, 1, { o: 1 });
  K('lice', t + 0.4, 1.8, { o: 0.95 }, 'io');
  K('cold', t + 0.6, 0.6, { s: 1 }, 'el');
  CHAIRS.forEach((q, i) => {
    K('chr' + i, t + 0.9 + i * 0.16, 0.6, { s: 1.1 }, 'el');
  });
  FOLK.forEach((m, i) => here.has(i) && K('sm' + i, t + 1.2 + i * 0.1, 0.5, { s: 1 }, 'el'));
  return invasion(t + 3.6);
};
// the city builds a wall. The winter has other plans.
function invasion(t) {
  stormT = t - 2.6;
  say(t, 'So the city builds a wall of ice, to keep the winter out.');
  shake('all', t, 1.8, 2);
  for (let i = 0; i < WALL_N; i++) {
    K('wl' + i, t + 0.1 + i * 0.13, 0.55, { sy: 1 }, 'back');
    dust(t + 0.1 + i * 0.13, WALL_POINTS[i][0] + 16, WALL_POINTS[i][1] + 8);
  }
  const b = t + 4;
  say(t + 2.6, 'Something knocks.');
  for (const d of [2.7, 3.3]) {
    bump(t + d, 7);
    [5, 6].forEach(i => {
      K('wl' + i, t + d, 0.06, { sy: 0.94 });
      K('wl' + i, t + d + 0.06, 0.3, { sy: 1 }, 'el');
    });
    bits(t + d, WALL_GAP[0] + 10, WALL_GAP[1] - 90, 8, ['#fff', '#cdeaf7'], { r0: 16, r1: 60, size: [3, 8] });
  }
  bump(b, 16);
  shake('all', b, 1.2, 5);
  [4, 5, 6, 7].forEach((i, k) => {
    K('wl' + i, b + k * 0.03, 0.12, { sy: 0.4 });
    K('wl' + i, b + 0.15 + k * 0.03, 0.2, { sy: 0 });
  });
  bits(b, WALL_GAP[0] + 10, WALL_GAP[1] - 60, 46, ['#ffffff', '#b9e2f4', '#8cc7e6', '#e9f7fd'], {
    ice: 1,
    r0: 60,
    r1: 340,
    h: 150,
    size: [8, 24],
    dur: [0.8, 1.4],
    spread: 0.15,
  });
  say(b + 0.1, 'Trolls. Frozen commuters. A dragon in a hat.');
  // the dragon swoops over the city, then lands on the corn
  dragonT = b - 0.1;
  K('drg', b - 0.1, 0.01, { x: 60, y: 170, s: 0.5 });
  K('drg', b - 0.05, 1, { x: 430, y: 110, s: 1 }, 'out');
  K('drg', b + 0.95, 1.3, { x: 900, y: 180, s: 1.05 }, 'io');
  K('brth', b + 1, 0.35, { s: 1 }, 'back');
  K('brth', b + 2.3, 0.3, { s: 0 }, 'in');
  K('drg', b + 2.3, 0.01, { sx: -1 });
  K('drg', b + 2.35, 1.5, { x: 300, y: 140, s: 1 }, 'io');
  K('brth', b + 2.7, 0.35, { s: 1 }, 'back');
  K('brth', b + 3.7, 0.3, { s: 0 }, 'in');
  K('drg', b + 3.9, 0.01, { sx: 1 });
  K('drg', b + 3.95, 1.1, { x: LOOP.x - 20, y: LOOP.y - 44, s: 0.95 }, 'io');
  dragonLandsT = b + 5.05;
  bump(dragonLandsT, 10);
  K('corn', dragonLandsT, 0.14, { sy: 0.34, sx: 1.3 });
  K('corn', dragonLandsT + 0.14, 0.8, { sy: 0.42, sx: 1.2 }, 'el');
  bits(dragonLandsT, LOOP.x, LOOP.y - 40, 22, ['#fff', '#dbe8f1'], { r0: 90, r1: 220, h: 60, size: [6, 13] });
  // everyone else marches in on foot
  // they walk around the corn, not through it
  const walk = (id, a, x, y, v, z) => {
    const c = [LOOP.x, LOOP.y * 2],
      A = [WALL_GAP[0], (WALL_GAP[1] + 8) * 2],
      B_ = [x, y * 2],
      pl = p => [Math.atan2(p[1] - c[1], p[0] - c[0]), Math.hypot(p[0] - c[0], p[1] - c[1])],
      [a0, r0] = pl(A),
      [a1, r1] = pl(B_);
    let da = a1 - a0;
    if (da > PI) da -= 2 * PI;
    if (da < -PI) da += 2 * PI;
    const far = Math.abs(da) > 0.55,
      n = 14,
      P = [];
    for (let k = 0; k <= n; k++) {
      const q = k / n;
      if (far) {
        const rr = Math.max(236, mix(r0, r1, q));
        const e = k === n ? r1 : rr;
        P.push([c[0] + Math.cos(a0 + da * q) * e, (c[1] + Math.sin(a0 + da * q) * e) / 2]);
      } else P.push([mix(A[0], B_[0], q), mix(A[1], B_[1], q) / 2]);
    }
    let tt = a;
    K(id, a, 0.2, { s: z });
    K(id, a, 0.01, { g: P[0][1] });
    for (let k = 1; k <= n; k++) {
      const L = Math.hypot(P[k][0] - P[k - 1][0], (P[k][1] - P[k - 1][1]) * 1.6) / v;
      if (Math.abs(P[k][0] - P[k - 1][0]) > 2) K(id, tt, 0.01, { sx: P[k][0] < P[k - 1][0] ? -1 : 1 });
      go(id, tt, L, P[k][0], P[k][1], 'lin');
      tt += L;
    }
    return tt;
  };
  const hits = [
    [0, 724, 372, b + 0.5, -1],
    [1, 214, 528, b + 0.8, -1],
    [2, 716, 436, b + 1, 1],
  ].map(([i, x, y, a, f]) => {
    const e = walk('tl' + i, a, x, y, 250, 1);
    K('tl' + i, e, 0.01, { sx: f });
    trollHits[i] = [];
    for (let k = 0; k < 4; k++) {
      trollHits[i].push(e + 0.1 + k * 0.66);
      bump(e + 0.1 + k * 0.66 + 0.6, 3);
      bits(e + 0.1 + k * 0.66 + 0.58, x + f * 52, y - 6, 7, ['#fff', '#cdeaf7', '#b9e2f4'], {
        ice: 1,
        r0: 16,
        r1: 56,
        h: 34,
        size: [3, 8],
      });
    }
    return e;
  });
  ARMY.forEach((q, i) => walk('cm' + i, b + 0.5 + i * 0.16, q[0], q[1], 150, 1));
  // down it all comes, nearest first
  const drop = (id, x, y, dir = 1, w = 26) => {
    const n = NODES[id],
      a = b + 1 + Math.hypot(x - WALL_GAP[0], (y - WALL_GAP[1]) * 1.6) / 230;
    if (at(n, 's', a) * at(n, 'sy', a) <= 0 || (n.H && at(n, 'u', a) <= 0)) return;
    if (n.H) K(id, a, 0.01, { sx: 1 });
    const r0 = at(n, 'r', a);
    K(id, a, 0.1, { r: r0 - dir * 7 });
    K(id, a + 0.1, 0.42, { r: r0 + dir * 86, y: at(n, 'y', a) + 5 }, 'in');
    bits(a + 0.5, x + dir * w, y, 10, ['#fff', '#dbe8f1', '#b9e2f4'], { ice: 1, r0: 16, r1: 70, size: [4, 11] });
    if (w > 30) bump(a + 0.52, 5);
  };
  TOWN.forEach((q, i) => drop('tw' + i, q[0], q[1], i % 2 ? 1 : -1, 18));
  SHACKS.forEach((q, i) => drop('shk' + i, q[0], q[1], i % 2 ? 1 : -1, 14));
  LANDMARKS.forEach((q, i) => {
    for (const k of at(NODES['sb' + i], 'u', b + 1) > 0 ? ['sb'] : ['sa']) {
      const id = k + i;
      drop(id, q[0], q[1], i % 2 ? -1 : 1, 20);
    }
  });
  LOTS.forEach((q, k) => drop('lb' + k, q[0], q[1], k % 2 ? 1 : -1, 26));
  drop('home', HOME.x, HOME.y, -1, 34);
  drop('flat', HOME.x, HOME.y, -1, 40);
  if (!fallen) drop('dog', DOG.x, DOG.y, 1, 60);
  drop('sign', ...SIGN, -1, 20);
  const e = hits[2] + 0.5;
  if (at(NODES.term, 'u', e) > 0) {
    K('term', e, 0.3, { sy: 0.3 }, 'in');
    bits(e + 0.2, TERM.x, TERM.y, 16, ['#fff', '#dfeaf0', '#58b4dc'], { ice: 1, r0: 30, r1: 110, size: [5, 14] });
    bump(e + 0.2, 6);
  }
  if (at(NODES.pier, 's', e) > 0) {
    K('pier', e + 0.5, 0.7, { r: 14, y: 580 }, 'in');
  }
  say(b + 3.6, 'They knock over everything, very politely, and take the parking spots.');
  K('brth', dragonLandsT + 0.7, 0.35, { s: 0.7 }, 'back');
  K('brth', dragonLandsT + 1.8, 0.3, { s: 0 }, 'in');
  say(
    dragonLandsT + 1.3,
    flightT >= NO
      ? 'Everything is flattened except the L, which is still running. So is the overnight parking ban.'
      : 'Nothing is left standing. The overnight parking ban is still in effect.',
  );
  return dragonLandsT + 4;
}

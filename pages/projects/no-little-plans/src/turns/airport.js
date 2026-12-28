// The west branch and the airport, and what happens to an airport with no tower.

function openAirport(t, now) {
  // they unroll the runway like a carpet, then build the terminal
  cam(t - 0.3, 20, 340, 1.5);
  say(t, 'The spare track goes out west.');
  trackPieces.tW.forEach((d, i) => {
    const p = alongPath(FLY.P, FLY.C, d);
    dropPiece('tW', i, t + i * 0.17);
    bits(t + i * 0.17 + 0.1, p[0], p[1] / 2 - p[2], 3, ['#ffe27a', '#fff'], { r0: 8, r1: 30, h: 20, size: [2, 4] });
  });
  t += 1.1;
  const H = crew(t - 2, 60, 380, 2),
    r0 = Math.max(
      t,
      ...H.map((i, k) =>
        walkTo(i, Math.max(busyUntil[i] || 0, t - 1.6), RUNWAY_A[0] + 26 + k * 18, RUNWAY_A[1] + 4 + k * 10, 480),
      ),
    );
  runwayT = r0;
  H.forEach((i, k) => {
    job(i, r0, r0 + 1.6, 'push', -1);
    go('mn' + i, r0, 1.6, RUNWAY_B[0] + 26 + k * 18, RUNWAY_B[1] + 4 + k * 10, 'io');
  });
  const e = buildUp(r0 + 1.7, 'term', TERM.x, TERM.y + 10, 84, 1.6, H);
  K('apr', r0 + 1.2, 0.5, { o: 1 });
  [0, 1].forEach(k => K('gj' + k, e + 0.1 + k * 0.25, 0.6, { s: 0.8 }, 'el'));
  K('wsk', e + 0.5, 0.6, { s: 1 }, 'el');
  K('rlt', e + 0.6, 0.3, { o: 1 });
  hop(e);
  say(e, 'And an airport at the end of it.');
  up(e + 0.1, 'train', 4, TERM.x + 20, TERM.y - 110, 'The west branch.');
  [9, 14].forEach((i, k) => {
    if (!lived || here.has(i)) return;
    here.add(i);
    const a = e + 0.4 + k * 0.25;
    K('mn' + i, a, 0.01, { x: TERM.x + 66, y: TERM.y + 20, g: TERM.y + 20 });
    K('mn' + i, a + 0.01, 0.25, { s: 1 }, 'back');
    walkTo(i, a + 0.25, FOLK[i][0], FOLK[i][1], 420);
  });
  return homes('fire', e + 0.2, 0.5) + 0.4;
}
function midnight(t) {
  // nobody built a tower, so the bulldozers come
  airportTurn = 'shut';
  const n = t + 0.1;
  cam(t, -60, 360, 1.45);
  K('night', n, 0.9, { o: 0.62 }, 'lin');
  say(n + 0.4, 'Midnight. The airport still has no control tower.');
  [0, 1].forEach(i => {
    K('dz' + i, n + 0.8, 0.01, { o: 1 });
    [
      [0.8, 1.1, 0.02 + i * 0.3, 'io'],
      [1.9, 2.2, 0.8 + i * 0.12, 'lin'],
      [4.1, 0.8, 1.02 + i * 0.08, 'out'],
    ].forEach(([a, d, k, z]) => {
      const p = runwayPoint(k);
      K('dz' + i, n + a, d, { x: p[0], y: p[1] }, z);
    });
    K('dz' + i, n + 4.5, 0.5, { o: 0 });
  });
  RUNWAY_XS.forEach((q, i) => {
    const a = n + 2.2 + i * 0.6;
    K('x' + i, a, 0.4, { s: 1 }, 'back');
    bits(a, q[0], q[1], 7, ['#8a5a38', '#b07b50', '#4b5661'], { r0: 16, r1: 56, h: 36, size: [3, 8] });
  });
  shake('all', n + 2, 1.9, 2);
  say(n + 2.1, 'Somebody has sent the bulldozers.');
  K('night', n + 4.6, 1, { o: 0 }, 'lin');
  airportShutTurn = turnEnds.length - 1;
  K('rlt', n + 5, 0.3, { o: 0 });
  say(n + 5.1, 'By morning the runway is useless.');
  return n + 6;
}
// a turn later the rubble is gone and it is a park
function parkIt(t) {
  cam(t - 0.3, -60, 360, 1.45);
  say(t, 'The old airport becomes a park.');
  RUNWAY_XS.forEach((q, i) => {
    K('x' + i, t + 0.3 + i * 0.2, 0.35, { s: 0 }, 'in');
    dust(t + 0.4 + i * 0.2, q[0], q[1]);
  });
  parkT = t + 0.8;
  K('term', t + 0.9, 0.9, { u: 0 }, 'in');
  K('apr', t + 0.9, 0.6, { o: 0 });
  for (const id of ['gj0', 'gj1', 'wsk']) K(id, t + 0.6, 0.3, { s: 0 }, 'in');
  rubble(t + 0.9, TERM.x, TERM.y, 66, 0.9);
  PARK_THINGS.forEach((q, i) => {
    const a = t + 1.7 + i * 0.16;
    K('pk' + i, a, 0.6, { s: 1 }, 'el');
    bits(a, q[0], q[1], 4, ['#8a5a38', '#a6dc36'], { r0: 8, r1: 26, h: 20, size: [2, 5] });
  });
  return t + 1.7 + PARK_THINGS.length * 0.16 + 1.2;
}
function ferry(t, now) {
  // last turn, an open runway, and nobody who can fly
  cam(t, -120, 400, 1.15);
  PATH = SWIM;
  flightT = nextAngle(t + 0.6, WEST_EXIT);
  const w = timeAtDistance(distanceAt(SWIM, -300, 474));
  K('fm3', t, 0.4, { s: 1 }, 'back');
  cam(w - 1.6, -250, 460, 1.25);
  for (let i = 0; i < 4; i++)
    bits(w - 0.3 + i * 0.22, -280 - i * 40, 468 + i * 26, 14, ['#ffd21f', '#7cc93a', '#8f602e', '#ffe25a'], {
      r0: 30,
      r1: 110,
      h: 90,
      size: [5, 12],
    });
  bump(w, 6);
  hop(timeAtDistance(distanceAt(SWIM, -158, 392)));
  say(w + 0.3, 'Nobody at the controls can fly. The train is in a cornfield now.');
  return w + 3.4;
}

// The person, their house, and the houses everyone else builds.

TURNS.person = function (t, now, was) {
  const [X, Y] = FOLK[15];
  here.add(15);
  K('mn15', t, 0.01, { x: -520, y: 446, g: 446 });
  K('mn15', t + 0.05, 0.2, { s: 1.15 });
  go('mn15', t + 0.15, 3.6, X, Y, 'lin');
  up(t + 0.6, 'person', 1, 0, 0, 'A person walks in with a suitcase.');
  job(15, t + 3.9, t + 4.7, 'cheer');
  cam(t, -60, 430, 1.5);
  cam(t + 1.7, 170, 450, 1.7);
  let e = t + 4.9;
  if (Object.keys(was).length) e = homes('river', e - 0.4);
  return e;
};
function buildHome(t) {
  cam(t - 0.3, 170, 440, 1.9);
  const e = buildUp(t + 0.1, 'home', HOME.x, HOME.y, 46, 2.2, [15]);
  homeT = e - 2.4;
  up(e, 'person', 2, HOME.x - 60, HOME.y - 70, 'The person builds a house.');
  job(15, e, e + 1.3, 'cheer');
  return e + 1.6;
}
function rebuild(t) {
  const q = buildUp(t, 'flat', HOME.x, HOME.y, 50, 2, crew(t, HOME.x, HOME.y, 2, 15));
  up(q, 'person', 4, HOME.x - 64, HOME.y - 96, 'The house comes back in brick.');
  return q + 1;
}
// the two-flats: whoever just arrived builds them
function homes(it, t, quick = 1) {
  if (!lived) return t;
  let e = t;
  TOWN.forEach((b, i) => {
    if (b[7] !== it) return;
    const w = crew(t, b[0], b[1], 1);
    if (!w.length) return;
    const a = walkTo(w[0], Math.max(t, busyUntil[w[0]] || 0), b[0] - 26, b[1] + 12, 430),
      d = 1.3 * quick + 0.2;
    job(w[0], a, a + d, 'hammer', 1);
    raise('tw' + i, a, d);
    rubble(a, b[0], b[1], 22, d);
    busyUntil[w[0]] = wt(a + d);
    e = Math.max(e, a + d);
  });
  return e + 0.3;
}

// Snow, streets, towers, the dinosaur, the flight, the market and the big oven.

TURNS.snow = function (t, now, was, o) {
  K('flk', t, 0.8, { o: 1 });
  up(t + 0.6, 'snow', 1, 0, 0, 'It starts snowing.');
  if (now.snow >= 2) {
    cam(t + 1.2, 440, 370, 1.12);
    blanket(t + 0.5);
    K('cov', t + 1.5, 1.5, { o: 1 }, 'lin');
    K('char', t + 1, 2, { o: 0 }, 'lin');
    plowT = t + 2.4;
    streetsT = t + 2.8;
    hop(plowT);
    for (let k = 0; k < 14; k++) {
      const a = plowT + 0.2 + k * 0.2,
        q = pos(trainAt(a) + 10);
      bits(a, q[0], q[1] / 2 - 40, 3, ['#fff', '#e3f0f8'], { r0: 20, r1: 60, h: 46, size: [4, 9] });
    }
    K('hole', streetsT + 0.4, 0.5, { s: 0 }, 'in');
    PUDDLES.forEach((q, k) => !q[3] && dryUp(k, t + 0.8)); // the last puddle goes under the snow
    STREETS.forEach((q, i) => K('st' + i, streetsT + ((i * 5) % 12) * 0.14, 0.01, { o: 1 }));
    up(streetsT + 1.7, 'snow', 2, 790, 560, 'The train plows, and the streets turn out to be a perfect grid.');
    K('flk', streetsT + 3.2, 1.5, { o: 0.45 });
    return bigCity(streetsT + 3, now, was);
  }
  if (!was.river) {
    K('cov', t + 1, 2.2, { o: 0.4 }, 'lin');
    K('flk', t + 3, 1.2, { o: 0 });
    say(t + 2.2, 'It lands in the swamp and turns to slush.');
    return t + 4.2;
  }
  blanket(t + 0.5);
  K('cov', t + 1.5, 1.5, { o: was.train ? 0.72 : 1 }, 'lin');
  K('char', t + 1, 2, { o: 0 }, 'lin');
  if (now.corn > 1 && now.corn < 4) K('cold', t + 1.5, 1, { s: 1 }, 'out');
  if (loopT >= NO) {
    freezeT = t + 2.4;
    K('ice', t + 1.8, 1.2, { o: 0.92 }, 'lin');
    K('flow', t + 2, 0.6, { o: 0 });
    K('chr3', t + 3.2, 0.6, { s: 1 }, 'el');
    K('flk', t + 4, 1, { o: 0.5 });
    say(t + 2.2, 'There is nothing to plow it with. The river freezes.');
    return t + 4.8;
  }
  plowT = t + 2.6;
  K('pile', t + 3.2, 1, { s: 1 }, 'el');
  bits(t + 3.2, 640, 500, 12, ['#fff', '#dbe8f1'], { r0: 30, r1: 80, size: [5, 10] });
  K('flk', t + 3.6, 1.4, { o: 0 });
  say(t + 3, 'There is no cleared land for streets, so it all gets plowed into one pile.');
  return t + 5.2;
};
// once there are streets, the city goes up one thing at a time
function bigCity(t, now, was) {
  let M = t;
  if (now.river === 3) M = buildBridge(M);
  if (now.dog >= 3) M = growTowers(M, was);
  if (now.critter === 3) M = digUpDinosaur(M);
  if (now.train === 5) M = takeOff(M);
  if (now.snow === 3) M = openMarket(M);
  if (now.fire === 4) M = bigOven(M);
  K('flk', M, 1.5, { o: 0.4 });
  return M;
}
// the new streets run straight into the river, so somebody on each bank gets to work
function buildBridge(t) {
  const [x, y] = BRIDGE;
  cam(t - 0.4, x, y - 30, 1.7);
  say(t, 'The streets run into the river, so it gets a bridge.');
  const near = crew(t, x + 24, y - 40, 1),
    far = crew(t, x - 22, y + 66, 1),
    b = Math.max(
      t + 0.4,
      ...near.map(i => walkTo(i, Math.max(t, busyUntil[i] || 0), x + 26, y - 36, 480)),
      ...far.map(i => walkTo(i, Math.max(t, busyUntil[i] || 0), x - 24, y + 64, 480)),
    );
  near.concat(far).forEach(i => {
    job(i, b, b + 1.8, 'hammer', near.includes(i) ? -1 : 1);
    job(i, b + 1.8, b + 3, 'cheer');
    busyUntil[i] = wt(b + 3);
  });
  raise('brg', b, 1.8);
  rubble(b, x, y + 30, 46, 1.8);
  bridgeT = wt(b + 1.8);
  up(b + 1.8, 'river', 3, x + 80, y - 70, 'A bridge.');
  return b + 3;
}
// the burnt hot dog becomes the tallest tower, and the little ones follow
function growTowers(t, was) {
  cam(t - 0.2, 640, 190, 1.35);
  const H = crew(t - 2, DOG.x, DOG.y, 2),
    u =
      Math.max(
        t,
        ...H.map((i, k) =>
          walkTo(i, Math.max(busyUntil[i] || 0, t - 2), DOG.x + (k ? 64 : -62), DOG.y + (k ? 20 : 18), 520),
        ),
      ) - 2.4;
  H.forEach((i, k) => {
    job(i, u + 2.4, u + 5, 'hammer', k ? -1 : 1);
    job(i, u + 5, u + 6.4, 'cheer');
  });
  K('dog', u + 2.3, 0.3, { sy: 0.7, sx: 1.2 }, 'io');
  K('dog', u + 2.6, 0.12, { s: 0 }, 'in');
  K('dgs', u + 2.7, 0.01, { o: 0 });
  raise('sear', u + 2.55, 2.3);
  rubble(u + 2.55, DOG.x, DOG.y, 52, 2.3);
  K('hsh', u + 2.6, 0.3, { s: 1.15 });
  shake('all', u + 2.3, 0.35, 2.5);
  bump(u + 2.65, 5);
  towerLitT = u + 4.8;
  bits(u + 2.6, DOG.x, DOG.y - 30, 18, ['#4a4552', '#77717f', '#ffcf24'], { r0: 50, r1: 110, h: 60, size: [6, 13] });
  up(u + 4.6, 'dog', 3, DOG.x + 112, DOG.y - 205, 'The burnt hot dog becomes the tallest thing in town.');
  LANDMARKS.forEach((q, i) => grow(i, u + 3.4 + i * 0.5));
  if (was.critter === 2 && boardT >= NO) K('pig', u + 2.6, 0.4, { y: DOG.y - 272 }, 'back');
  [0, 1, 2].forEach(i => K('jt' + i, u + 6.4 + i * 0.4, 0.8, { o: 1 }));
  return u + 6.4;
}
// rats do what rats do: they dig
function digUpDinosaur(M) {
  cam(M - 0.3, 1030, 490, 1.6);
  [0, 1, 2, 3].forEach(i => {
    K('cr' + i, M, 0.01, { o: 1, x: 1010 + i * 14, y: 436, sx: -1 });
    const [x, y] = RINK;
    go(
      'cr' + i,
      M + 0.05,
      0.9,
      ...[
        [x - 60, y - 14],
        [x + 62, y - 14],
        [x - 50, y + 16],
        [x + 54, y + 16],
      ][i],
      'out',
    );
    K('cr' + i, M + 1, 0.01, { sx: i % 2 ? -1 : 1 });
    for (let k = 0; k < 6; k++) {
      K('cr' + i, M + 1 + k * 0.26, 0.13, { r: 12 }, 'io');
      K('cr' + i, M + 1.13 + k * 0.26, 0.13, { r: -6 }, 'io');
    }
    K('cr' + i, M + 2.6, 0.1, { r: 0 });
  });
  bits(M + 1.1, ...RINK, 26, ['#8a5a38', '#b07b50', B0], { r0: 24, r1: 80, h: 70, size: [4, 8], spread: 1.3 });
  K('dig', M + 1.1, 1.1, { s: 1 }, 'out');
  K('skl', M + 2.1, 0.5, { s: 1 }, 'back');
  rexT = M + 4.1;
  // it leaves in pieces and puts itself together on the train
  K('skl', rexT - 1, 0.15, { s: 0 }, 'in');
  cam(rexT - 0.95, 500, 320, 1.3);
  const q = pos(trainAt(rexT) - 20),
    rx = q[0],
    ry = q[1] / 2 - 75;
  bits(rexT - 1, ...RINK, 14, [B0, '#e9dcb8'], { to: [rx, ry], h: 170, size: [5, 9], dur: [0.8, 1], spread: 0.15 });
  poof(rexT, rx, ry);
  K('fPig', rexT, 0.01, { s: 0 });
  K('fRex', rexT, 0.5, { s: 1 }, 'back');
  up(rexT, 'critter', 3, rx - 10, ry - 120, 'The rats dig up a dinosaur, and it takes the pigeon’s train.');
  return rexT + 2.2;
}
// four rats with batons wave the train off
function takeOff(M) {
  const BAT = [0.12, 0.38, 0.64, 0.9].map(k => runwayPoint(k, 34));
  cam(M - 0.3, -60, 350, 1.5);
  BAT.forEach(([x, y], i) => {
    const a = M + i * 0.14;
    K('cr' + i, a - 0.02, 0.01, { x: 220 + i * 20, y: 372 + i * 8, sx: -1 });
    go('cr' + i, a, 0.9, x, y, 'out');
    K('cr' + i, a + 0.9, 0.01, { sx: i < 2 ? -1 : 1 });
    for (let k = 0; k < 22; k++) {
      K('cr' + i, a + 1 + k * 0.36, 0.18, { r: -9 }, 'io');
      K('cr' + i, a + 1.18 + k * 0.36, 0.18, { r: 7 }, 'io');
    }
  });
  M += 1.2;
  PATH = FLY;
  flightT = nextAngle(M + 0.2, WEST_EXIT);
  wingsT = timeAtDistance(RUNWAY_S + 20);
  wide(wingsT - 0.8);
  takeoffT = timeAtDistance(distanceAt(FLY, -158, 392));
  landedT = timeAtDistance(PATH.LF);
  up(takeoffT + 0.3, 'train', 5, -60, 250, 'The train takes off.');
  hop(takeoffT);
  hop(takeoffT + 0.5);
  hop(takeoffT + 1);
  bits(takeoffT - 0.6, ...runwayPoint(0.5), 14, ['#fff', '#e8f4fa'], {
    flat: 1,
    r0: 20,
    r1: 60,
    size: [6, 13],
    spread: 0.7,
  });
  return landedT + 0.4;
}
function openMarket(M) {
  cam(M - 0.2, 390, 560, 1.7);
  [['xtree', 404, 626], ...HUTS.map((q, i) => ['hut' + i, ...q])].forEach(([id, x, y], i) => {
    const a = M + i * 0.22;
    K(id, a, 0.01, { y: y - 330, s: 1, r: -9 });
    K(id, a + 0.01, 0.5, { y }, 'in');
    K(id, a + 0.01, 0.5, { r: 4 }, 'io');
    K(id, a + 0.51, 0.3, { r: 0 }, 'el');
    K(id, a + 0.51, 0.07, { sy: 0.7, sx: 1.15 });
    K(id, a + 0.58, 0.5, { sy: 1, sx: 1 }, 'el');
    bits(a + 0.5, x, y, 5, ['#fff', '#dbe8f1'], { r0: 16, r1: 44, h: 24, size: [3, 7] });
  });
  up(M + 1.6, 'snow', 3, 300, 520, 'A Christmas market pops up.');
  cam(M + 2.3, 960, 510, 1.7);
  say(M + 2.8, 'And a rink, out on the peninsula.');
  K('dig', M + 3, 0.2, { s: 0 });
  K('rink', M + 3, 0.8, { s: 1 }, 'el');
  bits(M + 3, ...RINK, 14, ['#fff', '#dbe8f1'], { r0: 24, r1: 70, h: 30, size: [3, 8] });
  return M + 4.6;
}
function bigOven(M) {
  const { x, y } = KITCHEN;
  cam(M - 0.2, 540, 390, 1.7);
  const q = M + 0.2;
  go('chef', q, 0.35, CHEF.bigX, CHEF.y + 2, 'lin');
  job('chef', q + 0.35, q + 1.7, 'hammer', 1);
  job('chef', q + 1.7, q + 2.8, 'cheer');
  [1.12, 1.25, 1.4].forEach((z, k) => {
    K('ovn', q + 0.2 + k * 0.5, 0.1, { sy: 0.84, sx: 1.1 });
    K('ovn', q + 0.3 + k * 0.5, 0.38, { s: z, sy: 1, sx: 1 }, 'back');
    bits(q + 0.3 + k * 0.5, x, y, 8, ['#c4634a', '#99432f', '#e5cd9d'], { r0: 30, r1: 90, h: 40, size: [4, 9] });
    bump(q + 0.35 + k * 0.5, 3 + k * 2);
  });
  up(q + 1.8, 'fire', 4, x - 8, y - 172, 'The little kitchen is now a very big oven.');
  return q + 3;
}

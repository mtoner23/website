// The first line and its station, the Loop, the north line, and hauling rubble to the lake.

TURNS.train = function (t, now, was) {
  trainInT = t + 0.2;
  cam(t, 230, 500, 1.3);
  say(t, 'One track comes in from the south.');
  const arrives = d => trainInT + (1 - Math.sqrt(1 - clamp((d + 1500) / (1500 + STUB)))) * 3.6;
  trackPieces.tS.forEach(
    (d, i) => d < RAMP_FROM && dropPiece('tS', i, Math.max(t + 0.02, arrives(d) - 0.4 - i * 0.004)),
  );
  trackPieces.tG.forEach((d, i) => dropPiece('tG', i, Math.max(t + 0.3, arrives(Math.min(d, STUB)) - 0.6)));
  const st = southAt(STUB, 0),
    a = trainInT + 3.5;
  // whoever is on this bank builds the station. If there is nobody, the train brings its own
  const builder = crew(t, STATION[0], STATION[1], 1),
    settle = builder.length ? 0 : 1.3;
  if (builder.length) buildUp(t + 0.3, 'stn', STATION[0], STATION[1], 44, 1.9, builder);
  else {
    K('stn', a + 0.1, 0.01, { x: st[0], y: st[1] / 2 - GROUND_Z - 14, s: 0.2, u: 1 });
    K('stn', a + 0.12, 0.7, { s: 1 }, 'out');
    arc('stn', a + 0.12, 0.8, STATION[0], STATION[1], 90);
    K('stn', a + 0.92, 0.08, { sy: 0.7, sx: 1.15 });
    K('stn', a + 1, 0.6, { sy: 1, sx: 1 }, 'el');
    dust(a + 0.92, STATION[0], STATION[1] + 12);
    bump(a + 0.92, 6);
  }
  cam(t + 1.8, 390, 440, 1.6);
  K('bst', a - 1, 0.35, { s: 1 }, 'back');
  bump(a, 3);
  bits(a, st[0], st[1] / 2 - GROUND_Z, 8, ['#fff', '#dfe8ee'], { smoke: 1, h: 40, size: [6, 12] });
  up(a - 0.4, 'train', 1, 0, 0, 'The end of the line is right here.');
  hop(a);
  if (!was.river) {
    for (let k = 0; k < 5; k++) shake('all', a + 0.4 + k * 0.3, 0.2, 2);
  }
  // the crowd comes out of the station and spreads out on this side of the river
  if (!lived) return a + 1.6 + settle;
  let e = a + 1;
  [8, 6, 4, 12, 13, 5, 10, 11].forEach((i, k) => {
    const q = a + 0.3 + settle + k * 0.26;
    here.add(i);
    K('mn' + i, q, 0.01, { x: STATION[0] + 40, y: STATION[1] + 8, g: STATION[1] + 19 });
    K('mn' + i, q + 0.01, 0.2, { s: 1 }, 'back');
    busyUntil[i] = wt(walkTo(i, q + 0.2, FOLK[i][0], FOLK[i][1], 300));
    e = Math.max(e, q + 1);
  });
  cam(a + 1.6, 480, 380, 1.3);
  return Math.max(homes('train', a + 2.2 + settle), e + 1);
};
// the crowd needs a way round, so the line becomes a square
function loopIt(t) {
  cam(t, 430, 350, 1.35);
  rampT = t + 0.9;
  loopGoT = rampT + RAMP_TIME + 0.4;
  loopT = loopGoT + (2 * -STUB) / TRAIN_SPEED;
  const when = a => loopT - 0.5 + ((((a - LOOP_ENTRY) % (2 * PI)) + 2 * PI) % (2 * PI));
  say(t, 'The line becomes a loop, right around the corn.');
  K('bst', t + 0.5, 0.25, { s: 0 }, 'in');
  // first they jack up the end of the line, train and all
  const who = crew(t - 0.6, 420, 530, 2);
  who.forEach((i, k) => {
    walkTo(i, Math.max(t - 0.6, busyUntil[i] || 0), 424 + k * 26, 506 - k * 8, 520);
    job(i, rampT, rampT + RAMP_TIME, 'push', -1);
    job(i, rampT + RAMP_TIME, rampT + RAMP_TIME + 1, 'cheer');
    busyUntil[i] = wt(rampT + RAMP_TIME + 1);
  });
  trackPieces.tG.forEach((d, i) => {
    const y = NODES['tG' + i].b.y;
    K('tG' + i, rampT, RAMP_TIME, { y: y - rampZ(d, 1) + GROUND_Z }, 'io');
    K('tG' + i, rampT + RAMP_TIME + 0.12, 0.01, { s: 0 });
    dust(rampT + 0.1 + i * 0.08, NODES['tG' + i].b.x, y);
  });
  trackPieces.tS.forEach((d, i) => {
    if (d < RAMP_FROM) return;
    if (d < STUB + 10) K('tS' + i, rampT + RAMP_TIME, 0.01, { s: 1 });
    else dropPiece('tS', i, loopGoT + 0.1 + ((d - STUB) / -STUB) * 1.2);
  });
  trackPieces.tL.forEach((d, i) => {
    const a = when(d / LOOP_R),
      [x, y] = loopXY(d / LOOP_R);
    dropPiece('tL', i, a);
    bits(a + 0.1, x, y - TRACK_Z, 3, ['#ffe27a', '#fff'], { r0: 8, r1: 30, h: 20, size: [2, 4] });
  });
  up(loopT + 6, 'train', 2, LOOP.x + 150, LOOP.y - 170, 'A full loop.');
  hop(loopT + 6.1);
  return loopT + 7.4;
}
// the pigeon gets a job, and an express shoots north
function northIt(t) {
  const m = t + 0.2;
  cam(t, 640, 220, 1.5);
  K('hat', m, 0.01, { o: 1 });
  K('hat', m, 0.35, { y: 0 }, 'in');
  K('pig', m + 0.35, 0.06, { sy: 0.8 });
  K('pig', m + 0.41, 0.4, { sy: 1 }, 'el');
  K('case', m + 0.5, 0.4, { s: 1 }, 'back');
  boardT = m + 1.1; // it can catch the train anywhere on the loop
  const cross = nextAngle(boardT + 0.9, LOOP_ENTRY - 2.6),
    x = cross - 1500 / 430;
  expressTs.push(x);
  cam(cross - 1.2, 640, 170, 1.25);
  trackPieces.tN.forEach((d, i) => dropPiece('tN', i, x + (d + LOOP_TO_NORTH + 1500) / 430 - 0.55));
  say(cross, 'And another line shoots north.');
  up(cross + EXPRESS_LEN / 430 - 0.3, 'train', 3, 690, 110, 'All the way to the horizon.');
  return cross + EXPRESS_LEN / 430 + 1.3;
}
// the burned shacks go into the lake, a trainload at a time
function landfill(t, now) {
  const [hx, hy] = HEAP,
    stop = distanceAt(HAUL, hx + 6, hy - 34) + 62,
    DIRT = ['#5a4a3c', '#8a6a4c', '#a08468', '#3a3230'];
  cam(t - 0.4, 840, 430, 1.55);
  say(t, 'What is left of the shacks gets swept into a heap.');
  const who = crew(t, hx, hy, 2),
    ready = Math.max(
      t + 1.4,
      ...who.map((i, k) => walkTo(i, Math.max(t, busyUntil[i] || 0), hx + (k ? 54 : -30), hy + (k ? 6 : 26), 480)),
    );
  haulT = nextAngle(ready + 0.8, HAUL_EXIT);
  // they rake for as long as the train takes to come round
  const each = (haulT - 0.3 - ready) / SHACKS.length;
  who.forEach((i, n) => job(i, ready, haulT - 0.2, 'dig', n ? -1 : 1));
  SHACKS.forEach(([x, y], k) => {
    const a = ready + k * each;
    K('ash' + k, a, 0.4, { s: 0 });
    bits(a, x, y, 9, DIRT, { to: HEAP, fan: 26, h: 50, size: [5, 10], dur: [0.5, 0.65] });
    K('hep', a + 0.5, 0.25, { s: 0.3 + k * 0.12 }, 'back');
  });
  trackPieces.tH.forEach((d, i) => dropPiece('tH', i, Math.max(t, haulT - 1.4) + i * 0.09));
  // one stop at the heap: shovel until it is gone and every car is piled high
  const q0 = haulT + 0.85,
    SHOVEL = 2.4;
  who.forEach((i, n) => {
    job(i, q0 - 0.1, q0 + SHOVEL, 'dig', n ? -1 : 1);
    busyUntil[i] = wt(walkTo(i, q0 + SHOVEL + 0.1, FOLK[i][0], FOLK[i][1], 300));
  });
  for (let j = 0; j < 15; j++) {
    const p = pos(HAUL_S + stop - 28 - (j % 3) * CAR_GAP);
    bits(q0 + j * 0.15, hx, hy - 26 + j, 7, DIRT, {
      to: [p[0], p[1] / 2 - p[2] - 28],
      fan: 16,
      h: 46,
      size: [6, 11],
      dur: [0.35, 0.45],
    });
  }
  K('hep', q0 + 0.2, SHOVEL - 0.2, { s: 0 }, 'lin');
  // one run to the lake. The cars tip out one after another, and the land grows with each
  const end = HAUL.LF - 20,
    go_ = q0 + SHOVEL + 0.1,
    dump = go_ + 1.1;
  haulKeys = [
    [haulT, 0.8, 0, stop],
    [go_, 1, stop, end],
    [dump + 1.5, 1.1, end, 0],
  ];
  loads.push({ from: q0 + 0.3, full: q0 + SHOVEL, dump });
  [
    [0.45, [1066, 410], [1080, 440]],
    [0.75, [1150, 446], [1190, 496]],
    [1, [1000, 535], [950, 580]],
  ].forEach(([z, to, splash], j) => {
    const p = pos(HAUL_S + end - 28 - j * CAR_GAP),
      a = dump + j * 0.35;
    for (let k = 0; k < 3; k++)
      bits(a + k * 0.08, p[0], p[1] / 2 - p[2] - 28, 14, DIRT, {
        to: [to[0] + (k - 1) * 24, to[1] + (k - 1) * 9],
        fan: 34,
        h: 80,
        size: [7, 15],
        dur: [0.55, 0.8],
        spread: 0.3,
      });
    ripple(a + 0.65, ...splash, 3);
    K('penT', a + 0.6, j < 2 ? 0.34 : 0.7, { s: z }, 'back');
    bump(a + 0.65, 6);
  });
  const q = dump + 2.6;
  haulEndT = q;
  K('penR', q, 1.4, { o: 0 }, 'lin');
  say(q - 0.4, 'The city is bigger now.');
  // they want that track back
  trackPieces.tH.forEach((d, i) => {
    const a = q + 0.9 + (trackPieces.tH.length - i) * 0.07,
      p = alongPath(HAUL.P, HAUL.C, d);
    K('tH' + i, a, 0.2, { s: 0 }, 'in');
    bits(a + 0.05, p[0], p[1] / 2 - p[2], 2, ['#8a5c45', '#a8714f'], { r0: 10, r1: 40, h: 40, size: [3, 6] });
  });
  if (now.river === 2) {
    cam(q + 0.2, 420, 400, 1.25);
    reverseT = q + 1;
    hop(reverseT);
    up(reverseT, 'river', 2, 300, 440, 'All that rubble pushes the lake up the river. It runs backwards.');
    K('sign', reverseT + 0.35, 0.7, { s: 0.62 }, 'el');
    bits(reverseT + 0.35, ...SIGN, 6, ['#e5cd9d'], { flat: 1, r0: 20, r1: 40, size: [5, 8] });
    return q + 3;
  }
  return q + 0.8;
}

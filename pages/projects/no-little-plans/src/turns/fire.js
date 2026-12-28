// The Great Fire, the kitchen it leaves behind, and the museums on the new land.

TURNS.fire = function (t, now, was, o) {
  const burn = (i, a) => {
      const q = FLAMES[i];
      K('fl' + i, a, 0.5, { s: q[2] }, 'el');
      bits(a + 0.2, q[0], q[1] - 20, 5, ['#ff6b3d', '#ffd24a'], { r0: 14, r1: 44, h: 46, size: [2, 4] });
      for (let k = 0; k < 5; k++)
        bits(a + 0.3 + k * 0.42, q[0], q[1] - 34 * q[2], 1, ['#6b6570', '#827c88'], {
          smoke: 1,
          h: 90,
          size: [7, 11],
          dur: [1.3, 1.9],
        });
    },
    out = (i, a) => K('fl' + i, a, 0.45, { s: 0 }, 'in');
  K('lamp', t, 0.01, { o: 1, y: -120 });
  K('lamp', t + 0.1, 0.5, { y: 452 }, 'in');
  K('lamp', t + 0.6, 0.3, { r: -9 }, 'out');
  K('lamp', t + 0.9, 0.4, { r: 0 }, 'el');
  say(t + 0.5, 'Somebody left a lantern out.');
  cam(t, 590, 370, 1.7);
  let k0;
  if (was.critter) {
    // out of its hole, into the lantern, and back down again
    K('ratx', t + 0.6, 0.01, { x: RAT_HOLE[0], y: RAT_HOLE[1], g: RAT_HOLE[1], sx: 1 });
    K('ratx', t + 0.62, 0.2, { s: 0.8 }, 'back');
    go('ratx', t + 0.8, 1.2, 584, 456, 'in');
    k0 = t + 2;
    K('ratx', k0 + 0.7, 0.01, { sx: -1 });
    go('ratx', k0 + 0.75, 1, ...RAT_HOLE, 'in');
    K('ratx', k0 + 1.7, 0.15, { s: 0 }, 'in');
  } else if (here.has(15)) {
    k0 = walkTo(15, t + 0.7, 530, 462, 420) + 0.1;
    job(15, k0, k0 + 2.5, 'scared');
  } else k0 = t + 1.6;
  K('lamp', k0, 0.5, { r: 82 }, 'el');
  bits(k0 + 0.1, 572, 450, 8, ['#ffd24a', '#ff6b3d'], { r0: 12, r1: 46, h: 30, size: [3, 6] });
  const runForIt = now.fire < 2 && !was.snow && early(o); // no time to stand and watch: straight to the lake
  if (runForIt) hands().forEach(i => job(i, k0 + 0.4, k0 + 4, 'scared'));
  else
    hands().forEach(i => {
      const [x, y] = i === 7 && wt(k0) < bridgeT ? [470, 494] : [i === 7 ? 212 : 180, 556]; // stay on your own bank
      walkTo(i, k0 + 0.7, x, y, 440);
      job(i, k0 + 0.7, k0 + 5, 'scared');
    });
  up(k0 + 0.2, 'fire', 1, 0, 0, was.critter ? 'A rat knocks the lantern over.' : 'The lantern goes over.');
  cam(k0 + 1.2, 500, 370, 1.2);
  let e = slow(k0 - 0.4, 1.25, () => {
    const t = k0 - 0.4;
    if (was.snow) {
      burn(24, t + 1);
      out(24, t + 2.4);
      bits(t + 2.4, FLAMES[24][0], FLAMES[24][1] - 16, 10, ['#fff', '#dfeaf0'], { r0: 10, r1: 40, h: 30 });
      return t + 3.4;
    }
    if (now.fire >= 2) {
      if (was.person >= 2) {
        burnt = true;
        burn(HOME_FLAME, t + 2.6);
        K('home', t + 3.8, 0.5, { sy: 0.25 }, 'in');
        K('home', t + 4.3, 0.3, { s: 0 });
        out(HOME_FLAME, t + 5);
      }
      Object.entries(SAFE).forEach(([i, [x, y]], k) => {
        if (!here.has(+i)) return;
        const a = walkTo(+i, t + 1 + k * 0.05, x, y, 260);
        job(+i, a, t + 5.4, 'scared');
        busyUntil[i] = wt(walkTo(+i, t + 5.5 + k * 0.08, FOLK[i][0], FOLK[i][1], 260));
      });
      SHACKS.forEach((q, i) => {
        const a = t + 1.2 + i * 0.26;
        burn(i, a);
        K('shk' + i, a + 1.2, 0.5, { sy: 0.3 }, 'in');
        K('shk' + i, a + 1.7, 0.3, { s: 0 });
        K('ash' + i, a + 1.2, 0.6, { s: 1 });
        out(i, a + 2.6);
      });
      STANDS.forEach(([x, y], k) => {
        if (at(NODES['sn' + k], 'u', t) <= 0) return;
        const a = t + 2.6 + k * 0.3;
        bits(a - 0.2, x, y - 24, 12, ['#ff6b3d', '#ffd24a'], { r0: 14, r1: 50, h: 50, size: [3, 6] });
        for (let j = 0; j < 4; j++)
          bits(a + j * 0.35, x, y - 34, 1, ['#6b6570'], { smoke: 1, h: 80, size: [7, 11], dur: [1.2, 1.7] });
        K('sn' + k, a + 0.4, 0.5, { sy: 0.3 }, 'in');
        K('sn' + k, a + 0.9, 0.3, { s: 0 });
      });
      [7, 8].forEach((i, k) => {
        burn(i, t + 2.3 + k * 0.15);
        out(i, t + 4 + k * 0.1);
      });
      K('char', t + 1.6, 1.8, { o: 0.42 }, 'lin');
      K('soot', t + 3, 1.6, { o: 0.82 }, 'lin');
      shake('dogw', t + 3, 0.8, 3);
      if (was.critter === 2 && boardT >= NO) {
        flapT = wt(t + 3);
        arc('pig', t + 3, 0.7, DOG.x - 3, DOG.y - 136, 60, DOG.y + 3);
      }
      if (was.corn >= 2) {
        [10, 11, 12, 13].forEach((i, k) => {
          burn(i, t + 3 + k * 0.12);
          out(i, t + 5.4 + k * 0.1);
        });
        K('ctst', t + 3.4, 1.8, { o: 1 }, 'lin');
        K('cmo', t + 3, 0.05, { s: 0 });
        K('cmo2', t + 3, 0.2, { s: 1 }, 'back');
        K('cmo2', t + 5.8, 0.2, { s: 0 });
        K('cmo', t + 5.9, 0.1, { s: 1 });
        shake('ccob', t + 3.2, 2, 3);
        K('steam', t + 4, 0.5, { o: 1 });
      }
      for (let i = 0; i < 4; i++)
        bits(t + 4 + i * 0.25, 200 + i * 45, 400 + i * 32, 6, ['#fff', '#d6f1ff'], {
          r0: 10,
          r1: 36,
          h: 40,
          size: [4, 8],
        });
      up(t + 4.4, 'fire', 2, 640, 400, 'The river stops it from burning everything else.');
      if (now.corn === 3) up(t + 6, 'corn', 3, LOOP.x + 100, LOOP.y - 250, 'The corn is toasted.');
      return t + (now.corn === 3 ? 7 : 6.2);
    }
    if (early(o)) {
      FLAMES.forEach((q, i) => {
        const a = t + 1.2 + ((i * 7) % 25) * 0.09;
        burn(i, a);
        out(i, a + 3.6 + (i % 5) * 0.12);
      });
      K('char', t + 1.6, 2.2, { o: 0.88 }, 'lin');
      K('fog', t + 1.2, 0.6, { o: 0 });
      if (was.dog) K('soot', t + 2.4, 1.5, { o: 0.85 }, 'lin');
      SHACKS.forEach((q, i) => K('shk' + i, t + 2.8, 0.5, { s: 0 }, 'in'));
      if (was.person >= 2) {
        burnt = true;
        K('home', t + 3, 0.5, { s: 0 }, 'in');
      }
      shake('all', t + 1.3, 1.4, 3);
      const inLake = swim(t + 1.2);
      say(t + 4, 'With no river to stop it, everything burns.');
      return Math.max(t + 6.6, inLake + 0.8);
    }
    burn(24, t + 1);
    out(24, t + 2.6);
    bits(t + 2.6, FLAMES[24][0], FLAMES[24][1] - 16, 8, ['#dfeaf0', '#b9c7d0'], { r0: 10, r1: 40, h: 40 });
    return t + 3.4;
  });
  if (now.fire < 2) return e;
  if (now.fire >= 3) e = kitchen(e - 0.2);
  if (now.person === 4) rebuild(e - 1);
  if (now.train >= 4) {
    e = landfill(e - 0.3, now);
    e = museums(e - 0.4);
    e = openAirport(e - 0.3, now);
  }
  return e;
};
// one guy builds an oven over the last of the fire
function kitchen(t) {
  const { x, y } = KITCHEN,
    station = trainInT < NO;
  cam(t - 0.2, 560, 400, 2);
  K('fl11', t - 1, 0.01, { x, y });
  K('fl11', t - 0.9, 0.4, { s: 1 }, 'el');
  say(t, 'One bit of fire is left. A guy starts making pizzas on it.');
  // he comes out of the station, or from behind the hot dog
  K('chef', t, 0.01, station ? { x: STATION[0] + 44, y: STATION[1] + 14 } : { x: DOG.x - 30, y: DOG.y + 6 });
  K('chef', t + 0.02, 0.2, { s: 1.5 }, 'back');
  go('chef', t + 0.15, 1.1, CHEF.x, CHEF.y, 'lin');
  const a = t + 1.3,
    BUILD = 1.7;
  job('chef', a, a + BUILD, 'hammer', 1);
  K('ovn', a - 0.1, 0.01, { sy: 0.04 });
  K('ovn', a, 0.01, { s: 1 });
  for (let k = 0; k < 5; k++) {
    K('ovn', a + (k * BUILD) / 5, 0.16, { sy: (k + 1) / 5 }, 'out');
    dust(a + 0.08 + (k * BUILD) / 5, x, y);
  }
  K('lamp', a, 0.25, { s: 0 }, 'in'); // the lantern goes in the wall
  K('fl11', a + 0.5, 0.3, { s: 0 });
  const done = a + BUILD;
  K('ovn', done, 0.07, { sy: 0.92, sx: 1.05 });
  K('ovn', done + 0.07, 0.5, { sy: 1, sx: 1 }, 'el');
  job('chef', done, done + 0.9, 'cheer');
  up(done + 0.1, 'fire', 3, x - 8, y - 130, 'It is a kitchen now.');
  return done + 1.9;
}
// the rest of the new land is a park
function peninsulaPark(t) {
  cam(t - 0.3, 1020, 500, 1.7);
  say(t, 'The rest of it is a park.');
  const c = crew(t, 1010, 520, 1);
  c.forEach(i => {
    const a = walkTo(i, Math.max(t - 0.8, busyUntil[i] || 0), 990, 538, 520);
    job(i, a, t + 2.2, 'dig', 1);
    job(i, t + 2.2, t + 3.2, 'cheer');
    busyUntil[i] = wt(t + 3.2);
  });
  PENINSULA_PARK.forEach(([x, y], i) => {
    const a = t + 0.2 + i * 0.15;
    K('ip' + i, a, 0.6, { s: 1 }, 'el');
    bits(a, x, y, 4, ['#8a5a38', '#a6dc36'], { r0: 6, r1: 20, h: 18, size: [2, 5] });
  });
  return t + 2.6;
}
// new land, so: museums
function museums(t) {
  cam(t - 0.3, 1000, 430, 1.45);
  say(t, 'New land by the lake. It gets museums.');
  let e = t;
  const used = [];
  [
    [838, 446, 60],
    [944, 398, 70],
    [1072, 414, 56],
    [1190, 474, 46],
  ].forEach(([x, y, w], k) => {
    const c = crew(t, x, y, 6)
        .filter(i => !used.includes(i))
        .slice(0, 1),
      st = t + k * 0.45,
      a = Math.max(
        st,
        ...c.map(i => {
          used.push(i);
          return walkTo(i, Math.max(t - 1.2, busyUntil[i] || 0), x - w * 0.8, y + 12, 520);
        }),
      );
    c.forEach(i => {
      job(i, a, a + 1.5, 'hammer', 1);
      busyUntil[i] = wt(a + 1.5);
      job(i, a + 1.5, a + 2.6, 'cheer', 1);
    });
    raise('mu' + [3, 0, 1, 2][k], a, 1.5);
    rubble(a, x, y, w * 0.7, 1.5);
    e = Math.max(e, a + 1.5);
  });
  K('pier', e + 0.1, 0.9, { s: 1 }, 'el');
  K('sb_2', e + 0.4, 0.7, { s: 1 }, 'el');
  [0, 1].forEach(k => K('um' + k, e + 0.3 + k * 0.2, 0.6, { s: 1 }, 'el'));
  hop(e);
  return peninsulaPark(e + 0.9);
}

// Rat, then pigeon, and the shacks.

TURNS.critter = function (t, now, was) {
  cam(t - 0.1, 610, 290, 1.8);
  ratWalksT = NO;
  K('hole', t + 0.1, 0.6, { s: 1 }, 'out');
  for (let k = 0; k < 5; k++)
    bits(t + k * 0.17, ...RAT_HOLE, 4, ['#8a5a38', '#b07b50'], { r0: 16, r1: 50, h: 44, size: [4, 8] });
  K('pig', t + 0.01, 0.01, { o: 1, x: RAT_HOLE[0], y: RAT_HOLE[1], sy: 0, s: 0.95, sx: 1 });
  K('pig', t + 0.9, 0.3, { sy: 1.15 }, 'out');
  K('pig', t + 1.2, 0.4, { sy: 1 }, 'el');
  up(t + 0.9, 'critter', 1, 0, 0, 'A rat digs its way up.');
  ratWalksT = t + 1.6;
  go('pig', t + 1.8, 0.9, DOG.x - 88, DOG.y + 12, 'io');
  K('pig', t + 2.7, 0.01, { sx: 1 });
  if (!was.dog) {
    for (let i = 0; i < 4; i++) {
      K('pig', t + 3 + i * 0.45, 0.2, { r: -14 });
      K('pig', t + 3.2 + i * 0.45, 0.25, { r: 0 });
    }
    say(t + 3, 'Nothing to eat yet. The rat can wait.');
    return t + 5;
  }
  if (now.dog < 2) {
    K('pig', t + 3.1, 0.3, { x: DOG.x - 52, y: DOG.y + 6 }, 'in');
    fallen = true;
    K('dog', t + 3.4, 1, { r: 446, y: DOG.y + 4 }, 'in');
    bump(t + 4.4, 9);
    bits(t + 4.4, DOG.x + 45, DOG.y, 14, ['#7fa06a', '#a9c98a'], { r0: 30, r1: 90, size: [4, 9] });
    say(t + 4.5, 'One push and it goes over. You can’t build on a swamp.');
    return t + 6.4;
  }
  const e = t + 2.8;
  K('pig', e, 0.3, { x: DOG.x - 60, y: DOG.y + 6 }, 'io');
  K('dog', e + 0.3, 2.6, { s: 0.6 }, 'lin');
  gnawing = [e + 0.3, e + 2.9];
  for (let i = 0; i < 12; i++) {
    const a = e + 0.4 + i * 0.2;
    K('pig', a, 0.08, { r: -6 - i * 2.2, y: DOG.y + 5 - i * 4.5 }, 'in');
    K('pig', a + 0.09, 0.1, { r: -10 - i * 2.2 }, 'out');
    for (const j of [i * 2, i * 2 + 1]) K('wn' + j, a + 0.08, 0.3, { s: 1 }, 'back');
    K('dogw', a + 0.08, 0.05, { x: 2.5 });
    K('dogw', a + 0.13, 0.06, { x: 0 });
    bits(a + 0.08, DOG.x - 26, DOG.y - 20 - i * 6, 2, ['#efb35d', '#ffd591'], { r0: 20, r1: 50, size: [2, 5], h: 25 });
  }
  K('dog', e + 2.9, 0.12, { sy: 0.9, sx: 1.1 });
  K('dog', e + 3.02, 0.7, { sy: 1, sx: 1 }, 'el');
  hop(e + 3);
  up(e + 2.9, 'dog', 2, DOG.x + 98, DOG.y - 92, 'The bite marks make good windows.');
  K('pig', e + 3.1, 0.4, { r: 0, y: DOG.y + 10 }, 'in');
  LANDMARKS.forEach((q, i) => {
    bits(e + 3.6, DOG.x, DOG.y - 110, 4, ['#3a2a22', '#efb35d'], {
      to: [q[0], q[1]],
      h: 70,
      size: [3, 6],
      dur: [0.7, 0.85],
    });
    K('sa' + i, e + 4.4 + i * 0.15, 0.8, { s: 1.3 }, 'el');
  });
  const f = e + 4.4;
  K('pig', f, 0.8, { sx: 1.4, sy: 1.25 }, 'io');
  pigeonT = f + 1;
  poof(pigeonT, DOG.x - 60, DOG.y + 6);
  K('fRat', pigeonT, 0.01, { s: 0 });
  K('fPig', pigeonT, 0.4, { s: 1 }, 'back');
  K('pig', pigeonT, 0.3, { sx: 1, sy: 1 }, 'el');
  up(pigeonT + 0.1, 'critter', 2, DOG.x - 140, DOG.y - 60, 'The rat has eaten too much. It is a pigeon now.');
  arc('pig', pigeonT + 1.2, 0.8, DOG.x - 3, DOG.y - 136, 34, DOG.y + 3);
  if (!lived) return pigeonT + 2.8;
  // shacks: everybody grabs a hammer
  cam(pigeonT + 1.6, 590, 370, 1.45);
  let end = pigeonT + 2;
  let ws = crew(pigeonT + 1, 650, 440, 3);
  if (!ws.length) ws = [[...here][0]];
  SHACKS.map((q, j) => j).forEach((j, k) => {
    const i = ws[k % ws.length],
      [x, y] = SHACKS[j],
      a = walkTo(i, Math.max(pigeonT + 1, busyUntil[i] || 0), x - 24, y + 8, 480);
    job(i, a, a + 0.55, 'hammer', 1);
    raise('shk' + j, a, 0.55);
    rubble(a, x, y, 16, 0.5);
    busyUntil[i] = wt(a + 0.6);
    end = Math.max(end, a + 0.6);
  });
  say(pigeonT + 1.8, 'Cheap wooden shacks go up all around it.');
  come(1, end - 0.6, 520, 508, 14);
  come(2, end - 0.2, 612, 484, 14);
  end = homes('critter', end - 0.6, 0.4);
  if (!(was.train >= 2 && now.critter === 2)) return end + 0.8;
  return northIt(end - 0.4);
};

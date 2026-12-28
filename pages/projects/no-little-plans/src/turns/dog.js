// The hot dog and the stands.

TURNS.dog = function (t, now, was) {
  cam(t - 0.1, 650, 270, 1.6);
  K('hsh', t, 0.6, { o: 0.4 }, 'in');
  K('dog', t + 0.2, 0.01, { o: 1 });
  K('dog', t + 0.2, 0.55, { y: DOG.y + 3, r: 360 }, 'in');
  const z = t + 0.75;
  bump(z, 8);
  K('dog', z, 0.07, { sy: 0.6, sx: 1.3 });
  K('dog', z + 0.07, 1, { sy: 1, sx: 1, y: DOG.y }, 'el');
  bits(z, DOG.x, DOG.y, 12, ['#8a5a38', '#b07b50'], { r0: 30, r1: 70, size: [4, 8] });
  up(z, 'dog', 1, 0, 0, 'A hot dog plants itself in the ground.');
  if (was.critter) {
    // the rat was here first
    eaten = true;
    const a = z + 1.6;
    K('pig', a, 0.6, { x: DOG.x - 44, y: DOG.y + 6 }, 'in');
    shake('dogw', a + 0.6, 1.8, 4);
    for (let i = 0; i < 5; i++) {
      const b = a + 0.65 + i * 0.36;
      K('dog', b, 0.14, { sy: 0.88 - i * 0.11 });
      K('pig', b, 0.12, { r: -22 }, 'in');
      K('pig', b + 0.14, 0.16, { r: 0, sx: 1.08 + i * 0.08, sy: 1.04 + i * 0.05 });
      bits(b, DOG.x - 10, DOG.y - 50, 4, ['#efb35d', '#c4482a', '#ffcf24'], { r0: 20, r1: 60, size: [3, 7] });
    }
    K('pig', a + 2.7, 0.5, { x: DOG.x - 72, y: DOG.y + 14 }, 'io');
    say(a + 1.2, 'The rat was here first. There goes most of the hot dog.');
    return a + 3.8;
  }
  if (!was.river) {
    K('dog', z + 1.2, 1.6, { r: 375, y: DOG.y + 7 }, 'el');
    say(z + 1.2, 'The ground is still a swamp. The hot dog sinks a little, and leans.');
    return z + 3.2;
  }
  const q = z + 1.2;
  K('dog', q, 0.6, { s: 0.4 }, 'back');
  say(q, 'It takes root.');
  if (!lived || !here.size) return q + 1.8;
  // people see a hot dog and do the obvious thing
  let e = q + 1;
  cam(q + 0.4, 700, 350, 1.75);
  say(q + 0.8, 'A hot dog stand.');
  const used = [];
  STANDS.forEach(([x, y], k) => {
    const c = crew(q + 0.4, x, y, here.size > 2 ? 1 : 2).filter(i => !used.includes(i));
    const i = c[0] ?? [...here][0];
    used.push(i);
    const a = walkTo(i, Math.max(q + 0.5 + k * 0.25, busyUntil[i] || 0), x - 34, y + 8, 470);
    job(i, a, a + 1, 'hammer', 1);
    raise('sn' + k, a, 1);
    rubble(a, x, y, 24, 1);
    busyUntil[i] = wt(a + 1);
    job(i, a + 1, a + 2.2, 'cheer', 1);
    e = Math.max(e, a + 1.1);
  });
  // everybody else gets in line
  const [sx, sy] = STANDS[0];
  crew(q + 0.4, sx, sy, 9)
    .filter(i => !used.includes(i))
    .slice(0, 6)
    .forEach((i, k) => (busyUntil[i] = wt(walkTo(i, e - 0.7 + k * 0.14, sx + 40 + k * 21, sy + 12 + k * 10.5, 430))));
  e += 1.6;
  if (now.train !== 2) return e;
  return loopIt(e, was);
};

// The river arrives, friends come by boat, and somebody waters the corn.

TURNS.river = function (t, now, was) {
  const d = 2.6;
  cam(t, 330, 320, 1.15);
  say(t, 'A river comes in from the west.');
  K('bank', t + 0.2, d, { p: 1 }, 'lin');
  K('bnk2', t + 0.2, d, { p: 1 }, 'lin');
  K('water', t + 0.45, d, { p: 1 }, 'lin');
  K('flow', t + d + 0.4, 0.5, { o: 1 });
  shake('all', t + 0.2, d, 1.5);
  riverT = t + 1.2;
  for (let i = 0; i < 26; i++) {
    const q = RIVER[Math.min(RIVER_N - 1, Math.round((i / 25) * (RIVER_N - 1)))];
    bits(t + 0.3 + (i / 25) * d, q[0], q[1], 4, ['#8a5a34', '#d6f1ff', '#7cc7f0'], {
      r0: 14,
      r1: 46,
      h: 36,
      size: [3, 7],
    });
  }
  const w = t + d + 0.4;
  ripple(w, 672, 656, 4);
  bits(w, 640, 626, 16, ['#d6f1ff', '#7cc7f0'], { r0: 20, r1: 60, spread: 0.4 });
  up(w - 0.2, 'river', 1, 0, 0, 'It drains the swamp into the lake.');
  if (was.dog && !fallen && !eaten) K('dog', w + 0.6, 1.1, { r: 360, y: DOG.y }, 'el');
  if (!lived) return w + 2.4;
  cam(w + 0.6, 280, 420, 1.5);
  friendsT = w + 0.7;
  FRIEND_BOATS.forEach((b, i) => {
    const a = friendsT + b.at + 2.7,
      [x, y] = b.xy;
    if (b.who !== undefined) come(b.who, a, x, y - 8, 34);
  });
  if (now.person === 3) up(friendsT + 3.6, 'person', 3, 190, 410, 'Friends arrive by boat.');
  let e = friendsT + 4.4;
  if (now.corn === 2 && here.has(7)) {
    // a bucket of river water
    const a = walkTo(7, friendsT + 3.9, 234, 438);
    cam(a - 0.6, 350, 390, 1.7);
    job(7, a, a + 0.7, 'dig', -1);
    ripple(a + 0.3, 206, 430, 2);
    const b = walkTo(7, a + 0.75, 374, 404);
    job(7, a + 0.75, b + 0.9, 'push', 1);
    for (let k = 0; k < 4; k++)
      bits(b + 0.1 + k * 0.18, 396, 378, 5, ['#d6f1ff', '#7cc7f0', '#2f8fd8'], {
        to: [LOOP.x, LOOP.y - 4],
        fan: 16,
        h: 30,
        size: [3, 6],
        dur: [0.35, 0.5],
      });
    const g0 = b + 1.1;
    say(g0, 'Somebody waters the corn.');
    K('cspr', g0, 0.14, { sy: 0.7, sx: 1.3 });
    K('cspr', g0 + 0.14, 0.1, { s: 0 });
    K('ccob', g0 + 0.15, 0.01, { s: 0.1 });
    K('ccob', g0 + 0.17, 0.5, { s: CORN_SIZES[1] }, 'back');
    bits(g0 + 0.1, LOOP.x, LOOP.y, 8, ['#8a5a34', '#7cc93a'], { r0: 16, r1: 44, h: 30, size: [3, 7] });
    cornStage = 1;
    job(7, g0 + 0.6, g0 + 1.8, 'cheer', 1);
    up(g0 + 0.7, 'corn', 2, LOOP.x + 70, LOOP.y - 90, 'It starts to grow.');
    e = g0 + 2;
  }
  return homes('river', e - 0.3);
};

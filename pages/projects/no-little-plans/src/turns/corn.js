// The corn: planted, one size bigger each turn, and a tease when it nearly pops.

TURNS.corn = function (t, now, was) {
  cam(t, 400, 370, 1.75);
  let q;
  if (lived) {
    say(t, 'The person has one kernel of corn.');
    const a = walkTo(15, t, 376, 400);
    job(15, a, a + 1.1, 'dig', 1);
    for (let k = 0; k < 4; k++)
      bits(a + 0.1 + k * 0.25, LOOP.x - 14, LOOP.y + 6, 3, ['#8a5a34', '#6b4426'], {
        r0: 8,
        r1: 26,
        h: 26,
        size: [2, 5],
      });
    bits(a + 1.1, 392, 380, 1, ['#ffd21f'], { to: [LOOP.x, LOOP.y], fan: 1, h: 46, size: [6, 7], dur: [0.6, 0.62] });
    job(15, a + 1.1, a + 1.6, 'carry', 1);
    q = a + 1.75;
  } else {
    bits(t + 0.1, LOOP.x, LOOP.y - 420, 1, ['#ffd21f'], {
      to: [LOOP.x, LOOP.y],
      fan: 1,
      h: 4,
      size: [7, 8],
      dur: [0.8, 0.82],
    });
    say(t, 'One kernel of corn lands in the mud.');
    q = t + 0.95;
  }
  K('cspr', q, 0.6, { s: 1.15 }, 'el');
  bits(q, LOOP.x, LOOP.y, 9, ['#8a5a34', '#6b4426', '#7cc93a'], { r0: 14, r1: 44, h: 34, size: [3, 6] });
  hop(q + 0.1);
  up(q, 'corn', 1, 0, 0, 'It sprouts.');
  if (was.river) {
    K('cspr', q + 1.2, 1.2, { sy: 0.62, r: 16 }, 'io');
    say(q + 1.2, 'Nobody waters it.');
    return q + 2.8;
  }
  return q + 1.4;
};
// ----- things that happen on their own
// the corn gets one size bigger a turn. Each time, it throws a few kernels at the horizon, and a field comes up where they land
const CORN_SIZES = [0, 0.27, 0.4, 0.57, 0.79, 1.02];
function growCorn(t) {
  const z = CORN_SIZES[++cornStage],
    top = LOOP.y - COB_H * z;
  cam(t - 0.3, 430, 300, 1.15);
  K('ccob', t, 0.22, { sy: 0.8, sx: 1.14 }, 'io');
  K('ccob', t + 0.22, 0.6, { s: z, sy: 1, sx: 1 }, 'el');
  bits(t + 0.25, LOOP.x, LOOP.y, 9, ['#8a5a34', '#7cc93a'], { r0: 40 * z + 14, r1: 90 * z + 30, h: 36, size: [3, 8] });
  if (z > 0.7) bump(t + 0.3, 3);
  say(t, 'The corn gets bigger.');
  (cornStage < 4 ? [cornStage - 2] : cornStage === 4 ? [2] : [3, 4]).forEach((f, j) => {
    const [X, Y, w] = FARMS[f],
      a = t + 0.75 + j * 0.15;
    bits(a, LOOP.x, top + 16 * z, 9, ['#ffd21f', '#ffe25a'], {
      to: [X, Y],
      fan: w * 0.45,
      h: 150,
      size: [5, 8],
      dur: [0.85, 1],
    });
    K('ccob', a, 0.06, { sy: 0.95 });
    K('ccob', a + 0.06, 0.3, { sy: 1 }, 'el');
    K('fm' + f, a + 0.95, 0.01, { s: 1, sy: 0.05 });
    K('fm' + f, a + 0.96, 0.6, { sy: 1 }, 'back');
    bits(a + 0.95, X, Y, 12, ['#8f602e', '#6db82a', '#ffd21f'], { r0: w * 0.3, r1: w * 0.8, h: 26, size: [3, 7] });
  });
  return t + 2.4;
}
function tease(t, now) {
  // so close: it shakes, a few kernels go, and that is all
  cam(t - 0.2, 430, 300, 1.7);
  shake('ccob', t + 0.3, 1.6, 4);
  K('cmo', t + 0.4, 0.05, { s: 0 });
  K('cmo2', t + 0.4, 0.2, { s: 1.2 }, 'back');
  K('steam', t + 0.3, 0.4, { o: 1 });
  K('ccob', t + 0.6, 0.8, { sx: 1.12 }, 'io');
  [0, 1, 2, 3, 4].forEach(i => {
    const a = t + 1.3 + i * 0.34;
    K('tz' + i, a, 0.3, { s: 1 }, 'back');
    bits(
      a,
      LOOP.x + NODES['tz' + i].b.x * CORN_SIZES[cornStage],
      LOOP.y + NODES['tz' + i].b.y * CORN_SIZES[cornStage],
      3,
      POP_COLORS,
      { pop: 1, gy: LOOP.y + 30, r0: 40, r1: 150, h: 90, size: [7, 11], dur: [0.8, 1.1] },
    );
    K('ccob', a, 0.05, { sy: 1.03 });
    K('ccob', a + 0.05, 0.2, { sy: 1 });
  });
  K('ccob', t + 3.2, 0.7, { sx: 1 }, 'el');
  K('cmo2', t + 3.4, 0.15, { s: 0 });
  K('cmo', t + 3.5, 0.1, { s: 1 });
  say(t + 3.3, 'A few kernels go. The rest stay put. So close.');
  return t + 5;
}
// fire reaches the farms, and the crop does what the crop does
function popFarms(t) {
  FARMS.forEach(([x, y, w], f) => {
    if (at(NODES['fm' + f], 's', t) < 0.5 || at(NODES['fp' + f], 'o', t + 9) > 0) return;
    K('fp' + f, t + 0.5, 1.4, { o: 1 }, 'lin');
    bits(t + f * 0.15, x, y - 24, 26, ['#ffd46b', '#fff0a8'], {
      pop: 1,
      gy: y + 10,
      r0: 30,
      r1: w * 1.05,
      h: 170,
      size: [6, 11],
      dur: [0.9, 1.4],
      spread: 1.5,
    });
  });
}

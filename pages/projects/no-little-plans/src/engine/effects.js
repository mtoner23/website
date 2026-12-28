// Reusable moments: a building going up, dust, a bump, a level up.

// rings that spread when something hits water
const ripple = (t, x, y, n = 3) => {
  for (let i = 0; i < n; i++) {
    const id = 'rp' + nfx++;
    groundFx += g(id, '<ellipse rx="30" ry="12" fill="none" stroke="#ffffff" stroke-width="3"/>', {
      x,
      y,
      s: 0.15,
      o: 0,
    });
    K(id, t + i * 0.16, 0.01, { o: 0.9 });
    K(id, t + i * 0.16, 0.9, { s: 1.5 + i * 0.2 });
    K(id, t + i * 0.16 + 0.3, 0.6, { o: 0 });
  }
};
const up = (t, id, lv, x, y, cap) => {
  events.push({ t: wt(t), id, lv, cap });
  if (lv < 2) return;
  const n = 'lv' + nfx++;
  frontFx += g(
    n,
    `<text text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" font-size="30" fill="#ffd21f" stroke="${INK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">LEVEL UP!</text>`,
    { x, y, s: 0, r: -14 },
  );
  K(n, t, 0.55, { s: 1, r: -4 }, 'back');
  K(n, t, 1.5, { y: y - 26 });
  K(n, t + 1.25, 0.3, { s: 0 }, 'in');
};
const say = (t, cap) => cap && events.push({ t: wt(t), cap });
const hop = t => hops.push(wt(t));
const BOAT_THROW = 1.2;
const BOARD_TIME = 0.9;
const B0 = '#fbf4e0';
const bump = (t, a) => {
  K('all', t, 0.07, { y: a }, 'out');
  K('all', t + 0.07, 0.6, { y: 0 }, 'el');
  hop(t);
};
const jumps = (i, a, b) => (jumpTimes[i] ??= []).push([wt(a), wt(b)]);
const come = (i, t, x, y, h = 36) => {
  if (!lived || here.has(i)) return;
  here.add(i);
  const [X, Y] = FOLK[i];
  jumps(i, t, t + 0.88);
  K('mn' + i, t, 0.01, { x, y, g: y });
  K('mn' + i, t + 0.01, 0.2, { s: 1 }, 'back');
  arc('mn' + i, t + 0.1, 0.75, X, Y, h);
  busyUntil[i] = wt(t + 1.3); // nobody gets put to work until they have landed
  K('mn' + i, t + 0.85, 0.07, { sy: 0.72, sx: 1.15 });
  K('mn' + i, t + 0.92, 0.4, { sy: 1, sx: 1 }, 'el');
};
// a building goes up floor by floor, kicking up dust as it does
const raise = (id, t, d = 1) => {
  K(id, t, d, { u: 1 }, 'st');
  for (let k = 0; k < 5; k++) {
    K(id, t + (d * (k + 0.55)) / 5, 0.05, { sx: 1.05 });
    K(id, t + (d * (k + 0.55)) / 5 + 0.05, 0.1, { sx: 1 });
  }
  K(id, t + d, 0.07, { sy: 0.93, sx: 1.06 });
  K(id, t + d + 0.07, 0.5, { sy: 1, sx: 1 }, 'el');
};
const rubble = (t, x, y, w = 26, d = 1) => {
  for (let k = 0; k < 5; k++)
    bits(t + (k * d) / 5, x, y + w * 0.22, 4, ['#e5cd9d', '#d2b581'], {
      flat: 1,
      r0: w * 0.7,
      r1: w * 1.7,
      size: [5, 10],
      back: 1,
    });
};
const dryUp = (k, t) => {
  K('ww' + k, t, 1.2, { s: 0 }, 'io');
  K('wr' + k, t + 0.5, 0.8, { sy: 0 }, 'in');
  K('sm_' + k, t + 0.9, 1.3, { o: 0 }, 'lin');
  K('sw' + k, t + 2.25, 0.01, { s: 0 });
};
const poof = (t, x, y) => {
  bits(t, x, y - 20, 14, ['#fff', '#eef6fa', '#dfeaf0'], {
    flat: 1,
    gy: y - 20,
    r0: 20,
    r1: 74,
    size: [9, 17],
    dur: [0.5, 0.8],
  });
  bits(t, x, y - 20, 7, ['#ffd24a', '#fff'], { star: 1, r0: 40, r1: 90, h: 26, size: [4, 8] });
};
const dust = (t, x, y) => bits(t, x, y, 8, ['#e5cd9d', '#d2b581'], { flat: 1, r0: 24, r1: 50, size: [5, 10], back: 1 });
const grow = (i, t) => {
  K('sa' + i, t, 0.2, { s: 0 }, 'in');
  raise('sb' + i, t + 0.15, 1.1);
  rubble(t + 0.15, LANDMARKS[i][0], LANDMARKS[i][1], 30, 1.1);
};
const blanket = t => {
  for (let i = 0; i < 34; i++) K('cb' + i, t + ((i * 13) % 34) * 0.045, 1.2, { s: 1 });
};
const melt = t => {
  for (let i = 0; i < 34; i++) K('cb' + i, t + i * 0.02, 0.6, { s: 0 }, 'in');
};

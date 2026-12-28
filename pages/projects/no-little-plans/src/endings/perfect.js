// The long one, in five parts. Each takes the time it starts and returns the time it ends.

FINALES.perfect = t => fireworks(spellChicago(fillThePage(dyeTheRiver(popTheCorn(t)))));

// everything is ready. The oven roars, two trains go by, and the corn gives in
function popTheCorn(t) {
  cam(t, 450, 290, 1.7);
  const nx = nextAngle(t + 2.6, LOOP_ENTRY - 2.6);
  expressTs.push(nx - 1500 / 430);
  shake('all', t + 0.6, 3.4, 2);
  shake('ccob', t + 0.5, 3.6, 4);
  job('chef', t + 0.6, t + 4.2, 'scared', 1);
  K('cmo', t + 0.6, 0.05, { s: 0 });
  K('cmo2', t + 0.6, 0.2, { s: 1.3 }, 'back');
  K('steam', t + 0.4, 0.5, { o: 1 });
  for (let i = 0; i < 5; i++) {
    K('ovn', t + 0.6 + i * 0.7, 0.15, { s: 1.5 }, 'out');
    K('ovn', t + 0.75 + i * 0.7, 0.4, { s: 1.4 }, 'el');
    bits(t + 0.7 + i * 0.7, KITCHEN.x - 11, KITCHEN.y - 44, 9, ['#ff6b3d', '#ffd24a'], {
      to: [LOOP.x, LOOP.y - 90],
      fan: 40,
      h: 70,
      size: [4, 9],
      dur: [0.55, 0.75],
    });
  }
  for (let i = 0; i < 7; i++) {
    const a = t + 1.4 + i * 0.34;
    K('tz' + i, a, 0.25, { s: 1 }, 'back');
    bits(
      a,
      LOOP.x + NODES['tz' + i].b.x * CORN_SIZES[cornStage],
      LOOP.y + NODES['tz' + i].b.y * CORN_SIZES[cornStage],
      3,
      POP_COLORS,
      { pop: 1, gy: LOOP.y + 30, r0: 40, r1: 160, h: 100, size: [8, 12], dur: [0.8, 1.1] },
    );
  }
  K('ccob', t + 2.6, 1.4, { sx: 1.32, sy: 1.08 }, 'in');
  const popT = t + 4.2;
  cam(popT - 0.15, 440, 330, 1);
  K('ccob', popT, 0.1, { s: 0 });
  K('steam', popT, 0.3, { o: 0 });
  K('ccore', popT, 0.01, { s: 1.02 });
  K('cpop', popT, 0.01, { s: 0.5 });
  K('cpop', popT + 0.01, 1.1, { s: 1 }, 'el');
  // nothing left to hold it up
  cam(popT + 1, 430, 320, 1.75);
  K('ccore', popT + 0.1, 0.5, { r: -7 }, 'el');
  K('ccore', popT + 1.1, 0.5, { r: 6 }, 'io');
  K('cup', popT + 1.5, 0.5, { r: -10 }, 'io');
  K('ccore', popT + 1.9, 0.3, { r: 2 }, 'io');
  K('cup', popT + 2, 0.75, { r: 128 }, 'bo');
  bump(popT + 2.35, 7);
  bits(popT + 2.35, LOOP.x + 70, LOOP.y - 60, 12, POP_COLORS, {
    pop: 1,
    gy: LOOP.y + 30,
    r0: 30,
    r1: 120,
    h: 80,
    size: [8, 13],
    dur: [0.7, 1],
  });
  K('ccore', popT + 3.2, 0.5, { sy: 0.82, r: -9 }, 'bo');
  bump(popT + 3.4, 5);
  bump(popT, 22);
  shake('all', popT, 1.4, 8);
  for (let i = 0; i < 5; i++)
    bits(popT + i * 0.36, LOOP.x, LOOP.y - 130, 32, POP_COLORS, {
      pop: 1,
      gy: LOOP.y + 30,
      r0: 120,
      r1: 900,
      h: 420,
      size: [9, 18],
      dur: [1.4, 2.3],
      spread: 0.42,
    });
  for (let i = 0; i < 8; i++) hop(popT + 0.2 + i * 0.5);
  up(popT + 0.3, 'corn', 4, LOOP.x, LOOP.y - 290, 'The corn pops.');
  boatsT = popT + 0.6;
  bridgeUpT = boatsT + 1;
  return popT + 4.9;
}
function dyeTheRiver(t) {
  cam(t + 0.2, 120, 372, 1.6);
  say(t + 0.2, 'Everything works. There is one job left.');
  t += 0.8;
  const H = hands();
  H.forEach((i, k) => walkTo(i, t, k ? 250 : 60, k ? 436 : 446, 560));
  K('trk', t, 0.01, { o: 1, x: -560, y: 486 });
  go('trk', t + 0.2, 2.4, 102, 378, 'io');
  K('heap', t, 0.01, { s: 1 });
  K('trk', t + 2.6, 0.08, { sx: 0.96 });
  K('trk', t + 2.68, 0.4, { sx: 1 }, 'el');
  say(t + 1.4, 'A truckload of green dye.');
  t += 0.3;
  K('bed', t + 3, 0.9, { r: 44 }, 'io');
  K('pour', t + 3.6, 0.15, { o: 1 });
  K('heap', t + 3.7, 1.6, { s: 0 }, 'in');
  K('pour', t + 5.2, 0.3, { o: 0 });
  ripple(t + 3.8, 184, 388, 8);
  for (let i = 0; i < 7; i++)
    bits(t + 3.8 + i * 0.2, 184, 384, 5, ['#c8ffb0', '#8df04a', '#14c458'], { r0: 12, r1: 46, h: 30, size: [3, 8] });
  wide(t + 4.4, 1.05);
  K('green', t + 3.9, 3, { p: 1 }, 'io');
  greenT = t + 4.6;
  K('plG', t + 6.4, 1.4, { o: 0.85 });
  say(t + 4.2, 'The river turns green, from the hills to the lake.');
  FOLK.forEach((m, i) => {
    K('ht' + i, t + 5 + i * 0.12, 0.01, { s: 1 });
    K('ht' + i, t + 5 + i * 0.12, 0.3, { y: 0 }, 'in');
  });
  hop(t + 5);
  hop(t + 5.8);
  K('bed', t + 5.6, 0.6, { r: 0 }, 'io');
  go('trk', t + 6.3, 2.2, -700, 508, 'in');
  K('trk', t + 8.5, 0.1, { o: 0 });
  return t + 7.4;
}
// the city runs to the edges, and the Bean slips in unannounced
function fillThePage(t) {
  say(t, 'And then it does not stop.');
  wide(t, 0.9);
  K('bean', t + 3, 0.5, { s: 0.36 }, 'back');
  SPRAWL.forEach((q, i) => {
    const a = t + 0.2 + (Math.hypot(q[0] - 430, (q[1] - 385) * 1.6) / 1050) * 3.6;
    raise('sp' + i, a, 0.7);
    if (i % 2) rubble(a, q[0], q[1], 22 * q[2], 0.5);
  });
  shake('all', t + 0.4, 3.4, 1.5);
  for (let i = 0; i < 10; i++) hop(t + i * 0.6);
  return t + 4;
}
// letters drop into the lake
function spellChicago(t) {
  say(t + 0.2, 'Second city, first try.');
  for (let i = 0; i < 7; i++) {
    const x = 726 + i * 76,
      y = 800 - i * 22,
      a = t + 0.2 + i * 0.28;
    K('ch' + i, a, 0.01, { y: y - 620, s: 1, r: i % 2 ? 14 : -14 });
    K('ch' + i, a + 0.01, 0.5, { y, r: 0 }, 'in');
    K('ch' + i, a + 0.51, 0.08, { sy: 0.7, sx: 1.15 });
    K('ch' + i, a + 0.59, 0.8, { sy: 1, sx: 1 }, 'el');
    ripple(a + 0.5, x, y, 3);
    bits(a + 0.5, x, y, 12, ['#d6f1ff', '#fff'], { r0: 24, r1: 80, h: 80, size: [4, 9] });
    bump(a + 0.5, 3);
  }
  return t + 2.2;
}
function fireworks(t) {
  for (let i = 0; i < 26; i++) {
    const x = -420 + ((i * 613) % 1760),
      y = -40 + ((i * 37) % 190),
      a = t + i * 0.3;
    bits(
      a,
      x,
      y,
      16,
      [
        ['#d8122f', '#fff', '#ffd24a'],
        ['#2f8fd0', '#fff', '#7cc7f0'],
        ['#14c458', '#fff', '#c8ffb0'],
      ][i % 3],
      { star: 1, r0: 50, r1: 150, h: 14, size: [6, 13], dur: [0.8, 1.2] },
    );
  }
  for (let i = 0; i < 9; i++)
    bits(t + i * 0.8, LOOP.x, LOOP.y - 50, 18, ['#ffa51f', '#c9772b'], {
      pop: 1,
      gy: LOOP.y + 40,
      r0: 200,
      r1: 900,
      h: 420,
      size: [9, 17],
      dur: [1.6, 2.4],
      spread: 0.6,
    });
  for (let i = 0; i < 14; i++) hop(t + i * 0.6);
  cheerT = t;
  bump(t, 8);
  say(t + 3, ENDINGS.perfect[1]);
  wide(t + 5, 0.92);
  return t + 8.6;
}

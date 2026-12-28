// Which ending you get, and the short ones.

const ENDINGS = {
  perfect: ['A perfect Chicago', 'Everything is at max. Welcome to Chicago, more or less.'],
  animals: ['The animals take over', 'They were here first, and they are better at it. The people move to the lake.'],
  river: ['The river wins', 'You left it until last. The swamp has had time to get ideas.'],
  fire: ['The Great Fire', 'It never really went out. The people are watching from the lake.'],
  winter: ['Endless winter', 'It is April. It is still snowing. Every parking spot has a lawn chair in it.'],
};
const PLAIN = [
  [9, 'Mostly swamp'],
  [12, 'A town, technically'],
  [17, 'A second-rate city'],
  [99, 'So close to a city'],
];
const early = o => {
  const f = o.indexOf('fire'),
    v = o.indexOf('river');
  return f >= 3 && (v < 0 || v > f);
}; // enough to burn, and no river to stop it
const frozen = o => {
  const n = o.indexOf('snow');
  return n >= 5 && o.indexOf('train') > n && o.indexOf('fire') > n && simulate(o.slice(0, n)).critter >= 2;
}; // a whole town, frozen before it had an L to plow it or a fire to thaw it
const endingOf = (o, L) =>
  ORDER.every(i => L[i] === MAXL[i])
    ? 'perfect'
    : o[0] === 'critter'
      ? 'animals'
      : o[7] === 'river'
        ? 'river'
        : early(o)
          ? 'fire'
          : frozen(o)
            ? 'winter'
            : 'plain';
// FINALES[ending](t) adds that ending to the film and returns when it is over
const FINALES = { plain: t => t + 0.6 };
function finale(kind, t) {
  if (kind !== 'perfect') wide(t);
  return FINALES[kind](t);
}
FINALES.animals = t => {
  say(t + 0.2, ENDINGS.animals[1]);
  EXTRA_ANIMALS.forEach((a, i) => {
    if (i < 5) return;
    const q = t + 0.3 + (i - 5) * 0.22;
    poof(q, a[1], a[2]);
    K('an' + i, q, 0.5, { s: 0.72 }, 'el');
  });
  const e = swim(t + 1);
  for (let i = 0; i < 5; i++) hop(t + 0.4 + i * 0.4);
  return Math.max(t + 4.4, e + 1);
};
FINALES.river = t => {
  say(t + 0.2, ENDINGS.river[1]);
  shake('all', t + 0.3, 1.6, 3);
  K('dam', t + 0.3, 1.4, { s: 3 }, 'in');
  K('flood', t + 0.7, 1.8, { o: 0.93 }, 'io');
  FOLK.forEach((m, i) => K('rg' + i, t + 1.6 + i * 0.1, 0.4, { s: 1 }, 'back'));
  [0, 1].forEach(i => K('fb' + i, t + 2.3 + i * 0.3, 0.7, { s: 1 }, 'el'));
  for (let i = 0; i < 4; i++) hop(t + 0.8 + i * 0.35);
  return t + 4.4;
};
FINALES.fire = t => {
  say(t + 0.2, ENDINGS.fire[1]);
  K('char', t + 0.2, 1, { o: 0.95 });
  K('cov', t + 0.2, 1, { o: 0 });
  melt(t + 0.2);
  if (freezeT < NO) thaw(t + 0.8);
  FLAMES.forEach((q, i) => i !== HOME_FLAME && K('fl' + i, t + 0.3 + i * 0.03, 0.5, { s: q[2] * 1.15 }, 'el'));
  const e = swim(t + 1);
  for (let i = 0; i < 4; i++) hop(t + 0.3 + i * 0.3);
  return Math.max(t + 4, e + 1);
};
// the fire gets the river ice too, and the fishing hut goes down with it
function thaw(t) {
  thawT = t + 0.8;
  K('ice', t, 1.2, { o: 0 }, 'lin');
  K('flow', t + 0.8, 0.6, { o: NODES.flow.b.o });
  K('cold', t, 0.6, { s: 0 }, 'in');
  K('flk', t, 0.8, { o: 0 });
  const key = 'river>snow',
    hut = 'lb' + LOT_KEYS.indexOf(key);
  if (at(NODES[hut], 'u', wt(t)) < 0.5) return;
  shake('all', t + 0.6, 0.3, 2);
  K(hut, t + 0.9, 0.6, { r: -16 }, 'io');
  K(hut, t + 1.5, 0.7, { s: 0 }, 'in');
  ripple(t + 1.4, ...SPOT[key], 4);
}
// everyone runs for the lake and jumps in
function swim(t) {
  let e = t;
  [
    [640, 712],
    [700, 690],
    [560, 728],
    [600, 752],
    [740, 735],
    [790, 762],
    [868, 722],
    [930, 700],
    [1000, 672],
    [1066, 644],
    [1126, 616],
    [672, 748],
    [900, 752],
    [1184, 590],
    [1236, 560],
    [966, 742],
  ].forEach(([x, y], i) => {
    if (!here.has(i)) return;
    const n = NODES['mn' + i],
      X = at(n, 'x', wt(t)),
      Y = at(n, 'y', wt(t));
    let f = 1;
    while (f > 0 && !onLand(mix(X, x, f), mix(Y, y, f))) f -= 0.02;
    // the last bit of dry land on the way
    const q = f > 0.05 ? walkTo(i, t + i * 0.08, mix(X, x, f), mix(Y, y, f), 640) : t + i * 0.08;
    e = Math.max(e, q + 0.9);
    jumps(i, q, q + 0.9);
    arc('mn' + i, q, 0.9, x, y, 80);
    ripple(q + 0.88, x, y, 2);
    bits(q + 0.9, x, y, 5, ['#d6f1ff', '#fff'], { r0: 12, r1: 34, size: [3, 6] });
    K('rg' + i, q + 0.9, 0.3, { s: 1 }, 'back');
  });
  return e;
}

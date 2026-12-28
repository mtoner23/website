// How each character stands, walks and works, worked out fresh every frame.

const PARTS = new WeakMap();
const partsOf = e => {
  let m = PARTS.get(e);
  if (!m) {
    m = {};
    e.querySelectorAll('[data-n]').forEach(q => {
      if (q.closest('[data-rig]') === e) m[q.dataset.n] = [q, ...q.dataset.c.split(',').map(Number)];
    });
    m.tail_ = e.querySelector('.tail');
    PARTS.set(e, m);
  }
  return m;
};
const joint = (m, n, r = 0, x = 0, y = 0, sx = 1, sy = 1) => {
  const q = m[n];
  if (!q) return;
  const [e, cx, cy] = q;
  e.setAttribute(
    'transform',
    `translate(${f1(x)} ${f1(y)}) rotate(${f1(r)} ${cx} ${cy})` +
      (sx !== 1 || sy !== 1
        ? ` translate(${cx} ${cy}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`
        : ''),
  );
};
const blink = i => ((clock + i * 1.37) % 3.7 < 0.13 ? 0.12 : 1);
const eyes = (m, i) => joint(m, 'eyes', 0, 0, 0, 1, blink(i));
function poseMan(m, how, ph, i, k = 1) {
  let lf = 0,
    lb = 0,
    af = 0,
    ab = 0,
    by = 0,
    hd = 0,
    lean = 0;
  const c = clock + i * 1.9;
  if (how === 'walk') {
    lf = sin(ph) * 34 * k;
    lb = -sin(ph) * 34 * k;
    af = -sin(ph) * 30 * k;
    ab = sin(ph) * 30 * k;
    by = -Math.abs(sin(ph)) * 1.8 * k;
    lean = 4 * k;
    hd = sin(ph * 2) * 2;
  } else if (how === 'carry') {
    lf = sin(ph) * 34 * k;
    lb = -lf;
    by = -Math.abs(sin(ph)) * 1.6 * k;
    af = -172;
    ab = 172;
  } else if (how === 'push') {
    lf = sin(ph) * 34 * k;
    lb = -lf;
    af = -88;
    ab = -78;
    lean = 12 + sin(c * 9) * 2;
    hd = -6;
  } else if (how === 'dig') {
    const q = sin(c * 8);
    lf = 14 + sin(ph) * 10 * k;
    lb = -16 - sin(ph) * 10 * k;
    af = -52 + q * 38;
    ab = -44 + q * 32;
    lean = 14 + q * 9;
    hd = 6;
  } else if (how === 'scared') {
    lf = sin(ph) * 44 * k;
    lb = -lf;
    af = -160 + sin(c * 20) * 16;
    ab = 160 - sin(c * 20) * 16;
    by = -Math.abs(sin(ph)) * 3;
  } else if (how === 'air') {
    lf = -26 + sin(c * 16) * 10;
    lb = 24 - sin(c * 16) * 10;
    af = -150 + sin(c * 18) * 14;
    ab = 150 - sin(c * 18) * 14;
    hd = -6;
  } else if (how === 'swim') {
    af = -95 + sin(c * 5) * 38;
    ab = 95 - sin(c * 5) * 38;
    hd = sin(c * 2) * 5;
  } else if (how === 'cheer') {
    af = -150 + sin(c * 12) * 22;
    ab = 150 + sin(c * 12) * 22;
    by = -Math.abs(sin(c * 6)) * 4;
    hd = sin(c * 6) * 6;
  } else if (how === 'hammer') {
    const q = (c * 3.2) % 1,
      h = q < 0.6 ? mix(-20, -140, q / 0.6) : mix(-140, -20, (q - 0.6) / 0.4);
    af = h;
    lean = q < 0.6 ? -4 : 7;
    hd = lean * 0.8;
  } else if (how === 'skate') {
    lf = sin(c * 2.6) * 24;
    lb = -sin(c * 2.6) * 24;
    af = -62;
    ab = 58;
    lean = 9;
    by = sin(c * 2.6) * 0.8;
  } else if (how === 'sit') {
    lf = -78;
    lb = -70;
    af = -40 + sin(c * 3) * 14;
    ab = 16;
    by = 6;
    hd = sin(c * 1.4) * 5;
  } else {
    const w = (c * 0.6) % 6;
    af = w < 1.1 ? -138 + sin(c * 15) * 20 : sin(c * 1.7) * 4;
    ab = -sin(c * 1.7) * 4;
    by = sin(c * 2.1) * 0.5;
    hd = w > 3 && w < 4.4 ? -9 : sin(c * 0.8) * 3;
  }
  joint(m, 'legF', lf);
  joint(m, 'legB', lb);
  joint(m, 'body', lean, 0, by);
  joint(m, 'armF', af + lean, lean * 0.18, by);
  joint(m, 'armB', ab + lean, lean * 0.18, by);
  joint(m, 'head', hd + lean * 0.6, lean * 0.3, by);
  eyes(m, i);
}
function poseRat(m, run, ph, i, bite = 0) {
  const a = Math.min(1, run),
    c = clock + i;
  joint(m, 'lf0', sin(ph) * 42 * a);
  joint(m, 'lf1', sin(ph + 2.2) * 42 * a);
  joint(m, 'lb0', sin(ph + 3.4) * 42 * a);
  joint(m, 'lb1', sin(ph + 5.2) * 42 * a);
  const by = -Math.abs(sin(ph)) * 4 * a + sin(c * 4) * 0.5 * (1 - a);
  joint(m, 'body', sin(ph) * 4 * a, 0, by);
  const sn = a < 0.2 && !bite ? Math.max(0, sin(c * 1.3)) * sin(c * 22) * 3 : 0;
  joint(
    m,
    'head',
    bite ? sin(c * 34) * 9 - 4 : -sin(ph) * 6 * a + sn + sin(c * 1.1) * 4 * (1 - a),
    bite ? sin(c * 34) * 2.5 : 0,
    by,
  );
  joint(m, 'jaw', bite ? 12 + sin(c * 34) * 13 : Math.max(0, sin(c * 0.9) - 0.9) * 60);
  eyes(m, i);
  if (m.tail_) {
    const w = a > 0.2 ? 9 : 5,
      q = a > 0.2 ? ph : c * 3;
    m.tail_.setAttribute(
      'd',
      `M-22 ${f1(-9 + by)}C-34 ${f1(-6 + sin(q) * w)} -40 ${f1(-15 + sin(q - 1.2) * w)} -50 ${f1(-14 + sin(q - 2.2) * w)}S-62 ${f1(-8 + sin(q - 3) * w)} -66 ${f1(-15 + sin(q - 3.6) * w)}`,
    );
  }
}
function poseBird(m, how, ph, i) {
  const c = clock + i,
    fly = how === 'fly',
    f = sin(c * (fly ? 26 : 1));
  m.wfF && (m.wfF[0].style.display = m.wfB[0].style.display = fly ? '' : 'none');
  m.wing && (m.wing[0].style.display = fly ? 'none' : '');
  if (fly) {
    joint(m, 'wfF', -10 + f * 12, 0, 0, 1, 0.15 + f * 0.95);
    joint(m, 'wfB', -4 + f * 12, 0, 0, 0.92, 0.15 + f * 0.95);
    joint(m, 'body', -8, 0, -f * 3);
    joint(m, 'tail', -8 + f * 6, 0, -f * 3);
    joint(m, 'head', 4, 0, -f * 2);
    joint(m, 'legF', 58);
    joint(m, 'legB', 64);
  } else {
    const w = how === 'walk' ? 1 : 0,
      b = w ? sin(ph * 2) * 3 : 0;
    joint(m, 'legF', sin(ph) * 30 * w);
    joint(m, 'legB', -sin(ph) * 30 * w);
    const by = sin(c * 2.4) * 0.6;
    joint(m, 'body', 0, 0, by);
    joint(m, 'tail', sin(c * 1.9) * 5, 0, by);
    const peck = (c * 0.45) % 5 < 0.5 ? sin((((c * 0.45) % 5) / 0.5) * PI) * 30 : 0;
    joint(m, 'head', how === 'ride' ? sin(c * 7) * 3 : peck + sin(c * 1.2) * 4, b, by);
    joint(m, 'wing', how === 'ride' ? -6 + sin(c * 11) * 7 : sin(c * 1.3) * 3, 0, by);
  }
  eyes(m, i);
}
function poseRex(m, roar, i) {
  const c = clock + i,
    o = roar > 0 ? sin(roar * PI) * 26 + sin(c * 40) * 2 : Math.max(0, sin(c * 1.1) - 0.55) * 34;
  joint(m, 'tail', sin(c * 2.2) * 9);
  joint(m, 'tail2', sin(c * 2.2 - 1) * 14);
  joint(m, 'body', sin(c * 3) * 2, 0, sin(c * 3) * 1.2);
  joint(m, 'head', -o * 0.5 + sin(c * 1.7) * 5, sin(c * 3) * 1.2, sin(c * 3) * 1.8);
  joint(m, 'jaw', o);
  joint(m, 'arm1', sin(c * 13) * 28);
  joint(m, 'arm2', sin(c * 13 + 1.6) * 28);
  joint(m, 'legF', sin(c * 3) * 3);
  joint(m, 'legB', -sin(c * 3) * 3);
  joint(m, 'scarf', sin(c * 8) * 8, 0, 0, 1, 1 + sin(c * 11) * 0.18);
  eyes(m, i);
}
function poseTroll(m, v, ph, hit, i) {
  const c = clock + i,
    w = Math.min(1, v),
    by = -Math.abs(sin(ph)) * 4 * w + sin(c * 2) * 0.8;
  joint(m, 'legF', sin(ph) * 24 * w);
  joint(m, 'legB', -sin(ph) * 24 * w);
  joint(m, 'body', sin(ph) * 3 * w, 0, by);
  joint(m, 'head', sin(ph + 0.6) * 5 * w + sin(c * 1.4) * 3, 0, by * 1.2);
  joint(m, 'armB', -sin(ph) * 22 * w + sin(c * 1.7) * 4, 0, by);
  joint(
    m,
    'armF',
    hit >= 0
      ? hit < 0.55
        ? mix(0, -68, EASE.out(hit / 0.55))
        : mix(-68, 58, EASE.in((hit - 0.55) / 0.45))
      : sin(ph) * 10 * w - 6 + sin(c * 1.5) * 3,
    0,
    by,
  );
  joint(m, 'jaw', 0, 0, Math.max(0, sin(c * 2.3)) * 4);
  eyes(m, i);
}
function poseDragon(m, flying, breath) {
  const c = clock,
    f = sin(c * (flying ? 7.5 : 1.6));
  const k = flying ? 0.25 + f * 0.95 : 0.62 + f * 0.06;
  joint(m, 'w1', (flying ? 8 : 26) + f * 10, 0, 0, 1, k);
  joint(m, 'w2', (flying ? 0 : 20) + f * 10, 0, 0, 1, k);
  const by = flying ? -f * 9 : sin(c * 1.6) * 1.4;
  joint(m, 'body', 0, 0, by);
  joint(m, 'tail', sin(c * 2.4) * 8, 0, by);
  joint(m, 'tail2', sin(c * 2.4 - 1.1) * 15);
  joint(m, 'legF', flying ? 34 + sin(c * 3) * 6 : 0, 0, by * 0.6);
  joint(m, 'legB', flying ? 42 + sin(c * 3 + 1) * 6 : 0, 0, by * 0.6);
  joint(m, 'neck', (breath > 0 ? 7 : 0) + sin(c * 1.9) * 4, 0, by);
  joint(m, 'head', (breath > 0 ? -5 : 0) + sin(c * 1.9 - 0.8) * 5);
  joint(m, 'jaw', breath > 0 ? 20 + sin(c * 30) * 2 : Math.max(0, sin(c * 0.9) - 0.6) * 40);
  joint(m, 'pom', sin(c * 5) * 10);
  joint(
    m,
    'brth',
    sin(c * 23) * 2,
    0,
    0,
    Math.max(0.001, breath) * (1 + sin(c * 31) * 0.05),
    Math.max(0.001, breath) * (1 + sin(c * 37) * 0.1),
  );
  eyes(m, 3);
}
// ----- fire that never repeats
const tongue = (w, h, sd, t) => {
  const L = [],
    R = [],
    n = 6,
    hh = h * (1 + 0.1 * sin(t * 10 + sd) + 0.06 * sin(t * 17 + sd * 2));
  for (let k = 0; k <= n; k++) {
    const u = k / n,
      b = Math.sqrt(1 - u) * (0.62 + 1.25 * u * (1 - u)) * w,
      o = u * w * (0.42 * sin(t * 8 + sd + u * 5) + 0.2 * sin(t * 14 + sd * 1.7 + u * 9));
    L.push([o - b, -u * hh]);
    R.unshift([o + b, -u * hh]);
  }
  const P = L.concat(R.slice(1));
  let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let k = 1; k < P.length - 1; k++) {
    const a = P[k],
      b = P[k + 1];
    d +=
      k === n
        ? `L${f1(a[0])} ${f1(a[1])}`
        : `Q${f1(a[0])} ${f1(a[1])} ${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`;
  }
  return d + `L${f1(P[P.length - 1][0])} 0Q0 ${f1(w * 0.42)} ${f1(P[0][0])} 0Z`;
};
function drawFlame(e, i, t) {
  const c = e.children;
  c[0].setAttribute('d', tongue(15, 44, i * 2.1, t));
  c[1].setAttribute('d', tongue(10, 29, i * 2.1 + 1, t * 1.12));
  c[2].setAttribute('d', tongue(5.5, 16, i * 2.1 + 2, t * 1.3));
  for (let k = 0; k < 2; k++) {
    const q = (t * (0.9 + k * 0.23) + i * 0.37 + k * 0.5) % 1;
    c[3 + k].setAttribute('cx', f1(sin(q * 7 + i + k * 2) * 9));
    c[3 + k].setAttribute('cy', f1(-30 - q * 44));
    c[3 + k].setAttribute('opacity', (1 - q).toFixed(2));
  }
}
const RIGS = id => $(id).querySelector('[data-rig]') && partsOf($(id).querySelector('[data-rig]'));
const RIG_FOLK = FOLK.map((_, i) => RIGS('mn' + i));
const RIG_BOATERS = BOAT_EL.map(e => partsOf(e.querySelector('[data-rig]')));
const RIG_FRIENDS = FRIEND_EL.map(q => q[2] && partsOf(q[2].querySelector('[data-rig]')));
const RIG_ANIMALS = EXTRA_ANIMALS.map((_, i) => RIGS('an' + i));
const RIG_RUNWAY_RATS = [0, 1, 2, 3].map(i => RIGS('cr' + i));
const RIG_RAT = RIGS('ratx');
const RIG_ARMY = ARMY.map((_, i) => RIGS('cm' + i));
const RIG_TROLLS = [0, 1, 2].map(i => RIGS('tl' + i));
const RIG_DRAGON = RIGS('drg');
const RIG_TRUCK = RIGS('trk');
const RIG_SKATERS = [0, 1].map(i => partsOf($('sk' + i).querySelector('[data-rig]')));
const RIG_CRITTER = { fRat: RIGS('fRat'), fPig: RIGS('fPig'), fRex: RIGS('fRex') };
const SHADES = ['fRat', 'fPig', 'fRex'].map(i => $(i).querySelector('ellipse'));
const vis = (id, T) => {
  const n = NODES[id];
  return at(n, 'o', T) > 0.01 && Math.abs(at(n, 's', T) * at(n, 'sy', T)) > 0.01;
};
// the pizza guy: toss the dough, slide it in on the paddle, wait, and pull out a pizza. One round takes BAKE seconds
const BAKE = 7;
const RIG_CHEF = RIGS('chef');
const TROWEL = $('chef').querySelector('.trowel');
function poseChef(T) {
  const m = RIG_CHEF,
    show = (e, on) => (e.style.display = on ? '' : 'none'),
    [v] = stride('chef', T),
    task = jobs.find(q => q[0] === 'chef' && T >= q[1] && T < q[2]),
    how = task ? task[3] : v > 8 ? 'walk' : T > cheerT ? 'cheer' : 'bake',
    baking = how === 'bake',
    c = (clock % BAKE) / BAKE,
    tossing = baking && c < 0.4,
    // how far the paddle is pushed into the oven: once to put it in, once to get it out
    push = [0.52, 0.86].reduce((a, q) => Math.max(a, 1 - Math.abs(c - q) / 0.07), 0),
    inside = c > 0.52 && c < 0.86,
    reach = baking && !tossing ? EASE.io(clamp(push)) * 13 : 0,
    proud = baking && c > 0.93 ? sin(((c - 0.93) / 0.07) * PI) * -12 : 0;
  poseMan(m, baking ? 'idle' : how, gait(v, T), 3);
  if (how === 'cheer' || how === 'scared') {
    // arms out wide, so his face shows
    const w = sin(clock * (how === 'cheer' ? 12 : 20)) * 14;
    joint(m, 'armF', -112 + w);
    joint(m, 'armB', 112 - w);
  }
  show(TROWEL, how === 'hammer');
  show(m.dough[0], tossing);
  show(m.peel[0], baking && !tossing);
  show(m.raw[0], baking && c >= 0.4 && c < 0.52);
  show(m.done[0], baking && c >= 0.86);
  show($('opz'), baking && inside);
  show($('opd'), !baking || tossing);
  if (tossing) {
    const q = (c / 0.4) * 3,
      up = sin((q % 1) * PI);
    joint(m, 'armF', -66 - up * 16);
    joint(m, 'armB', -74 - up * 16);
    joint(m, 'dough', sin(q * 9) * 14 * up, 2, -up * 24, 0.85 + up * 0.4, 1 + up * 0.5);
    joint(m, 'head', -6 * up);
  } else if (baking) {
    const lean = reach * 0.7;
    joint(m, 'body', lean);
    joint(m, 'head', lean * 0.6, lean * 0.35);
    joint(m, 'armF', -64 - reach * 0.6 + proud, lean * 0.3);
    joint(m, 'armB', -72 - reach * 0.6 + proud, lean * 0.3);
    for (const n of ['peel', 'raw', 'done']) joint(m, n, 0, reach, proud * 0.5);
  }
}
// how fast something is moving, and a stride that matches the distance covered so feet do not slide
const stride = (id, T, k = 0.2) => {
  const n = NODES[id],
    x = at(n, 'x', T),
    y = at(n, 'y', T),
    v = Math.hypot(x - at(n, 'x', T - 0.05), y - at(n, 'y', T - 0.05)) / 0.05;
  return [v, (x + y * 0.6) * k, x - at(n, 'x', T - 0.05)];
};
// people swing their arms and legs at a steady pace, however much ground they cover: [walking, hurrying] swings a second
const PACE = [1.7, 2.4];
const gait = (v, T, i = 0) => (v > 8 ? (T * PACE[v > 260 ? 1 : 0] + i * 0.37) * 2 * PI : 0);
const TOOL = FOLK.map((_, i) => [...$('mn' + i).querySelectorAll('.t1')]);
const PERSON_SCALE = 1.5;
function pose(T) {
  for (let i = 0; i < 7; i++)
    if (vis('ch' + i, T))
      $('chb' + i).setAttribute(
        'transform',
        `translate(0 ${f1(sin(clock * 1.8 + i * 0.8) * 4)}) rotate(${f1(sin(clock * 1.3 + i) * 3)})`,
      );
  {
    const q = clamp((T - bridgeUpT) / 0.9) * (1 - clamp((T - bridgeUpT - 7) / 1)),
      b = 0.5 - 0.5 * Math.cos(q * PI);
    $('bl0').setAttribute('transform', `translate(0 -66) scale(1 ${(1 - b * 0.72).toFixed(3)}) translate(0 66)`);
    $('bl1').setAttribute('transform', `translate(0 2) scale(1 ${(1 - b * 0.72).toFixed(3)}) translate(0 -2)`);
  }

  FOLK.forEach((m, i) => {
    const id = 'mn' + i;
    if (!vis(id, T)) return;
    let y = 0,
      xo = 0,
      flip = 1;
    const cr = i;
    let J_ = null;
    if (cr >= 0) {
      for (const q of jobs) if (q[0] === i && T >= q[1] && T < q[2]) J_ = q;
      TOOL[cr].forEach(e => (e.style.display = J_ && J_[3] === 'hammer' ? '' : 'none'));
    }
    const [v, , dx] = stride(id, T),
      ph = gait(v, T, i),
      j = (jumpTimes[i] || []).find(q => T >= q[0] && T < q[1]);
    let hopUp = false;
    for (const h of hops) {
      const q = (T - h - i * 0.045) / 0.42;
      if (q > 0 && q < 1) {
        y -= sin(q * PI) * 17;
        hopUp = true;
      }
    }
    const wet = at(NODES['rg' + i], 's', T) > 0.5,
      snow = at(NODES['sm' + i], 's', T) > 0.5;
    if (wet) {
      y = sin(clock * 2.2 + i) * 2.5 + 5;
    } else if (snow) y = 0;
    let how = 'idle',
      p = ph;
    if (Math.abs(dx) > 0.02) flip = dx < 0 ? -1 : 1;
    if (snow) how = 'idle';
    else if (wet) how = 'swim';
    else if (J_) {
      how = J_[3];
      y = 0;
      if (J_[4]) flip = J_[4];
    } else if (j || hopUp) how = 'air';
    else if (v > 8) how = 'walk';
    else if (T > cheerT) how = 'cheer';
    else if (cr >= 0) flip = m.f_ || 1;
    else if (j === undefined && T > (jumpTimes[i]?.[0]?.[1] ?? 0) + 1) {
      const per = 8 + (i % 5) * 1.3,
        u = ((clock + i * 3.1) % per) / per,
        A = 11,
        st = u < 0.12 ? u / 0.12 : u < 0.5 ? 1 : u < 0.62 ? 1 - (u - 0.5) / 0.12 : 0,
        mv = u < 0.12 || (u >= 0.5 && u < 0.62);
      xo = A * st * (i % 2 ? 1 : -1);
      y += Math.abs(xo) * 0.5 * (i % 3 ? 1 : -1);
      if (mv) {
        how = 'walk';
        p = xo * 0.42;
        flip = u < 0.12 === (i % 2 === 1) ? 1 : -1;
      } else flip = i % 4 < 2 ? 1 : -1;
    }
    m.f_ = flip;
    $('mi' + i).setAttribute(
      'transform',
      `translate(${f1(xo)} ${f1(y)}) scale(${flip * PERSON_SCALE} ${PERSON_SCALE})`,
    );
    poseMan(RIG_FOLK[i], how, p, i, J_ && v < 8 && (how === 'push' || how === 'carry' || how === 'scared') ? 0 : 1);
    const b = i === 15 && RIG_FOLK[i].armF[0].querySelector('.bag');
    if (b) b.style.display = T > homeT ? 'none' : '';
  });
  RIG_BOATERS.forEach((m, i) => poseMan(m, (i + Math.floor(clock * 0.3)) % 4 ? 'sit' : 'cheer', 0, i + 20));
  RIG_FRIENDS.forEach((m, i) => m && poseMan(m, 'cheer', 0, i + 30));
  RIG_SKATERS.forEach((m, i) => poseMan(m, 'skate', 0, i * 2 + 3));
  EXTRA_ANIMALS.forEach((a, i) => {
    if (!vis('an' + i, T)) return;
    const m = RIG_ANIMALS[i];
    if (a[0] === 'rat') poseRat(m, 0, 0, i);
    else poseBird(m, 'idle', 0, i);
  });
  RIG_RUNWAY_RATS.forEach((m, i) => {
    if (!vis('cr' + i, T)) return;
    const [v, ph] = stride('cr' + i, T, 0.16);
    poseRat(m, v > 20 ? 1 : 0, ph, i);
    m.bat[0].style.display = T > rexT + 1 ? '' : 'none'; // batons are for the runway, not for digging
    joint(m, 'bat', v > 20 ? 0 : sin(clock * 6 + i * 0.9) * 24);
  });
  if (vis('ratx', T)) {
    const [v, ph] = stride('ratx', T, 0.17);
    poseRat(RIG_RAT, v > 20 ? 1 : 0, ph, 2);
  }
  if (vis('trk', T)) {
    const x = at(NODES.trk, 'x', T),
      mv = Math.abs(x - at(NODES.trk, 'x', T - 0.05)) > 0.4;
    [0, 1, 2].forEach(i => joint(RIG_TRUCK, 'wh' + i, x * 6.4));
    joint(
      RIG_TRUCK,
      'cab',
      sin(clock * (mv ? 31 : 24)) * (mv ? 0.7 : 0.3),
      0,
      sin(clock * (mv ? 27 : 21)) * (mv ? 0.9 : 0.35),
    );
  }
  RIG_ARMY.forEach((m, i) => {
    if (!vis('cm' + i, T)) return;
    const [v] = stride('cm' + i, T),
      ph = gait(v, T, i);
    poseMan(m, v > 5 ? 'walk' : 'idle', ph, i + 40, 0.7);
  });
  RIG_TROLLS.forEach((m, i) => {
    if (!vis('tl' + i, T)) return;
    const [v, ph] = stride('tl' + i, T, 0.09);
    const h = (trollHits[i] || []).find(q => T >= q && T < q + 0.62);
    poseTroll(m, v > 5 ? 1 : 0, ph, h === undefined ? -1 : (T - h) / 0.62, i);
  });
  if (T > dragonT && vis('drg', T)) poseDragon(RIG_DRAGON, T < dragonLandsT, at(NODES.brth, 's', T));
}

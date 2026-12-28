// The river, the lake and everything afloat.

// Current, waves and lake traffic.
function drawWater(T) {
  $('flowp').setAttribute('stroke-dashoffset', f1((-flow * 70) % 66));
  $('flowq').setAttribute('stroke-dashoffset', f1((-flow * 90) % 74));
  WAVE_EL.forEach((e, i) => {
    const q = (clock * 0.16 + i * 0.37) % 1;
    e.setAttribute('opacity', (Math.sin(q * PI) * 0.8).toFixed(2));
    e.setAttribute('transform', `translate(${f1(WAVES[i][0] - q * 16)} ${f1(WAVES[i][1] - q * 8)})`);
  });
  for (let i = 0; i < 3; i++)
    $('bo' + i).setAttribute(
      'transform',
      `translate(${f1(Math.sin(clock * 0.35 + i * 2) * 16)} ${f1(Math.sin(clock * 0.35 + i * 2) * -8)}) rotate(${f1(Math.sin(clock * 1.6 + i) * 4)})`,
    );
}

// Mist over the swamp.
function drawSwamp(T) {
  MIST_EL.forEach((c, i) => {
    c.setAttribute('cx', f1([230, 520, 760, 430][i] + Math.sin(clock * 0.25 + i * 2) * 50));
    c.setAttribute('cy', [400, 300, 430, 560][i]);
    c.setAttribute('opacity', (0.2 + 0.1 * Math.sin(clock * 0.5 + i)).toFixed(2));
  });
}

// Friends sail in, step ashore, and the boats go on to the lake.
function drawFriendBoats(T) {
  FRIEND_EL.forEach(([e, cargo, pas], i) => {
    const b = FRIEND_BOATS[i],
      t = T - friendsT - b.at,
      out = t - 4.6,
      q = out > 0 ? mix(b.q, 1, EASE.in(clamp(out / 2))) : b.q * EASE.out(clamp(t / 2.6));
    if (t < 0 || out > 2) {
      e.style.display = 'none';
      return;
    }
    e.style.display = '';
    const k = q * 200,
      n = Math.min(199, Math.floor(k)),
      A = RIVER_PTS[n],
      C = RIVER_PTS[n + 1],
      f = k - n;
    e.__g = mix(A[1], C[1], f);
    e.setAttribute(
      'transform',
      `translate(${f1(mix(A[0], C[0], f))} ${f1(mix(A[1], C[1], f) + Math.sin(clock * 4 + i) * 1.5)}) rotate(${f1(Math.sin(clock * 3 + i) * 4)}) scale(${(clamp(t / 0.25) * clamp((2 - out) / 0.3) * 0.95 * farK(mix(A[1], C[1], f))).toFixed(2)})`,
    );
    cargo.style.display = 'none';
    if (pas) pas.style.display = t > 2.7 ? 'none' : '';
  });
}

// Thrown out when the corn pops, then carried along by the river.
function drawPopcornBoats(T) {
  BOAT_EL.forEach((e, i) => {
    const t = T - boatsT - i * 0.09;
    if (t < 0) {
      e.style.display = 'none';
      return;
    }
    e.style.display = '';
    const fl = clamp(t / BOAT_THROW),
      ta = Math.max(0, Math.min(T, reverseT) - boatsT - i * 0.09 - BOAT_THROW),
      run = (ta - Math.max(0, T - reverseT) - idleB) * 0.03,
      q = (((BOATS[i] + run) % 1) + 1) % 1,
      k = q * 200,
      a = RIVER_PTS[Math.floor(k)],
      b = RIVER_PTS[Math.min(200, Math.floor(k) + 1)],
      f = k % 1;
    let x = mix(a[0], b[0], f),
      y = mix(a[1], b[1], f),
      r = Math.sin(clock * 2.4 + i) * 4,
      s = 1;
    if (fl < 1) {
      x = mix(LOOP.x, x, fl);
      y = mix(LOOP.y - 145, y, fl) - Math.sin(fl * PI) * 150;
      r = fl * 720;
      s = 0.5 + fl * 0.5;
    } else s = clamp(q * 18, 0, 1) * clamp((1 - q) * 25, 0, 1) * farK(y);
    e.__g = fl < 1 ? 700 : y;
    e.querySelector('.flag').setAttribute(
      'd',
      `M1-27Q9 ${f1(-25 + sin(clock * 9 + i) * 3)} 18 ${f1(-20 + sin(clock * 9 + i - 1) * 3)}Q9 ${f1(-17 + sin(clock * 9 + i) * 3)} 1-12Z`,
    );
    e.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s.toFixed(2)})`);
  });
}

// The green pouring out of the truck.
function drawDye(T) {
  if (vis('pour', T)) {
    const w = k => sin(clock * 17 + k * 1.9) * 2.4;
    $('pr0').setAttribute(
      'd',
      `M66 ${f1(306 + w(0))}Q98 ${f1(286 + w(1))} ${f1(118 + w(2))} 306L${f1(100 + w(3))} 312Q92 ${f1(306 + w(1))} 72 ${f1(322 + w(2))}Z`,
    );
    $('pr1').setAttribute(
      'd',
      `M72 ${f1(306 + w(1))}Q100 ${f1(290 + w(2))} ${f1(113 + w(0))} 306L${f1(107 + w(1))} 309Q94 ${f1(298 + w(0))} 74 ${f1(313 + w(3))}Z`,
    );
  }
}

// They drift with the current, and turn round when it does.
function drawShamrocks(T) {
  SHAMROCK_EL.forEach((e, i) => {
    const [b, off, z] = SHAMROCKS[i],
      q = (((b + flow * 0.05) % 1) + 1) % 1,
      on = clamp((T - greenT - q * 1.3) / 0.4);
    if (!on) {
      e.style.display = 'none';
      return;
    }
    e.style.display = '';
    const k = Math.min(199, Math.floor(q * 200)),
      A = RIVER_PTS[k],
      C = RIVER_PTS[k + 1],
      f = q * 200 - k,
      dx = C[0] - A[0],
      dy = C[1] - A[1],
      m = Math.hypot(dx, dy) || 1;
    e.setAttribute(
      'transform',
      `translate(${f1(mix(A[0], C[0], f) - (dy / m) * off * farK(A[1]))} ${f1(mix(A[1], C[1], f) + (dx / m) * off * farK(A[1]))}) scale(${(z * on * farK(A[1])).toFixed(2)} ${(z * on * 0.72 * farK(A[1])).toFixed(2)}) rotate(${f1(i * 47 + flow * (i % 2 ? 40 : -40))})`,
    );
  });
}

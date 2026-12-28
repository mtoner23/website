// Things in town that keep moving by themselves.

// Steam off the top of the corn, at whatever height it has reached.
function drawSteam(T) {
  const csz = at(NODES.ccob, 's', T);
  STEAM_EL.forEach((c, i) => {
    const q = (clock * (0.26 + (i % 3) * 0.03) + i / 9) % 1,
      sp = 26 * Math.sin(i * 2.4);
    c.setAttribute(
      'transform',
      `translate(${f1(LOOP.x + sp * (1 - q * 0.4) + sin(q * 5 + i * 1.7) * (6 + q * 16) + q * 14)} ${f1(LOOP.y - 236 * csz - q * 90)}) rotate(${f1(i * 50 + q * 70)}) scale(${(0.25 + q).toFixed(2)})`,
    );
    c.setAttribute('opacity', (0.62 * sin(Math.min(1, q * 1.25) * PI)).toFixed(2));
  });
}

function drawCornBlink(T) {
  {
    const b = (clock + 0.7) % 4.1 < 0.13 ? 0.1 : 1;
    if (at(NODES.cey, 's', T)) $('cey').setAttribute('transform', `translate(0 ${f1(-156 * (1 - b))}) scale(1 ${b})`);
    NODES.cey.key = '';
  }
}

// The big wheel keeps its gondolas level.
function drawWheel(T) {
  $('whl').setAttribute('transform', `rotate(${f1((clock * 24) % 360)})`);
  GONDOLA_EL.forEach((e, i) => {
    const a = (i * PI) / 5 + (clock * 24 * PI) / 180;
    e.setAttribute(
      'transform',
      `translate(${f1(Math.cos(a) * 44)} ${f1(sin(a) * 44)}) rotate(${f1(sin(clock * 2 + i) * 8)})`,
    );
  });
}

// Cars slip out of sight at the edge of the river.
function drawTraffic(T) {
  CAR_EL.forEach((e, i) => {
    const [ax, v, ph, sp] = CAR_LANES[i],
      on = clamp((T - streetsT - 1.4 - i * 0.12) / 0.4);
    if (!on) {
      e.style.display = 'none';
      return;
    }
    e.style.display = '';
    const q = (((ph + clock * sp) % 1) + 1) % 1,
      P = ax
        ? gridPoint(mix(Math.max(-1.46, STREET_ENDS_B[v][0] + 0.05), 0.96, q), STREETS_B[v])
        : gridPoint(STREETS_A[v], mix(-1.31, Math.min(1.31, STREET_ENDS_A[v][1] - 0.05), q)),
      z = on * clamp(Math.min(q, 1 - q) * 20) * clamp((dry_(P) - 20) / 14);
    e.setAttribute('transform', `translate(${F1(P).replace(' ', ',')}) scale(${z.toFixed(2)})`);
  });
}

function drawFires(T) {
  FLAME_EL.forEach(([e, id], i) => {
    if (vis(id, T)) drawFlame(e, i, clock);
  });
}

function drawSkaters(T) {
  for (let i = 0; i < 2; i++) {
    const a = clock * (i ? -0.9 : 1.1) + i * 2;
    $('sk' + i).setAttribute(
      'transform',
      `translate(${f1(Math.cos(a) * 22)} ${f1(Math.sin(a) * 7 + 2)}) scale(${Math.sin(a) * (i ? -1 : 1) > 0 ? -0.8 : 0.8} .8)`,
    );
  }
}

function drawJets(T) {
  for (let i = 0; i < 3; i++) {
    const a = clock * 0.32 + i * 2.1,
      c = Math.cos(a),
      d = Math.sin(a);
    $('jb' + i).setAttribute(
      'transform',
      `translate(${f1(600 + c * 470)} ${f1(18 + d * 46 + i * 16)}) scale(${(d > 0 ? -1 : 1) * (0.62 + d * 0.12) * clamp(Math.abs(d) * 5 + 0.25)} ${f1(0.62 + d * 0.12)})`,
    );
  }
}

function drawBulldozers(T) {
  [0, 1].forEach(i => {
    if (vis('dz' + i, T))
      $('dzb' + i).setAttribute(
        'transform',
        `translate(0 ${f1(Math.abs(sin(clock * 23 + i)) * -1.6)}) rotate(${f1(sin(clock * 6 + i * 2) * 2.2)})`,
      );
  });
}

// Tower lights and radar.
function drawWindows(T) {
  const lit = T > towerLitT,
    lk = lit + '|' + Math.floor(clock * 0.8) + '|' + Math.floor(clock * 0.7);
  if (lk !== litK) {
    litK = lk;
    BITE_WINDOW_EL.forEach((e, i) =>
      e.setAttribute('fill', lit ? ((i * 7 + Math.floor(clock * 0.8)) % 9 ? '#ffe58a' : '#6b4630') : '#6b4630'),
    );
    WINDOW_EL.forEach((e, i) => e.setAttribute('fill', (i * 13 + Math.floor(clock * 0.7)) % 7 ? '#ffe58a' : '#5a5566'));
  }
  $('rad').setAttribute('transform', `scale(${Math.cos(clock * 3).toFixed(2)} 1)`);
}

// It rolls out like a carpet.
function drawRunway(T) {
  const rp = EASE.io(clamp((T - runwayT) / 1.6));
  {
    const o = 1 - clamp((T - parkT) / 0.8),
      rk = rp.toFixed(3) + o.toFixed(3);
    if (rk !== rwK) {
      rwK = rk;
      $('rway').setAttribute('opacity', o);
      $('rline').setAttribute('opacity', o);
      $('rway').setAttribute('d', rp ? rw(0, rp, 25) : '');
      let sd = '';
      if (rp)
        for (let i = 0; i < 8; i++) {
          const a = 0.05 + i * 0.12;
          if (a + 0.06 < rp) sd += rw(a, a + 0.06, 2.4);
        }
      if (rp === 1) for (const k of [0.015, 0.95]) for (const o of [-10, -4, 4, 10]) sd += thresholdBar(k, o);
      $('rline').setAttribute('d', sd);
    }
  }
  {
    const e = $('rroll'),
      on = rp > 0 && rp < 1;
    e.style.display = on ? '' : 'none';
    if (on) {
      const x = mix(RUNWAY_A[0], RUNWAY_B[0], rp),
        y = mix(RUNWAY_A[1], RUNWAY_B[1], rp),
        R = 15 - rp * 8;
      e.innerHTML =
        ln(`M${x - 17} ${y - 9 - R * 0.5}L${x + 17} ${y + 9 - R * 0.5}`, '#2f3840', R * 2) +
        ln(`M${x - 17} ${y - 9 - R * 0.8}L${x + 17} ${y + 9 - R * 0.8}`, '#5a6672', R * 0.9) +
        ci(x + 17, y + 9 - R * 0.5, R * 0.62, '#4b5661') +
        ci(x + 17, y + 9 - R * 0.5, R * 0.3, '#2f3840');
    }
  }
}

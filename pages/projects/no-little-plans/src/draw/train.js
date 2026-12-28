// The train, the express, and whoever is driving.

// Returns where the front car is, so the driver can sit on it.
const RAMP_TIME = 1.5;
function drawTrain(T) {
  rampUp = EASE.io(clamp((T - rampT) / RAMP_TIME));
  const S = trainS(T);
  let lead = null;
  TRAIN_EL.forEach((e, i) => {
    if (T < trainInT) {
      e.style.display = 'none';
      if (!i) lead = null;
      return;
    }
    e.style.display = '';
    const q = car(S, i, T);
    if (!i) lead = q;
    e.innerHTML = q.s;
    e.__g = T > flightT && q.z > TRACK_Z + 14 ? (q.y < DOG.y ? q.y : 900) : q.y + (q.z > 10 ? 24 : 3);
  });
  {
    const x = expressTs.find(q => T >= q && T < q + 6);
    EXPRESS_EL.forEach((e, i) => {
      const d = x === undefined ? -9999 : expressDist(T - x) - i * CAR_GAP;
      if (d < -1440 || d > EXPRESS_LEN - 14) {
        e.style.display = 'none';
        return;
      }
      e.style.display = '';
      const q = car(d + i * CAR_GAP, i, T, expressAt);
      e.innerHTML = q.s;
      e.__g = q.y + 24;
    });
  }
  return lead;
}

// Rat, pigeon or dinosaur. It rides the roof once it has boarded.
function drawCritter(T, lead) {
  const pg = $('pig'),
    bd = clamp((T - boardT) / BOARD_TIME),
    pn = NODES.pig;
  let fly = (T > pigeonT + 0.7 && T < pigeonT + 1.3) || (T > flapT && T < flapT + 0.7),
    riding = false;
  pg.__g = at(pn, 'g', T);
  if (bd > 0 && lead) {
    const tx = lead.x,
      ty = lead.y - lead.z - 22;
    let x = tx,
      y = ty,
      sx = lead.dx < 0 ? -1 : 1;
    const lg = TRAIN_EL[0].__g + 0.3;
    pg.__g = lg;
    riding = true;
    if (bd < 1) {
      const e = EASE.io(bd);
      x = mix(at(pn, 'x', T), tx, e);
      y = mix(at(pn, 'y', T), ty, e) - Math.sin(bd * PI) * 50;
      sx = tx < at(pn, 'x', T) ? -1 : 1;
      fly = true;
      riding = false;
      pg.__g = 700;
    }
    pg.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(0.0) scale(${(0.95 * sx).toFixed(2)} .95)`);
    pn.key = '';
    for (const e of SHADES) e.style.display = riding ? 'none' : '';
  }
  if (vis('pig', T)) {
    const [v, ph] = stride('pig', T, 0.15);
    if (vis('fRat', T))
      poseRat(RIG_CRITTER.fRat, v > 30 && T > ratWalksT ? 1 : 0, ph, 0, T > gnawing[0] && T < gnawing[1]);
    if (vis('fPig', T)) poseBird(RIG_CRITTER.fPig, fly ? 'fly' : riding ? 'ride' : 'idle', 0, 0);
    if (vis('fRex', T)) poseRex(RIG_CRITTER.fRex, T > rexT && T < rexT + 1.3 ? (T - rexT) / 1.3 : 0, 0);
  }
  $('pigb').setAttribute(
    'transform',
    riding ? `translate(0 ${f1(-Math.abs(sin(clock * 5)) * 1.6)}) rotate(${f1(sin(clock * 3.1) * 2.6)})` : '',
  );
}

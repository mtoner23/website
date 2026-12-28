// Draws one moment. The order matters in two places: the driver needs the train, and particles need the camera.

// the detours never quite sit still
const LOT_PARTS = LOTS.map((_, k) =>
  [...$('lb' + k).querySelectorAll('[data-w]')].map(e => [e, e.dataset.w, ...e.dataset.c.split(',').map(Number)]),
);
const partsIn = id =>
  [...$(id).querySelectorAll('[data-w]')].map(e => [e, e.dataset.w, ...e.dataset.c.split(',').map(Number)]);
const KITCHEN_PARTS = [
  ['ovn', partsIn('ovn')],
  ['chef', partsIn('chef')],
];
let chefRig;
function lotsMove(T) {
  chefRig ??= RIGS('chef');
  if (vis('chef', T)) {
    const [v] = stride('chef', T),
      ph = gait(v, T);
    poseMan(chefRig, v > 8 ? 'walk' : 'carry', ph, 3, v > 8 ? 1 : 0);
    if (v <= 8) joint(chefRig, 'armB', 12);
  }
  for (let k = 0; k < LOTS.length + 2; k++) {
    const X_ = k >= LOTS.length ? KITCHEN_PARTS[k - LOTS.length] : 0;
    if (X_ ? !vis(X_[0], T) : !vis('lb' + k, T) || at(NODES['lb' + k], 'u', T) < 0.01) continue;
    const c = clock + k * 1.7;
    (X_ ? X_[1] : LOT_PARTS[k]).forEach(([e, w, x, y], i) => {
      const rot = a => `rotate(${f1(a)} ${x} ${y})`,
        scl = (a, b) => `translate(${x} ${y}) scale(${a.toFixed(3)} ${b.toFixed(3)}) translate(${-x} ${-y})`;
      let f = '';
      if (w === 'spin') f = rot((c * 70) % 360);
      else if (w === 'sway') f = rot(sin(c * 1.9) * 5);
      else if (w === 'bob') f = `translate(0 ${f1(sin(c * 2.4) * 2.6)})` + rot(sin(c * 1.6) * 2);
      else if (w === 'hop') {
        const q = (c * 0.8) % 1,
          h = q < 0.4 ? sin((q / 0.4) * PI) : 0;
        f =
          `translate(0 ${f1(-h * 17)})` +
          scl(1 - h * 0.06 + (q > 0.4 && q < 0.5 ? 0.1 : 0), 1 + h * 0.08 - (q > 0.4 && q < 0.5 ? 0.12 : 0));
      } else if (w === 'toss') {
        const q = (c * 0.7) % 1;
        f = `translate(0 ${f1(-sin(q * PI) * 34)}) rotate(${f1(q * 360)})`;
      } else if (w === 'flick') f = scl(1 + sin(c * 13 + x) * 0.06, 1 + sin(c * 17 + x) * 0.13);
      else if (w.startsWith('puff')) {
        const q = (c * 0.38 + w[4] / 3) % 1;
        e.setAttribute('opacity', (sin(q * PI) * 0.9).toFixed(2));
        f = `translate(${f1(sin(q * 5 + k) * 7 + q * 9)} ${f1(-q * 46)})` + scl(0.4 + q * 1.3, 0.4 + q * 1.3);
      } else if (w === 'lift') f = rot(-34 * (0.5 + 0.5 * sin(c * 0.9)));
      else if (w === 'liftR') f = rot(34 * (0.5 + 0.5 * sin(c * 0.9)));
      else if (w === 'sweep') f = scl(Math.cos(c * 1.3), 1);
      else if (w === 'waddle') f = rot(sin(c * 4) * 8);
      else if (w === 'fling') {
        const q = (c * 0.36) % 1;
        f = rot(q < 0.7 ? -6 : q < 0.78 ? mix(-6, 62, (q - 0.7) / 0.08) : mix(62, -6, (q - 0.78) / 0.22));
      } else if (w === 'snore') f = scl(1, 1 + sin(c * 1.5) * 0.035);
      else if (w === 'zap') {
        f = scl(Math.floor(c * 9) % 2 ? 1 : -1, 0.8 + sin(c * 31) * 0.3);
        e.setAttribute('opacity', Math.floor(c * 13) % 4 ? 1 : 0.1);
      } else if (w === 'glow') e.setAttribute('opacity', (0.7 + 0.3 * sin(c * 3)).toFixed(2));
      else if (w === 'wave') f = rot(sin(c * 3.4) * 9);
      else if (w === 'peek') {
        const q = clamp(sin(c * 0.9) * 2.2 + 0.7);
        f = `translate(0 ${f1((1 - q) * 9)})` + scl(1, Math.max(0.05, q));
      }
      if (f) e.setAttribute('transform', f);
    });
  }
}
let liveNodes = [];
let rwK = '';
let litK = '';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PARK_SNOW_EL = [...world.querySelectorAll('.pkc')];
function draw(T) {
  drawNodes(T);
  drawWater(T);
  lotsMove(T);
  $('sky').setAttribute('transform', `translate(${f1(Math.sin(clock * 0.12) * 22)} 0)`);
  drawSteam(T);
  drawCornBlink(T);
  drawDye(T);
  drawSwamp(T);
  drawWheel(T);
  document.body.classList.toggle('storm', T > stormT);
  pose(T);
  drawFriendBoats(T);
  drawPopcornBoats(T);
  drawShamrocks(T);
  drawTraffic(T);
  drawFires(T);
  drawSkaters(T);
  drawJets(T);
  drawBulldozers(T);
  drawWindows(T);
  drawRunway(T);
  drawCritter(T, drawTrain(T));
  drawCamera(T);
  drawBits(T);
  sortStage(T);
  hud(T);
}

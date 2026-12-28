// Points the sheets at what the camera sees, and shakes them.
// Repainting all three sheets for every frame of a zoom is what makes zooms stutter. The film already knows where the
// camera will be, so while it moves, the sheets are painted once for the next STEP seconds, slightly wide, and then
// just slid and scaled into place. Once the camera stops they are painted exactly.
// A step is as long as it can be without the picture being stretched past SOFT.

const STEPS = [1, 0.6, 0.36, 0.22, 0.14];
const SOFT = 1.3;

const cameraBox = T => {
  const [x, y, z] = calm ? [490, 355, 1] : camAt(T);
  return [x - HOME_VIEW[2] / z / 2, y - HOME_VIEW[3] / z / 2, HOME_VIEW[2] / z, HOME_VIEW[3] / z];
};
// the part of the world a whole sheet shows when the camera sees box v, and the pixels per unit
const sheetBox = v => {
  const k = Math.min(fitBox.w / v[2], fitBox.h / v[3]);
  return {
    k,
    x: v[0] - ((fitBox.w - v[2] * k) / 2 + fitBox.x + MARGIN) / k,
    y: v[1] - ((fitBox.h - v[3] * k) / 2 + fitBox.y + MARGIN) / k,
    w: (fitBox.W + 2 * MARGIN) / k,
    h: (fitBox.H + 2 * MARGIN) / k,
  };
};
// the smallest sheet that covers both a and b
const cover = (a, b) => {
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y),
    s = Math.max((Math.max(a.x + a.w, b.x + b.w) - x) / a.w, (Math.max(a.y + a.h, b.y + b.h) - y) / a.h);
  return { k: a.k / s, x, y, w: a.w * s, h: a.h * s };
};

function drawCamera(T) {
  if (!fitBox) fit();
  view = cameraBox(T);
  const now = sheetBox(view);
  if (!painted || T < painted.from || T > painted.until) {
    let step, next, box;
    for (step of STEPS) {
      next = sheetBox(cameraBox(T + step));
      box = cover(cover(now, sheetBox(cameraBox(T + step / 2))), next);
      if (Math.max(now.k, next.k) / box.k < SOFT) break;
    }
    const moving = Math.abs(next.k - now.k) + Math.abs(next.x - now.x) + Math.abs(next.y - now.y) > 0.01;
    if (!moving) box = now;
    painted = { ...box, from: T, until: moving ? T + step : T };
    const vb = [box.x, box.y, box.w, box.h].map(v => v.toFixed(2)).join(' ');
    if (vb !== paintedBox) {
      paintedBox = vb;
      for (const e of SHEETS) e.setAttribute('viewBox', vb);
    }
  }
  const n = NODES.all,
    s = now.k / painted.k,
    x = (painted.x - now.x + at(n, 'x', T)) * now.k,
    y = (painted.y - now.y + at(n, 'y', T)) * now.k,
    f = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`;
  if (f !== sheetMove) {
    sheetMove = f;
    for (const e of SHEETS) e.style.transform = f;
  }
}
let paintedBox = '';
let sheetMove = '';

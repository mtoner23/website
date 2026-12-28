// Dust, sparks, splashes and popcorn, drawn on a canvas over the scene.

// ----- particles: thrown things follow a real arc, tumble, bounce and settle
const kernelArt = (R, c) => {
  const d = c === '#c9772b' ? '#9c5517' : '#e88a12',
    h = c === '#c9772b' ? '#e8a254' : '#ffd46b';
  return (
    ci(-R * 0.45, R * 0.1, R * 0.62, d) +
    ci(R * 0.5, R * 0.15, R * 0.6, d) +
    ci(0, -R * 0.4, R * 0.66, c) +
    ci(-R * 0.4, -R * 0.02, R * 0.55, c) +
    ci(R * 0.45, 0, R * 0.55, c) +
    ci(-R * 0.12, -R * 0.5, R * 0.28, h) +
    ci(R * 0.38, -R * 0.12, R * 0.2, h)
  );
};
const puffy = (R, c) =>
  ci(-R * 0.62, R * 0.1, R * 0.62, c) +
  ci(R * 0.6, R * 0.14, R * 0.58, c) +
  ci(0, -R * 0.3, R * 0.78, c) +
  ci(R * 0.1, R * 0.3, R * 0.6, c) +
  ci(-R * 0.18, -R * 0.5, R * 0.34, '#ffffff44');
const bits = (t, x, y, n, cols, o = {}) => {
  const wf = warp ? warp[1] : 1;
  t = wt(t);
  if (wf > 1 && o.spread) o = { ...o, spread: o.spread * wf };
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 2 * PI),
      r = rnd(o.r0 || 30, o.r1 || 90),
      R = rnd(...(o.size || [4, 9])),
      c = cols[i % cols.length],
      d = rnd(...(o.dur || [0.5, 0.9])) * (o.flat || o.smoke ? 1 : 1.08) * wf,
      t0 = t + (o.spread ? (o.spread * (i + rnd(0, 0.9))) / n : rnd(0, 0.1));
    const kind =
      o.kind || (o.pop ? 'pop' : o.ice ? 'ice' : o.star ? 'star' : o.flat ? 'puff' : o.smoke ? 'smoke' : 'drop');
    const tx = o.to ? o.to[0] + rnd(-1, 1) * (o.fan || 26) : x + Math.cos(a) * r,
      ty = o.to
        ? o.to[1] + rnd(-1, 1) * (o.fan || 26) * 0.45
        : (o.gy ?? y) + Math.sin(a) * r * (o.flat ? 0.4 : o.gy !== undefined ? 0.5 : 0.8);
    const R_ = Math.max(2, Math.round(R / 2) * 2),
      svg = () =>
        (spriteArt[kind + c + R_] ??= (() => {
          const R = R_;
          return kind === 'pop'
            ? kernelArt(R, c)
            : kind === 'ice'
              ? p_(`M${-R * 0.7} ${R * 0.4}L${-R * 0.2} ${-R}L${R * 0.8} ${-R * 0.3}L${R * 0.4} ${R * 0.7}Z`, c) +
                p_(`M${-R * 0.2} ${-R}L${R * 0.8} ${-R * 0.3}L${R * 0.1} ${-R * 0.1}Z`, '#ffffff')
              : kind === 'star'
                ? p_(STAR(R), c)
                : kind === 'puff' || kind === 'smoke'
                  ? puffy(R, c)
                  : el(0, 0, R, R * 0.86, c) + el(-R * 0.25, -R * 0.3, R * 0.32, R * 0.22, '#ffffff77');
        })());
    particles.push({
      R,
      R_,
      k: kind + c + R_,
      svg,
      t: t0,
      d,
      x0: x + rnd(-5, 5),
      y0: y + rnd(-4, 4),
      x1: tx,
      y1: ty,
      h: (o.h || 50) * rnd(0.72, 1.28),
      kind,
      spin: rnd(-1, 1) * (kind === 'drop' ? 0 : kind === 'puff' || kind === 'smoke' ? 40 : 520),
      r0: rnd(0, 360),
      tail: o.pop || o.ice || o.stay ? rnd(1.1, 2.2) : 0,
      back: !!o.back,
    });
  }
};
const spriteArt = {};
const spriteCache = {};
// each kind of particle is painted once, then stamped
const stamp = p =>
  (spriteCache[p.k] ??= (() => {
    const e = document.createElement('canvas'),
      w = p.R_ * 3.4;
    e.width = e.height = Math.ceil(w * 2.4);
    const c = e.getContext('2d');
    c.scale(2.4, 2.4);
    c.translate(w / 2, w / 2);
    paint(c, p.svg());
    return e;
  })());
let fxOn = false;
function drawBits(T) {
  if (!fitBox) fit();
  const c = fxC,
    [vx_, vy_, vw, vh] = view,
    k = Math.min(fitBox.w / vw, fitBox.h / vh),
    d = fitBox.d,
    ox = (fitBox.x + (fitBox.w - vw * k) / 2 - vx_ * k) * d,
    oy = (fitBox.y + (fitBox.h - vh * k) / 2 - vy_ * k) * d,
    z = k * d;
  if (fxOn) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, fxE.width, fxE.height);
    fxOn = false;
  }
  const fo = at(NODES.flk, 'o', T);
  for (const pass of [1, 0])
    for (const p of particles) {
      if (p.back !== !!pass) continue;
      const a = T - p.t;
      if (a < 0 || a > p.d + p.tail) continue;
      const q = Math.min(1, a / p.d);
      let x,
        y,
        s = 1,
        o = 1,
        r = p.r0 + p.spin * Math.min(a, p.d + 0.5),
        sx = 1,
        sy = 1;
      if (p.kind === 'puff') {
        const e = 1 - (1 - q) ** 3;
        x = mix(p.x0, p.x1, e);
        y = mix(p.y0, p.y1, e) - q * 10;
        s = 0.45 + e * 1.15;
        o = (1 - q) * 0.95;
        r = p.r0 + p.spin * q;
      } else if (p.kind === 'smoke') {
        x = p.x0 + Math.sin(a * 2.2 + p.r0) * 9 + a * 9;
        y = p.y0 - p.h * q;
        s = 0.35 + q * 1.5;
        o = Math.sin(Math.min(1, q * 1.15) * PI) * 0.62;
        r = p.r0 + p.spin * q;
      } else {
        x = mix(p.x0, p.x1, q);
        const z = 4 * p.h * q * (1 - q),
          dy = p.y1 - p.y0;
        y = p.y0 + dy * q - z;
        if (p.kind === 'drop') {
          const vx = (p.x1 - p.x0) / p.d,
            vy = (dy - 4 * p.h * (1 - 2 * q)) / p.d,
            v = Math.hypot(vx, vy),
            k = Math.min(0.5, v / 1400);
          r = (Math.atan2(vy, vx) * 180) / PI;
          sx = 1 + k;
          sy = 1 - k * 0.6;
        }
        if (p.tail && a > p.d) {
          let b = a - p.d,
            hh = p.h * 0.2,
            k = 0,
            dx = (p.x1 - p.x0) * 0.05;
          for (const L of [0.3, 0.2, 0.13]) {
            if (b < L) {
              const u = b / L;
              y -= 4 * hh * u * (1 - u);
              x += dx * (k + u);
              break;
            }
            b -= L;
            hh *= 0.34;
            k++;
          }
          if (k > 2) x += dx * 3;
          o = clamp((p.d + p.tail - a) / 0.35);
        }
        s = clamp(q * 9, 0.35, 1) * (p.tail ? 1 : clamp((1 - q) * 9));
      }
      if (s <= 0 || o <= 0) continue;
      const e = stamp(p),
        f = ((s * p.R) / p.R_) * z,
        A = (r * PI) / 180,
        cs = Math.cos(A) * f,
        sn = Math.sin(A) * f,
        w = p.R_ * 3.4;
      fxOn = true;
      c.globalAlpha = o;
      c.setTransform(cs * sx, sn * sx, -sn * sy, cs * sy, ox + x * z, oy + y * z);
      c.drawImage(e, -w / 2, -w / 2, w, w);
    }
  if (fo > 0) {
    fxOn = true;
    c.globalAlpha = fo;
    c.setTransform(z, 0, 0, z, ox, oy);
    c.fillStyle = '#fff';
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const q = (clock * (0.13 + (i % 5) * 0.025) + i * 0.618) % 1,
        x = ((i * 137.5) % 2700) - 820 + Math.sin(clock * 1.3 + i) * 14,
        y = -90 + q * (480 + ((i * 71) % 420)),
        r = 2.5 + (i % 4);
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 2 * PI);
    }
    c.fill();
  }
  c.globalAlpha = 1;
}

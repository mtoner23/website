// Paints a finished drawing once into a flat picture, because moving a picture is far cheaper than redrawing it.

// Finished scenery is painted once into a small picture. Moving a picture is far cheaper than redrawing a few hundred shapes.
const AT_ = a => {
  const o = {};
  for (const m of a.matchAll(/([\w-]+)="([^"]*)"/g)) o[m[1]] = m[2];
  return o;
};
const paint = (c, svg) => {
  const st = [{}];
  const tf = t => {
    for (const m of (t || '').matchAll(/(translate|scale|rotate|skewX)\(([^)]*)\)/g)) {
      const v = m[2]
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number);
      if (m[1] === 'translate') c.translate(v[0], v[1] || 0);
      else if (m[1] === 'scale') c.scale(v[0], v[1] ?? v[0]);
      else if (m[1] === 'rotate') {
        if (v.length > 2) {
          c.translate(v[1], v[2]);
          c.rotate((v[0] * PI) / 180);
          c.translate(-v[1], -v[2]);
        } else c.rotate((v[0] * PI) / 180);
      } else c.transform(1, 0, Math.tan((v[0] * PI) / 180), 1, 0, 0);
    }
  };
  for (const m of svg.matchAll(/<(\/?)(g|path|ellipse|circle|rect)\b([^>]*?)(\/?)>/g)) {
    if (m[1]) {
      if (m[2] === 'g') {
        st.pop();
        c.restore();
      }
      continue;
    }
    const a = { ...st[st.length - 1], ...AT_(m[3]) };
    if (!/transform=/.test(m[3])) delete a.transform;
    if (!/opacity=/.test(m[3].replace(/-opacity/g, ''))) delete a.opacity;
    c.save();
    tf(a.transform);
    if (a.opacity) c.globalAlpha *= +a.opacity;
    if (m[2] === 'g') {
      const k = { ...a };
      delete k.transform;
      delete k.opacity;
      delete k.id;
      st.push(k);
      continue;
    }
    const P = m[2] === 'path' ? new Path2D(a.d) : new Path2D();
    if (m[2] === 'ellipse') P.ellipse(+(a.cx || 0), +(a.cy || 0), Math.max(0, +a.rx), Math.max(0, +a.ry), 0, 0, 2 * PI);
    else if (m[2] === 'circle') P.arc(+(a.cx || 0), +(a.cy || 0), +a.r, 0, 2 * PI);
    else if (m[2] === 'rect') {
      const w = +a.width,
        h = +a.height,
        q = Math.min(+(a.rx || 0), w / 2, h / 2);
      if (P.roundRect) P.roundRect(+(a.x || 0), +(a.y || 0), w, h, q);
      else P.rect(+(a.x || 0), +(a.y || 0), w, h);
    }
    const f = a.fill ?? '#000',
      k = a.stroke;
    if (f !== 'none') {
      c.fillStyle = f;
      c.fill(P);
    }
    if (k && k !== 'none') {
      c.strokeStyle = k;
      c.lineWidth = +(a['stroke-width'] || 1);
      c.lineCap = a['stroke-linecap'] || 'butt';
      c.lineJoin = a['stroke-linejoin'] || 'miter';
      c.setLineDash(a['stroke-dasharray'] ? a['stroke-dasharray'].split(/[\s,]+/).map(Number) : []);
      c.stroke(P);
    }
    c.restore();
  }
};
const bakeCache = {};
// bk(drawing, [left, top, right, bottom], pixels per unit)
const bk = (svg, [x0, y0, x1, y1], k = 2.4) => {
  x0 = Math.floor(x0);
  y0 = Math.floor(y0);
  x1 = Math.ceil(x1);
  y1 = Math.ceil(y1);
  const key = svg + '|' + [x0, y0, x1, y1];
  return (bakeCache[key] ??= (() => {
    try {
      const e = document.createElement('canvas');
      e.width = Math.ceil((x1 - x0) * k);
      e.height = Math.ceil((y1 - y0) * k);
      const c = e.getContext('2d');
      c.scale(k, k);
      c.translate(-x0, -y0);
      paint(c, svg);
      return `<image x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" preserveAspectRatio="none" href="${e.toDataURL('image/png')}"/>`;
    } catch {
      return svg;
    }
  })());
};
// many small marks of one colour become one path
const merge = svg => {
  const M = new Map();
  for (const m of svg.matchAll(/<(path|ellipse)\b([^>]*?)\/>/g)) {
    const a = AT_(m[2]);
    let k, d;
    if (m[1] === 'path') {
      k = [a.stroke, a['stroke-width']].join();
      d = a.d;
    } else {
      const w = Math.max(1, Math.round(+a.rx + +a.ry));
      k = [a.fill, w].join();
      d = `M${a.cx} ${a.cy}h.01`;
    }
    M.set(k, (M.get(k) || '') + d);
  }
  return [...M]
    .map(([k, d]) => {
      const [c, w] = k.split(',');
      return ln(d, c, w);
    })
    .join('');
};

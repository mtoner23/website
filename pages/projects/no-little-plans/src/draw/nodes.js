// Every node that a turn can move: work out where it is now, and touch the page only if that changed.

// Nodes that have finished moving are skipped.
function drawNodes(T) {
  const snowed = at(NODES.tcov, 'o', T).toFixed(2);
  if (snowed !== parkSnow) {
    parkSnow = snowed;
    PARK_SNOW_EL.forEach(e => e.setAttribute('opacity', snowed));
  }
  for (const n of liveNodes) {
    const zz = T >= n.last ? 2 : T < n.first ? 1 : 0;
    if (zz && n.st === zz && n.key) continue;
    n.st = zz;
    const v = q => at(n, q, T),
      o = v('o'),
      s = v('s'),
      u = n.in ? v('u') : 1;
    let f = `translate(${f1(v('x'))} ${f1(v('y'))})`;
    const r = v('r');
    if (r) f += ` rotate(${f1(r)})`;
    f += ` scale(${(s * v('sx')).toFixed(3)} ${(s * v('sy')).toFixed(3)})`;
    const p = v('p'),
      vis = o > 0.005 && s * v('sy') !== 0 && (p > 0 || !n.ds.length) && u > 0,
      key = f + o.toFixed(2) + p.toFixed(3) + vis + u.toFixed(3);
    if (key === n.key) continue;
    n.key = key;
    n.el.setAttribute('transform', f);
    n.el.setAttribute('opacity', o.toFixed(2));
    n.el.style.display = vis ? '' : 'none';
    if (n.in) {
      n.in.setAttribute('transform', `translate(0 ${f1((1 - u) * n.H)})`);
      if (n.cl !== u < 1) {
        n.cl = u < 1;
        const e = n.el.firstElementChild;
        if (n.cl) e.setAttribute('clip-path', n.cu);
        else e.removeAttribute('clip-path');
      }
    }
    for (const d of n.ds) d.setAttribute('stroke-dashoffset', 1 - p);
  }
}
let parkSnow = '';

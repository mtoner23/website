// What stands in front of what.

// Everything standing on the map shares one group, sorted every frame by how near its feet are.
let standing = [];
let actKey = '';
const near = (e, T) => {
  if (e.__g !== undefined) return e.__g;
  const n = NODES[e.id];
  if (!n) return 0;
  const v = at(n, 'g', T);
  return v === v ? v : n.b.y;
};
let depthOrder = null;
function sortStage(T) {
  if (depthOrder) {
    let p = -1e9,
      ok = 1;
    for (const e of depthOrder) {
      const v = near(e, T);
      if (v < p) {
        ok = 0;
        break;
      }
      p = v;
    }
    if (ok) return;
  }
  const a = standing.map((e, i) => [near(e, T), i, e]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  depthOrder = a.map(q => q[2]);
  const k = a.map(q => q[1]).join();
  if (k === actKey) return;
  actKey = k;
  let nx = null;
  const box = $('act');
  for (let i = a.length - 1; i >= 0; i--) {
    const e = a[i][2];
    if (e.nextSibling !== nx || e.parentNode !== box) box.insertBefore(e, nx);
    nx = e;
  }
}
standing = [...$('act').children];
for (const e of [...$('tboats').children, ...$('boats').children]) {
  e.__g = 0;
  standing.push(e);
}
standing.push(...EXPRESS_EL);
for (const c of TRAIN_EL) {
  c.__g = 0;
  standing.push(c);
}

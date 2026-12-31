// Building blocks for low-poly models: a few primitives, and merge(), which bakes a list of coloured parts into one geometry.
import * as T from 'three';
// parts: [geometry, colour, [x,y,z], [rx,ry,rz], [sx,sy,sz]]
export function merge(parts) {
  const pos = [], nor = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color();
  for (const [g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of parts) {
    const n = (g.index ? g.toNonIndexed() : g.clone());
    n.applyMatrix4(m.compose(new T.Vector3(...p), q.setFromEuler(e.set(...r)), new T.Vector3(...s)));
    pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
    c.set(color);
    for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return out;
}
export const box = (x, y, z) => new T.BoxGeometry(x, y, z);
export const ball = (r, d = 7) => new T.SphereGeometry(r, d, Math.ceil(d * .7));
export const dome = (r, d = 8) => new T.SphereGeometry(r, d, 4, 0, 6.3, 0, 1.65);
export const pill = (r, h) => r < .1 ? new T.CylinderGeometry(r, r, h + r, 5) : new T.CapsuleGeometry(r, h, 2, 7);      // hundreds are drawn at once, so keep them cheap
export const cone = (r, h, n = 7) => new T.ConeGeometry(r, h, n);
export const rod = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
export const rock = r => new T.DodecahedronGeometry(r, 0);
export const hoop = (r, t, n = 16) => new T.TorusGeometry(r, t, 5, n);
export const both = f => [-1, 1].flatMap(f);              // mirror a part left and right
export const eyes = (y, z, gap = .09, size = 1, color = '#fff') => both(s => [[box(.12, .07, .06), color, [s * gap, y, z], [0, 0, s * .35], [size, size, size]]]);

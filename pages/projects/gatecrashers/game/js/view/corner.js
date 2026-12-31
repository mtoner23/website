// Real corners. The rules think of every road as running straight ahead; this bends the picture. After a turn-off each road curves
// away, and since the squad always faces up the screen, it's the world that swings round as you drive through.
// It's done on the graphics chip, to everything at once: each object is moved and turned as a whole, and road strips point by point.
import * as T from 'three';
import { swing, smooth, SWING, ARC, APART } from '../rules/road.js';
// The curve to the right, sampled: where the road is and which way it points, v metres in. To the left is its mirror image.
const N = 32, FINE = 40, curve = [];
{ let x = 0, u = 0; for (let i = 0; i <= N; i++) { curve.push(new T.Vector3(x, u, SWING * smooth(i / N))); for (let k = 0; k < FINE; k++) { const h = SWING * smooth((i + (k + .5) / FINE) / N), l = ARC / N / FINE; x += Math.sin(h) * l; u += Math.cos(h) * l; } } }
// Position (x across, u along) and heading on a road, `v` metres after the fork. `way` is -1 left, 0 straight on, 1 right.
export function along(v, way) {
  if (!way || v <= 0) return { x: 0, u: v, h: 0 };
  const over = Math.max(0, v - ARC), t = Math.min(N, v / ARC * N), i = Math.min(N - 1, Math.floor(t)), f = t - i, a = curve[i], b = curve[i + 1], h = a.z + (b.z - a.z) * f;
  return { x: way * (a.x + (b.x - a.x) * f + over * Math.sin(h)), u: a.y + (b.y - a.y) * f + over * Math.cos(h), h: way * h };
}
const on = { value: 0 }, off = { value: 0 }, ref = { value: new T.Vector3() }, start = { value: 0 }, way = { value: [0, 0, 0, 0, 0] }, whole = { value: 1 }, points = { value: 0 }, table = { value: curve };
const F = v => v.toFixed(3), HEAD = `uniform float uOn, uStart, uWhole, uWay[5]; uniform vec3 uRef, uCurve[${N + 1}];\n`;
const BODY = `vec4 mvPosition = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelMatrix * mvPosition;
if (uOn > .5) {
  vec4 o = vec4(0., 0., 0., 1.);
#ifdef USE_INSTANCING
  o = instanceMatrix * o;
#endif
  o = modelMatrix * o; if (uWhole < .5) o = mvPosition;
  float v = -o.z - uStart, h = 0.; vec2 p = vec2(o.x, v);
  if (v > 0. || abs(o.x) > ${F(APART / 2)}) {
    float rel = floor(o.x / ${F(APART)} + .5), a = uWay[int(clamp(rel + 2., 0., 4.))], side = o.x - rel * ${F(APART)}; v = max(0., v); p = vec2(side, v);
    if (abs(a) > .5) {
      float s = min(${F(N)}, v / ${F(ARC)} * ${F(N)}); int i = int(min(${F(N - 1)}, floor(s))); vec3 c = mix(uCurve[i], uCurve[i + 1], s - float(i));
      h = a * c.z; p = vec2(a * c.x, c.y) + max(0., v - ${F(ARC)}) * vec2(sin(h), cos(h)) + side * vec2(cos(h), -sin(h));
    }
  }
  float t = h - uRef.z, cs = cos(uRef.z), sn = sin(uRef.z); vec2 q = p - uRef.xy, r = vec2(mvPosition.x - o.x, o.z - mvPosition.z);
  mvPosition.x = q.x * cs - q.y * sn + r.x * cos(t) + r.y * sin(t);
  mvPosition.z = -(q.x * sn + q.y * cs - r.x * sin(t) + r.y * cos(t));
}
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
// Every material gets this. Set `material.bends` to 'never' (sky, sea, bullets) or 'points' (long strips) for the exceptions.
T.Material.prototype.onBeforeCompile = function (shader) {
  if (!shader.vertexShader.includes('#include <project_vertex>')) return;
  Object.assign(shader.uniforms, { uOn: this.bends === 'never' ? off : on, uWhole: this.bends === 'points' ? points : whole, uRef: ref, uStart: start, uWay: way, uCurve: table });
  shader.vertexShader = HEAD + shader.vertexShader.replace('#include <project_vertex>', BODY);
};
T.Frustum.prototype.intersectsObject = () => true;          // three.js can't know where bent things end up, so let it draw them all

// Call once a frame. Returns how far round the corner the squad has turned (radians), and how sharply it's turning right now.
let side = 0, last = null;
export function setCorner(sim, dt) {
  const f = sim.fork; on.value = +!!f?.turn; if (!on.value) { last = null; return { turned: 0, rate: 0 }; }
  const q = sim.onRoad, want = Math.sign(swing(f, q)), v = -f.d; start.value = f.d; if (f !== last) { last = f; side = 0; }
  for (let i = 0; i < 5; i++) { const r = q + i - 2; way.value[i] = r >= 0 && r < f.roads.length ? Math.sign(swing(f, r)) : 0; }
  // While you can still change your mind, the view swings over gently from one road's curve to the other's.
  side = Math.abs(want - side) < .003 ? want : side + (want - side) * (1 - Math.exp(-dt * 7)); if (v <= 0) side = want;
  const c = along(v, 1), k = Math.abs(side); ref.value.set(side * c.x, v + (c.u - v) * k, side * c.h);
  return { turned: ref.value.z, rate: v > 0 && v < ARC ? side * (along(v + .5, 1).h - along(Math.max(0, v - .5), 1).h) : 0 };
}

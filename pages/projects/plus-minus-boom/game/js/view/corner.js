// Real corners. The rules think of every road as running straight ahead; this bends the picture. After a turn-off each road swings
// away on an arc, and since the squad always faces up the screen, it's the world that swings round as you drive through.
// It's done on the graphics chip, to everything at once: each object is moved and turned as a whole, and road strips point by point.
import * as T from 'three';
import { bend, swing, CORNER, ARC, SPREAD, APART } from '../rules/road.js';
const on = { value: 0 }, off = { value: 0 }, ref = { value: new T.Vector4() }, start = { value: 0 }, mid = { value: [0, 0, 0, 0, 0] }, turn = { value: [0, 0, 0, 0, 0] }, whole = { value: 1 }, points = { value: 0 };
const HEAD = `uniform float uOn, uStart, uWhole, uMid[5], uTurn[5]; uniform vec4 uRef;\n`;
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
  float u = -o.z - uStart, h = 0.; vec2 p = vec2(o.x, u);
  if (u > ${CORNER.toFixed(3)} || abs(o.x) > ${(APART / 2).toFixed(1)}) {
    float rel = floor(o.x / ${APART.toFixed(1)} + .5); int i = int(clamp(rel + 2., 0., 4.));
    float a = uTurn[i], c = uMid[i], side = o.x - rel * ${APART.toFixed(1)} - c, v = max(0., u - ${CORNER.toFixed(3)}); p = vec2(c, ${CORNER.toFixed(3)});
    if (abs(a) < .01) p.y += v;
    else { float R = ${ARC.toFixed(4)} / a; h = a * min(1., v / ${ARC.toFixed(4)}); p += vec2(R * (1. - cos(h)), R * sin(h)) + max(0., v - ${ARC.toFixed(4)}) * vec2(sin(h), cos(h)); }
    p += side * vec2(cos(h), -sin(h));
  }
  float t = h - uRef.w, cs = cos(uRef.w), sn = sin(uRef.w); vec2 q = p - uRef.yz, r = vec2(mvPosition.x - o.x, o.z - mvPosition.z);
  mvPosition.x = uRef.x + q.x * cs - q.y * sn + r.x * cos(t) + r.y * sin(t);
  mvPosition.z = -(q.x * sn + q.y * cs - r.x * sin(t) + r.y * cos(t));
}
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
// Every material gets this. Set `material.bends` to 'never' (sky, sea, bullets) or 'points' (long strips) for the exceptions.
T.Material.prototype.onBeforeCompile = function (shader) {
  if (!shader.vertexShader.includes('#include <project_vertex>')) return;
  Object.assign(shader.uniforms, { uOn: this.bends === 'never' ? off : on, uWhole: this.bends === 'points' ? points : whole, uRef: ref, uStart: start, uMid: mid, uTurn: turn });
  shader.vertexShader = HEAD + shader.vertexShader.replace('#include <project_vertex>', BODY);
};
T.Frustum.prototype.intersectsObject = () => true;          // three.js can't know where bent things end up, so let it draw them all

// Call once a frame. Returns how far round the corner the squad has turned, in radians.
export function setCorner(sim) {
  const f = sim.fork; on.value = +!!f?.turn; if (!on.value) return 0;
  const q = sim.onRoad, k = f.roads.length, at = -f.d, c = bend(f, q, 0), a = swing(f, q), v = at - CORNER; start.value = f.d;
  for (let i = 0; i < 5; i++) { const r = q + i - 2, real = r >= 0 && r < k; mid.value[i] = real ? (r - (k - 1) / 2) * SPREAD : 0; turn.value[i] = real ? swing(f, r) : 0; }
  if (v <= 0 || !a) { ref.value.set(c, c, at, 0); return 0; }
  const h = a * Math.min(1, v / ARC), R = ARC / a, w = Math.max(0, v - ARC);
  ref.value.set(c, c + R * (1 - Math.cos(h)) + w * Math.sin(h), CORNER + R * Math.sin(h) + w * Math.cos(h), h); return h;
}

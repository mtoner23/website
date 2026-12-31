// Shared helpers for drawing many copies of one shape in a single call.
import * as T from 'three';
const O = new T.Object3D();
export function inst(scene, fallback, geo, n, mat = fallback) {
  const m = new T.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; scene.add(m); return m;
}
export function put(mesh, i, x, y, z, ry = 0, s = 1, rx = 0) {
  O.position.set(x, y, z); O.rotation.set(rx, ry, 0); O.scale.setScalar(s); O.updateMatrix(); mesh.setMatrixAt(i, O.matrix);
}
export function done(mesh, n) { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; }

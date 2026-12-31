// The road surface and kerbs as one bendable strip per road, reshaped every frame to follow forks and the arena.
import * as T from 'three';
export const STEP = 1.5, FIRST = -15, COUNT = 100, KERB = .42;      // metres between samples, where they start, how many
const STRIPS = 7;                                                // surface, then inner side, top and outer side of each kerb
export class Ribbon {
  constructor(scene) {
    const n = STRIPS * 2 * COUNT, idx = [], up = [0, 1, 0], nor = [up, [1, .3, 0], up, [-1, .2, 0], [-1, .3, 0], up, [1, .2, 0]], N = [];
    for (let s = 0; s < STRIPS; s++) for (let i = 0; i < COUNT; i++) { N.push(...nor[s], ...nor[s]); if (i < COUNT - 1) { const a = (s * COUNT + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = this.geo = new T.BufferGeometry(); this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(this.col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(idx);
    this.mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); this.mesh.material.bends = 'points'; this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  paint(road, kerb) {
    const a = new T.Color(road), b = new T.Color(kerb), per = COUNT * 2;
    for (let i = 0; i < STRIPS * per; i++) { const c = i < per ? a : b; this.col.set([c.r, c.g, c.b], i * 3); }
    this.geo.attributes.color.needsUpdate = true;
  }
  // edge(d) → { on, L, R, kl, kr, wl, wr }: the surface's left and right edges, then each kerb's height (0-1) and width.
  // `slip` keeps samples pinned to the road rather than the camera, so curves don't ripple as you drive.
  shape(edge, slip) {
    let any = false;
    for (let i = 0; i < COUNT; i++) {
      const d = FIRST + i * STEP - slip, { on, L, R, kl, kr, wl, wr } = edge(d), y = on ? 0 : -40; any ||= on;
      const hl = y + kl * KERB, hr = y + kr * KERB, deep = side => y - (side > .01 ? .8 : 0);
      const pts = [L, y, R, y, L, y, L, hl, L, hl, L - wl, hl, L - wl, hl, L - wl, deep(kl), R, y, R, hr, R, hr, R + wr, hr, R + wr, hr, R + wr, deep(kr)];
      for (let s = 0; s < STRIPS; s++) for (let k = 0; k < 2; k++) this.pos.set([pts[s * 4 + k * 2], pts[s * 4 + k * 2 + 1], -d], ((s * COUNT + i) * 2 + k) * 3);
    }
    this.mesh.visible = any; this.geo.attributes.position.needsUpdate = true;
  }
}

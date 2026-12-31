// Bodies that go flying: enemies you shoot, soldiers you lose.
import { inst, put, done } from './instancing.js';
import * as M from './models.js';
import { FOES } from './foes.js';
const MAX = 46;
export class Ragdolls {
  constructor(scene, mat) { this.kinds = { grunt: FOES.grunt(), runner: FOES.runner(), bat: FOES.bat(), bit: FOES.bit(), shield: FOES.shield(), soldier: M.soldier() }; for (const k in this.kinds) this.kinds[k] = { mesh: inst(scene, mat, this.kinds[k], MAX), list: [] }; }
  clear() { for (const k in this.kinds) this.kinds[k].list = []; }
  settle(by) { for (const k in this.kinds) for (const b of this.kinds[k].list) b.x -= by; }
  throw(kind, x, z, { vx = 0, vy = 6, vz = -6, s = 1 } = {}) {
    const K = this.kinds[kind]; if (!K) return; if (K.list.length >= MAX) K.list.shift();
    const r = () => Math.random() - .5; K.list.push({ x, y: .3, z, vx: vx + r() * 5, vy: vy * (.7 + Math.random() * .6), vz: vz * (.6 + Math.random() * .8), a: r() * 2, b: 0, sa: r() * 8, sb: (6 + Math.random() * 8) * Math.sign(vz || 1), t: 1.1, s });
  }
  draw(speed, dt) {
    for (const k in this.kinds) {
      const { mesh, list } = this.kinds[k]; let n = 0;
      for (const b of list) {
        b.t -= dt; b.vy -= 19 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz + speed) * dt; b.a += b.sa * dt; b.b += b.sb * dt;
        if (b.y < .15 && b.vy < 0 && Math.abs(b.x) < 4.6) { b.y = .15; b.vy *= -.35; b.vx *= .6; b.vz *= .5; b.sb *= .4; }
        if (b.t > 0) put(mesh, n++, b.x, b.y, b.z, b.a, b.s * Math.min(1, b.t * 4), b.b);
      }
      this.kinds[k].list = list.filter(b => b.t > 0); done(mesh, n);
    }
  }
}

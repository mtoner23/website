// Draws recruits, crates, barrels, saws, and dividing walls.
import * as T from 'three';
import { inst, put, done } from './instancing.js';
import * as M from './models.js';
import { makeSign, write } from './sign.js';
import { sawAt } from '../rules/pieces.js';
import { short } from '../rules/gates.js';
import { RoadSigns } from './road-signs.js';

const SAWS = 48;
export class PiecesView {
  constructor(scene, mat) {
    Object.assign(this, { scene, mat, t: 0, live: new Map(), pools: { crate: [] } });
    this.recruits = inst(scene, mat, M.recruit(), 110); this.barrels = inst(scene, mat, M.barrel(), 20); this.saws = inst(scene, mat, M.saw(), SAWS);
    this.grooves = inst(scene, mat, new T.BoxGeometry(1, .03, .3), SAWS, new T.MeshBasicMaterial({ color: '#22303f' }));
    this.walls = inst(scene, mat, new T.BoxGeometry(.4, 1, 1), 3, new T.MeshLambertMaterial({ color: '#f3f6f8' }));
    this.noses = inst(scene, mat, new T.BoxGeometry(.75, 1.3, .75), 3, new T.MeshLambertMaterial({ color: '#ffd21f' }));
    this.caps = inst(scene, mat, new T.BoxGeometry(.46, .22, .9), 60, new T.MeshLambertMaterial({ color: '#ef2b3d' }));
    this.crateGeo = M.crate(); this.signs = new RoadSigns(scene); this.O = new T.Object3D();
  }
  make(kind) {
    const o = new T.Group();
    o.add(new T.Mesh(this.crateGeo, this.mat));
    o.sign = makeSign(new T.PlaneGeometry(2.5, 1.9), 320, 243); o.sign.position.set(0, 3.1, .2); o.add(o.sign);
    return o;
  }
  paint(p, c, rank) {
    c.fillStyle = '#1677ff'; c.beginPath(); c.roundRect(6, 6, 308, 231, 26); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke();
    write(c, '+' + short(p.gives), { size: 104, x: 160, y: 78, edge: '#0b3f94', max: 280 }); write(c, short(Math.ceil(p.hits / rank)) + ' hits', { size: 66, x: 160, y: 180, edge: '#0b3f94', color: '#ffd21f', max: 280 });
  }
  draw(sim, dt) {
    this.signs.draw(sim); this.t += dt; const n = { recruit: 0, barrel: 0, saw: 0, wall: 0, cap: 0 }, seen = new Set(), O = this.O;
    for (const p of sim.pieces) {
      const z = -p.d, off = sim.shift(p), x = p.x + off;
      if (p.kind === 'recruit' && n.recruit < 110) { const ph = this.t * 7 + p.id; put(this.recruits, n.recruit++, x, Math.abs(Math.sin(ph)) * .28, z, Math.PI + Math.sin(ph * .5) * .4, 1.05 + Math.min(.35, p.worth / 60)); }
      if (p.kind === 'barrel') put(this.barrels, n.barrel++, x, 0, z, this.t * .6 + p.id, 1.05 + p.hit * 2);
      if (p.kind === 'saw' && n.saw < SAWS) {
        // Pop-up blades sink into their slot, and peek out just before they rise.
        const goal = p.up !== false ? 1 : sawAt(sim, p, .3).up ? .35 : 0; p.rise = (p.rise ?? goal) + (goal - (p.rise ?? goal)) * (1 - Math.exp(-dt * 16));
        const y = -.95 + 1.8 * p.rise, big = p.mode === 'hunt' ? 1.3 : 1.12;
        O.position.set(x, y, z); O.rotation.set(0, 0, -this.t * (p.mode === 'hunt' ? 24 : 14)); O.scale.setScalar(big); O.updateMatrix(); this.saws.setMatrixAt(n.saw, O.matrix);
        const wide = { hunt: 7.6, bounce: 0, pop: 1.7 }[p.mode] ?? p.amp * 2 + 1.4;
        O.rotation.set(0, 0, 0); O.position.set((p.mode === 'hunt' ? 0 : p.cx) + off, .02, z); O.scale.set(wide || .001, 1, 1); O.updateMatrix(); this.grooves.setMatrixAt(n.saw++, O.matrix);
      }
      if (p.kind === 'wall' && n.wall < 3) {
        O.rotation.set(0, 0, 0); O.position.set(off, .45, z - p.len / 2); O.scale.set(1, 1, p.len); O.updateMatrix(); this.walls.setMatrixAt(n.wall++, O.matrix);
        put(this.noses, n.wall - 1, off, .6, z + .3, Math.PI / 4);
        for (let d = .5; d < p.len && n.cap < 60; d += 2) put(this.caps, n.cap++, off, 1.02, z - d);
      }
      if (!this.pools[p.kind]) continue;
      seen.add(p); let o = this.live.get(p);
      if (!o) { o = this.pools[p.kind].pop() || this.make(p.kind); o.sign.key = ''; o.sign.last = -9; o.kind = p.kind; this.live.set(p, o); this.scene.add(o); }
      o.sign.show(p.hits + '/' + sim.rank, sim.time, c => this.paint(p, c, sim.rank));
      const k = 1 + p.hit * .7, shake = p.hit ? Math.sin(this.t * 90) * .06 : 0;
      o.position.set(x + shake, 0, z); o.scale.set(k, k, k);
      const far = 1 + Math.max(0, Math.min(1, (p.d - 15) / 35)) * .5; if (p.kind === 'crate') { o.sign.scale.setScalar(far); o.sign.position.y = 2.2 + .95 * far; }
    }
    for (const [p, o] of this.live) if (!seen.has(p)) { this.scene.remove(o); this.live.delete(p); this.pools[o.kind].push(o); }
    done(this.recruits, n.recruit); done(this.barrels, n.barrel); done(this.saws, n.saw); done(this.grooves, n.saw); done(this.walls, n.wall); done(this.noses, n.wall); done(this.caps, n.cap);
  }
}

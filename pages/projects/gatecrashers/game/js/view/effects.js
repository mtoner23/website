// Particles, shockwaves and explosions.
import * as T from 'three';
import { inst, put, done } from './instancing.js';
const MAX = 260, C = new T.Color();

export class Effects {
  constructor(scene) {
    this.scene = scene; this.bits = [];
    this.rings = this.pool(8, new T.RingGeometry(.82, 1, 36).rotateX(-Math.PI / 2)); this.blasts = this.pool(8, new T.IcosahedronGeometry(1, 1));
    this.bitMesh = inst(scene, new T.MeshLambertMaterial(), new T.BoxGeometry(.2, .2, .2), MAX);
  }
  pool(n, geo) {
    return Array.from({ length: n }, () => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide })); m.visible = false; m.life = 0; this.scene.add(m); return m; });
  }
  start(pool, x, y, z, color, size, time) {
    const m = pool.reduce((a, b) => b.life < a.life ? b : a); m.material.color.set(color); m.position.set(x, y, z); Object.assign(m, { life: time, time, size, visible: true });
  }
  ring(x, z, color = '#fff', size = 4, time = .45) { this.start(this.rings, x, .08, z, color, size, time); }
  blast(x, z, size = 3) { this.start(this.blasts, x, 1, z, '#ffd21f', size, .32); this.start(this.blasts, x, 1.1, z, '#ff6a1f', size * .75, .42); this.ring(x, z, '#fff', size * 1.6); this.burst(x, z, ['#ff8a1f', '#ffd21f', '#22303f'], 26, 9, 1); }
  settle(by) { for (const b of this.bits) b.x -= by; for (const m of [...this.rings, ...this.blasts]) m.position.x -= by; }
  clear() { this.bits = []; for (const m of [...this.rings, ...this.blasts]) { m.visible = false; m.life = 0; } }
  draw(sim, dt) {
    this.drawBits(sim.speed, dt);
    for (const m of [...this.rings, ...this.blasts]) {
      if (m.life <= 0) continue;
      m.life -= dt; m.position.z += sim.speed * dt; m.visible = m.life > 0;
      const k = 1 - m.life / m.time; m.scale.setScalar(Math.max(.01, m.size * (1 - (1 - k) ** 3))); m.material.opacity = (1 - k) * .9;
    }
  }
  burst(x, z, color, n, v = 4, y = .8) {
    for (let i = 0; i < n; i++) {
      if (this.bits.length >= MAX) this.bits.shift();
      const a = Math.random() * 6.3, s = v * (.4 + Math.random() * .6);
      this.bits.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: v * (.5 + Math.random()), t: .6 + Math.random() * .3, c: Array.isArray(color) ? color[i % color.length] : color, s: .6 + Math.random() * .8 });
    }
  }
  drawBits(speed, dt) {
    this.bits = this.bits.filter(b => (b.t -= dt) > 0);
    this.bits.forEach((b, i) => {
      b.vy -= 16 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz + speed) * dt; if (b.y < .1) { b.y = .1; b.vy *= -.4; }
      put(this.bitMesh, i, b.x, b.y, b.z, b.t * 9, b.s * Math.min(1, b.t * 3), b.t * 7); this.bitMesh.setColorAt(i, C.set(b.c));
    });
    done(this.bitMesh, this.bits.length);
  }
}

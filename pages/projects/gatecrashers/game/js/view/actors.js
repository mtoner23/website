// Squad, enemies, bullets and the boss.
import * as T from 'three';
import { inst, put, done } from './instancing.js';
import * as M from './models.js';
import { FOES, WALKS, ARMOR, FITS } from './foes.js';
import { GUN_LOOKS, BULLETS } from './guns.js';
import { makeBoss, plate } from './bosses.js';
import { formation, SIZE, LOOKS } from '../rules/army.js';
import { wearing, LOOKS as TIERS } from '../rules/foes.js';
import { gunLevel } from '../rules/guns.js';
const MAX = { squad: 90, foe: 230, bullet: 260, plates: 12, grunt: 230, runner: 230, bat: 90, bomber: 40, blob: 60, bit: 120, shield: 40, brute: 16 };
const C = new T.Color(), WHITE = new T.Color('#fff');

export class Actors {
  constructor(scene, mat) { Object.assign(this, { scene, mat, t: 0, slots: new Map(), fall: 0, arrivals: [], rank: 0 }); this.build(); }
  build() {
    this.squad = M.SOLDIERS.map(make => inst(this.scene, this.mat, make(), MAX.squad)); this.squadLegs = inst(this.scene, this.mat, M.leg('#0b3f94'), MAX.squad * 2);
    this.guns = GUN_LOOKS.map(make => inst(this.scene, this.mat, make(), MAX.squad));
    this.foes = Object.fromEntries(Object.entries(FOES).map(([k, make]) => [k, inst(this.scene, this.mat, make(), MAX[k])]));
    this.armor = Object.fromEntries(Object.entries(ARMOR).map(([k, make]) => [k, Array.from({ length: TIERS }, (_, i) => inst(this.scene, this.mat, make(i + 1), k === 'small' ? MAX.foe : 90))]));
    this.plates = inst(this.scene, this.mat, plate(), MAX.plates);
    this.foeLegs = inst(this.scene, this.mat, M.leg('#8d0f22'), MAX.foe * 2);
    this.shots = inst(this.scene, this.mat, new T.BoxGeometry(.13, .13, .85), MAX.bullet, new T.MeshBasicMaterial({ color: '#fff27a' })); this.shots.material.bends = 'never';      // bullets fly straight, even at a corner
    this.shade = inst(this.scene, this.mat, new T.CircleGeometry(.36, 10).rotateX(-Math.PI / 2), MAX.squad + MAX.foe + 12, new T.MeshBasicMaterial({ color: '#10243f', transparent: true, opacity: .28, depthWrite: false }));
  }
  setTheme(name) { this.theme = name; this.reset(); }
  reset() { this.slots.clear(); this.fall = 0; this.arrivals = []; this.who = null; if (this.boss) this.boss.visible = false; }
  // Boss bodies are built once per look and kept, so a long run never makes more than one of each.
  dress(B) {
    if (this.boss) this.boss.visible = false;
    const look = B.look || 'ogre'; this.looks ||= {};
    if (!this.looks[look]) { this.looks[look] = makeBoss(look, new T.MeshLambertMaterial({ vertexColors: true })); this.scene.add(this.looks[look]); }
    this.boss = this.looks[look]; this.who = B; this.fall = 0; this.land = 1; this.boss.rotation.set(0, 0, 0);
  }
  draw(sim, dt) {
    this.t += dt; this.nShade = 0;
    this.drawSquad(sim, dt); this.drawFoes(sim); this.drawShots(sim); this.drawBoss(sim, dt);
    done(this.shade, this.nShade);
  }
  shadow(x, z, s) { if (this.nShade < this.shade.instanceMatrix.count) put(this.shade, this.nShade++, x, .02, z, 0, s); }
  legs(mesh, i, x, z, ph, ry, amp, y = 0, size = 1) {
    for (const s of [-1, 1]) put(mesh, i * 2 + (s > 0), x + s * .11 * size, .42 * size + y, z, ry, size, Math.sin(ph) * s * amp);
  }
  // Where the next new soldiers come from: a pick-up spot, or (by default) dropping in from the gate overhead.
  arrive(x, d, count) { for (let i = 0; i < Math.min(40, count); i++) this.arrivals.push({ x, z: -d }); }
  drawSquad(sim, dt) {
    const { units, fit } = formation(sim.n, sim.rank), move = sim.speed > 0 && !sim.over, win = sim.over === 'win', ease = 1 - Math.exp(-dt * 11);
    const grew = sim.n > (this.was ?? 0); this.was = sim.n;      // only new recruits drop in; reshuffles after a loss just step into place
    this.face = (this.face || 0) + (-Math.atan(sim.slope) - (this.bank || 0) * 4 - (this.face || 0)) * ease;      // turn to face where the bullets go
    const lv = gunLevel(sim.gun); if (lv !== this.gunAt) { this.pump = this.gunAt && lv > this.gunAt ? 1 : 0; this.gunAt = lv; } this.pump = Math.max(0, (this.pump || 0) - dt * 1.6);      // a new gun swells for a moment
    const gun = this.guns[(lv - 1) >> 1]; for (const g of this.guns) if (g !== gun) g.count = 0;
    const count = [0, 0, 0, 0, 0], total = Math.min(units.length, MAX.squad), seen = new Set();
    for (let i = 0; i < total; i++) {
      const [lv, tx, tz] = units[i], k = count[lv]++, key = lv * 1000 + k; seen.add(key);
      let p = this.slots.get(key);                       // each soldier eases towards its place, so the crowd flows as it changes
      if (!p) { const from = lv === 0 && this.arrivals.shift(); this.slots.set(key, p = from ? { x: from.x - sim.x - sim.bend(0), z: from.z, s: .9, y: 0, v: 4 } : { x: tx, z: tz, s: .2, y: !grew ? 0 : lv ? .1 : 2.5 + Math.random() * 2.5, v: grew && lv ? 5 + lv : 0 }); }
      p.x += (tx - p.x) * ease; p.z += (tz - p.z) * ease; p.s += (1 - p.s) * ease * (lv ? .7 : 1);
      if (p.y > 0 || p.v > 0) { p.v -= 30 * dt; p.y = Math.max(0, p.y + p.v * dt); if (!p.y) p.v = 0; }
      const ph = this.t * (13 - lv * 1.6) + i * 1.7, hop = win ? Math.abs(Math.sin(this.t * 7 + i)) * .6 : move ? Math.abs(Math.sin(ph)) * .08 : 0;
      const x = sim.x + p.x + sim.bend(-p.z), size = SIZE[lv] * p.s * fit;
      put(this.squad[lv], k, x, hop + p.y, p.z, win ? Math.sin(this.t * 3 + i) : this.face, size);
      put(gun, i, x, hop + p.y, p.z, win ? Math.sin(this.t * 3 + i) : this.face, size * (1 + this.pump * .5));
      this.legs(this.squadLegs, i, x, p.z, ph, 0, move ? .8 : 0, p.y + hop, size);
      this.shadow(x, p.z, size * 1.05);
    }
    for (const key of this.slots.keys()) if (!seen.has(key)) this.slots.delete(key);
    this.arrivals.length = 0; this.squad.forEach((m, lv) => done(m, count[lv])); done(this.squadLegs, total * 2); done(gun, total);
  }
  drawFoes(sim) {
    const n = {}, worn = {}; let L = 0, all = 0;
    for (const k in this.foes) n[k] = 0; for (const k in this.armor) worn[k] = Array(TIERS).fill(0);
    for (const e of sim.enemies) {
      const m = this.foes[e.type], i = n[e.type]; if (i >= MAX[e.type] || all++ >= MAX.foe) continue; n[e.type]++;
      const big = e.type === 'brute', air = e.type === 'bat', soft = e.type === 'blob' || e.type === 'bit';
      const ph = this.t * (e.type === 'runner' || e.type === 'bit' ? 16 : big ? 5 : air ? 9 : 11) + e.ph, turn = Math.atan2(sim.x - e.x, Math.max(6, e.d)) * .8;
      const s = 1 + e.hit * 1.8 - (e.born || 0) * 4 + Math.min(.3, (e.tier || 0) * .045), x = e.x + sim.shift(e);
      const y = air ? Math.sin(ph) * .28 : Math.abs(Math.sin(ph)) * (big ? .16 : soft ? .3 : .09), tilt = air ? Math.sin(ph) * .22 : 0;
      put(m, i, x, y, -e.d, turn, s, tilt);
      m.setColorAt(i, e.hit > 0 ? C.setRGB(2.4, 2.4, 2.4) : WHITE);
      const look = wearing(e), fit = FITS[e.type];
      if (look && fit) { const a = this.armor[fit[0]][look - 1], k = worn[fit[0]][look - 1]; if (k < a.instanceMatrix.count) { worn[fit[0]][look - 1]++; put(a, k, x, y + fit[1] * s, -e.d, turn, s * fit[2], tilt); } }
      if (WALKS[e.type]) this.legs(this.foeLegs, L++, x, -e.d, ph, Math.PI, .8);
      this.shadow(x, -e.d, big ? 3 : e.type === 'blob' ? 2 : 1.1);
    }
    for (const k in n) done(this.foes[k], n[k]); for (const k in worn) worn[k].forEach((c, i) => done(this.armor[k][i], c));
    done(this.foeLegs, L * 2);
  }
  drawShots(sim) {
    const n = Math.min(sim.bullets.length, MAX.bullet), look = Math.min(LOOKS, sim.rank) - 1, s = [.95, 1.15, 1.35, 1.6, 1.85][look];
    if (this.shotAt !== this.gunAt) { this.shotAt = this.gunAt; this.shots.material.color.set(BULLETS[this.gunAt - 1]); }
    for (let i = 0; i < n; i++) { const b = sim.bullets[i]; put(this.shots, i, b.wx, .75, -b.d, -Math.atan(b.slope), s); }
    done(this.shots, n);
  }
  // Later bosses arrive with more plates around them; each stands for an equal share of its health.
  drawPlates(B, size, high) {
    const all = Math.min(MAX.plates, 2 + Math.floor(B.tier || 0) * 2), left = B.dead || !B.tier ? 0 : Math.ceil(all * B.hp / B.max), R = 3.3 * size;
    if (this.lost !== B) { this.lost = B; this.left = left; } if (left < this.left && this.onPlate) this.onPlate(B.x + (Math.random() - .5) * R, 2.2 * size, -B.d); this.left = left;
    for (let i = 0; i < left; i++) { const a = this.t * .9 + i / all * 6.283; put(this.plates, i, B.x + Math.sin(a) * R, high + (2.1 + Math.sin(this.t * 2 + i) * .2) * size, -B.d + Math.cos(a) * R * .75, a, size); }
    done(this.plates, left);
  }
  drawBoss(sim, dt) {
    const B = sim.boss || sim.fallen; if (!B) { if (this.boss) this.boss.visible = false; done(this.plates, 0); return; }
    if (B !== this.who) this.dress(B);
    const g = this.boss, size = B.size || 1, high = !B.here ? (B.d - 22) * 3.2 : B.leap ? Math.sin(Math.min(1, B.d / 22) * Math.PI) * 5 : 0;       // drops out of the sky as you arrive
    g.visible = this.fall < 1.5 && high < 40; if (!g.visible) return done(this.plates, 0);
    this.drawPlates(B, size, high);
    if (B.dead) this.fall += dt;
    const f = this.fall, roar = B.stun > .25, mad = B.angry;
    this.land = B.here ? Math.max(0, (this.land ?? 1) - dt * 2.6) : 1;                   // squash on landing
    const squash = B.here ? Math.sin(this.land * Math.PI) * .3 : -.12, k = size * (1.15 + B.hit * .5 + (roar ? .16 + Math.sin(this.t * 40) * .025 : 0));
    // The bull runs you down for real: out along the lane it marked, then back to its place.
    const run = sim.hazards.find(h => h.style === 'charge' && h.t < .45); if (run) this.dash = { x: (run.a + run.b) / 2, k: 1 - run.t / .45 }; else if (this.dash) { this.dash.k -= dt * 1.7; if (this.dash.k <= 0) this.dash = null; }
    const go = this.dash && !f ? this.dash.k ** 1.5 : 0;
    g.position.set(B.x + (go ? (this.dash.x - B.x) * Math.min(1, go * 2) : 0) + (f ? Math.sin(this.t * 60) * .12 : 0), high + Math.abs(Math.sin(this.t * (mad ? 5 : 3))) * .12 - f * f * 1.2, -B.d + go * (B.d - 1.5));
    g.rotation.set(-f * .9 - (roar ? .22 : 0), Math.sin(this.t * (mad ? 2.4 : 1.4)) * .09, 0); g.scale.set(k * (1 + squash * .6), k * (1 - squash), k * (1 + squash * .6));
    g.body.material.color.setRGB(...(B.hit > 0 ? [1.7, 1.7, 1.7] : mad ? [1.5, .72, .72] : [1, 1, 1]));
    const up = roar || high ? 1 : B.raise > .16 ? Math.min(1, (1.3 - Math.min(1.3, B.raise)) * 4 + .3) : 0;
    for (const a of g.arms) { a.rotation.x += (-up * 2.7 - a.rotation.x) * Math.min(1, dt * (up ? 9 : 26)); a.rotation.z = a.side * ((roar ? .7 : .25) + Math.sin(this.t * 3) * .06); }
    if (!f) this.shadow(g.position.x, g.position.z, 6 * size / (1 + high * .06));
  }
}

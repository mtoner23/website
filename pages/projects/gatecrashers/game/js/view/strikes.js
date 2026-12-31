// Everything that lands on the road: the warning painted on the ground, the thing on its way (an axe, a boulder, a bolt), and what it leaves behind.
// The rules only know where and when (rules/hazards.js); each `style` decides the look.
import * as T from 'three';
import { merge, box, ball, cone, rod, rock, hoop, both } from './shapes.js';
const DARK = '#22303f', STEEL = '#dfe7ee';
// The models. Weapons point up (+y) with the business end on top.
const MODELS = {
  axe: () => merge([[rod(.09, .11, 2.6, 6), '#8b5a35', [0, 0, 0]], ...both(s => [[cone(.95, .9, 3), STEEL, [s * .5, .85, 0], [0, 0, s * 1.57], [1, 1, .22]], [box(.12, 1.25, .1), '#fff', [s * .93, .85, 0]]]), [ball(.17, 6), '#ffd21f', [0, 1.35, 0]]]),
  shell: () => merge([[rod(.3, .3, .9, 8), DARK, [0, 0, 0]], [cone(.3, .6, 8), '#ef2b3d', [0, -.75, 0], [Math.PI, 0, 0]], [box(.9, .3, .08), '#ef2b3d', [0, .6, 0]], [box(.08, .3, .9), '#ef2b3d', [0, .6, 0]]]),
  bubble: () => new T.IcosahedronGeometry(1.1, 2),
  boulder: () => merge([[rock(1.75), '#7d8894', [0, 0, 0]], [rock(.7), '#5f6974', [1, .8, .6]], [rock(.6), '#8f9ba8', [-.9, -.7, .9]], [rock(.55), '#5f6974', [-.4, 1.2, -.8]]]),
  rock: () => merge([[rock(1), '#7d8894'], [rock(.5), '#ff8a1f', [.3, -.5, .3]], [rock(.5), '#5f6974', [-.6, .4, 0]]]),
  // The tip is at y = 0, so it can stand in the road.
  sword: () => merge([[box(.72, 4.4, .16), STEEL, [0, 2.7, 0]], [box(.16, 4.2, .24), '#8fa3b8', [0, 2.8, 0]], [cone(.42, .8, 4), STEEL, [0, .3, 0], [Math.PI, .785, 0], [1, 1, .3]], [box(2.1, .34, .42), '#ffc21f', [0, 5, 0]], [rod(.16, .16, 1.1, 7), '#8d1d36', [0, 5.7, 0]], [ball(.28, 7), '#ffc21f', [0, 6.4, 0]]]),
  mine: () => merge([[ball(.62, 9), DARK, [0, .25, 0], [0, 0, 0], [1, .6, 1]], ...Array.from({ length: 6 }, (_, i) => [cone(.1, .34, 5), '#ffd21f', [Math.cos(i * 1.047) * .6, .35, Math.sin(i * 1.047) * .6], [Math.sin(i * 1.047), 0, -Math.cos(i * 1.047)]]), [ball(.2, 7), '#ff3b30', [0, .66, 0]]]),
  ink: () => merge([[ball(.7, 9), '#2a1550'], [ball(.35, 7), '#6a3dc9', [.2, .25, .45]]]),
  puddle: () => merge([[rod(1, 1, .05, 18), '#2a1550', [0, .05, 0]], [rod(.45, .45, .06, 12), '#2a1550', [.95, .05, .3]], [rod(.35, .35, .06, 12), '#2a1550', [-.9, .05, -.4]], [rod(.3, .3, .07, 10), '#6a3dc9', [.25, .06, -.3]]]),
  // One jagged bolt, 14 metres tall, standing on the ground.
  bolt: () => { const pts = [[0, 0], [.9, 2.6], [-.5, 3.4], [.7, 6.6], [-.8, 7.6], [.3, 11], [-.2, 14]]; return merge(pts.slice(1).flatMap(([x, y], i) => { const [a, b] = pts[i], len = Math.hypot(x - a, y - b); return [[box(.34, len + .2, .34), '#ffffff', [(x + a) / 2, (y + b) / 2, 0], [0, 0, -Math.atan2(x - a, y - b)]]]; })); },
  // Lies along the road, reaching from the boss to you.
  tentacle: () => merge(Array.from({ length: 11 }, (_, i) => [ball(1.15 - i * .075, 9), i % 2 ? '#8a5cff' : '#6a3dc9', [Math.sin(i * .7) * .5, .55, -21 + i * 2.35], [0, 0, 0], [1, .8, 1.5]])),
  claw: () => merge([[ball(1.5, 10), '#ff6b38', [0, 1, -3], [0, 0, 0], [.9, .7, 1.2]], [cone(.95, 4.4, 7), '#ff6b38', [-.75, 1, .2], [1.57, 0, .22]], [cone(.7, 3.8, 7), '#ffc08a', [.95, 1, 0], [1.57, 0, -.25]], [rod(.4, .5, 14, 7), '#e8542a', [0, 1, -11], [1.57, 0, 0]]]),
  spike: () => merge([[cone(.42, 2.4, 6), '#c6ff4a', [0, 1.1, 0]], [cone(.26, 1.4, 6), '#0f7a5f', [.6, .6, .2], [0, 0, -.3]], [cone(.26, 1.5, 6), '#0f7a5f', [-.55, .6, -.2], [0, 0, .3]]]),
  scythe: () => merge([[hoop(2.2, .26, 20), '#59ffb0', [0, 0, 0], [0, 0, 0], [1, 1, .6]]].map(([g, c, ...o]) => [new T.TorusGeometry(2.2, .26, 5, 16, 2.7), c, ...o]).concat([[new T.TorusGeometry(2.2, .1, 5, 16, 2.7), '#ffffff', [0, 0, .2]]])),
  flame: () => merge([[cone(.55, 1.9, 6), '#ff5c1f', [0, .9, 0]], [cone(.34, 1.2, 6), '#ffd21f', [0, .7, .2]], [cone(.3, 1.1, 5), '#ff8a1f', [.4, .5, 0], [0, 0, -.4]]]),
  beam: () => new T.BoxGeometry(1, 1.1, 24).translate(0, .8, -11),
};
const GLOWS = { bubble: ['#8fe8ff', .5], bolt: ['#f4fbff', 1], beam: ['#ff5c3a', .75] };      // drawn with plain light, partly see-through
const TINT = { claw: '#ff6b2a', bubble: '#2aa8e0', tentacle: '#8a3dff', ink: '#5a2ab8', wave: '#8a3dff', bolt: '#19c98a', scythe: '#19c98a', spike: '#7fbf1a', fire: '#ff6a00' };
const RED = '#ff1f35', CAP = 40, spin = new T.Euler(), O = new T.Object3D(), clamp = v => Math.max(0, Math.min(1, v));

export class Strikes {
  constructor(scene) {
    Object.assign(this, { scene, marks: new Map(), spare: [], left: [], t: 0, mesh: {}, n: {} });
    this.mat = new T.MeshLambertMaterial({ vertexColors: true });
  }
  clear() { this.left = []; }
  put(kind, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) {
    let m = this.mesh[kind];
    if (!m) { const g = GLOWS[kind]; m = this.mesh[kind] = new T.InstancedMesh(MODELS[kind](), g ? new T.MeshBasicMaterial({ color: g[0], transparent: true, opacity: g[1], depthWrite: false }) : this.mat, CAP); m.count = 0; this.scene.add(m); }
    const i = this.n[kind] || 0; if (i >= CAP) return; this.n[kind] = i + 1;
    O.position.set(x, y, z); O.rotation.copy(spin.set(rx, ry, rz)); typeof s === 'number' ? O.scale.setScalar(s) : O.scale.set(...s); O.updateMatrix(); m.setMatrixAt(i, O.matrix);
  }
  // Something just landed. Keep its picture for a moment.
  land(h) { const life = { bolt: .22, laser: .3, tentacle: .55, claw: .4, spike: .7, axe: .5, boulder: .5, cleave: .4 }[h.style]; if (life) this.left.push({ ...h, life, full: life }); }
  draw(sim, dt) {
    this.t += dt; this.n = {}; const B = sim.boss, bd = B ? B.d : 22, bx = B ? B.x : 0;
    this.drawMarks(sim);
    for (const h of sim.hazards) if (!h.follow) this.flying(h, sim, bx, bd);
    for (const l of this.left) { l.life -= dt; if (l.life > 0) this.landed(l, 1 - l.life / l.full, bx, bd); } this.left = this.left.filter(l => l.life > 0);
    for (const k in this.mesh) { const m = this.mesh[k]; m.count = this.n[k] || 0; m.visible = !!m.count; m.instanceMatrix.needsUpdate = true; }
  }
  // On its way: k goes from 0 (just thrown) to 1 (here).
  flying(h, sim, bx, bd) {
    const t = this.t, d = h.by === 'boss' ? 0 : sim.speed * h.t, x = h.x + (h.by === 'boss' ? 0 : sim.bend(d)), k = 1 - h.t / .75, mid = (h.a + h.b) / 2;
    if (h.t <= 0) {                                             // lasting things
      if (h.style === 'ink') { const s = h.r * clamp(-h.t * 6 + .3) * Math.min(1, (h.stay + h.t) * 3); this.put('puddle', h.x, 0, 0, [s, 1, s], 0, h.id); }
      if (h.style === 'mine') this.put('mine', h.x, 0, 0, 1.25 + Math.sin(t * 18) * .08, 0, t);
      if (h.style === 'sword') this.put('sword', h.x, -.5 - clamp((-h.t - h.stay + .3) * 3) * 6, 0, .92, 0, h.id % 2 ? .3 : -.3, .06);
      if (h.kind === 'beam') {
        const at = h.from + (h.to - h.from) * clamp(-h.t / h.stay);
        if (h.style === 'scythe') { this.put('scythe', at, 1.2, 0, 1.05, -1.2, 0, t * 26); this.put('scythe', at, 1.2, 0, .8, -1.2, 0, t * 26 + 2.4); }
        else for (let i = 0; i < 9; i++) { const f = i / 8, z = -bd * (1 - f); this.put('flame', bx + (at - bx) * f + Math.sin(t * 30 + i * 2) * .3, .1, z, .7 + f * .9 + Math.sin(t * 40 + i) * .2, .5); }
      }
      return;
    }
    switch (h.style) {
      case 'shell': if (h.t < 2.6) this.put('shell', x, h.t * 26 + .8, -d, 1.5, 0, h.t * 5); break;
      case 'rock': if (h.t < 1.2) this.put('rock', x, h.t * 20 + .8, 0, 1.25, h.t * 5, h.id); break;
      case 'sword': if (h.t < .9) this.put('sword', x, h.t * h.t * 26 - .5, 0, .92, 0, h.t * 9 + (h.id % 2 ? .3 : -.3)); break;
      case 'mine': if (k > 0) this.put('mine', bx + (x - bx) * k, Math.sin(k * 3.14) * 5, -bd * (1 - k), 1.25, k * 9); break;
      case 'ink': if (k > 0) this.put('ink', bx + (x - bx) * k, 2 * (1 - k) + Math.sin(k * 3.14) * 5, -bd * (1 - k), 1 + k * .4, k * 6); break;
      case 'axe': if (k > 0) { const back = h.warn > 1.6, from = back ? h.x + 5 * Math.sign(-h.x || 1) : bx; this.put('axe', from + (x - from) * k, 1.4 + Math.sin(k * 3.14) * 3, back ? 5 * (1 - k) - 6 * Math.sin(k * 3.14) : -bd * (1 - k), 1.35, back ? 0 : -k * 22, 0, back ? k * 22 : 0); } break;
      case 'bubble': { const f = clamp(1 - h.t / 1.3); if (h.t < 1.3) this.put('bubble', bx + (x - bx) * f + Math.sin(t * 5 + h.id) * .4 * (1 - f), 1.3 + Math.sin(f * 3.14) * 2.6, -bd * (1 - f), .5 + f * .75, 0, t); break; }
      case 'boulder': { const f = clamp(1 - h.t / 1.1); if (h.t < 1.1) this.put('boulder', bx + (x - bx) * Math.min(1, f * 1.6), 1.5, -bd * (1 - f), 1.05, f * 11); break; }
      case 'tentacle': if (h.t < .5) this.put('tentacle', mid, (h.t / .5) * 7, 0, 1, -h.t * .9); break;                     // raised, then slapped down
      case 'claw': if (h.t < .5) { const wide = Math.max(1, Math.round((h.b - h.a) / 3.6)); for (let i = 0; i < wide; i++) this.put('claw', h.a + (i + .5) * (h.b - h.a) / wide, h.t * 9, 0, 1.05, -h.t * .7); } break;
      case 'laser': this.put('beam', mid, 0, 0, [.12 + .1 * Math.sin(t * 30), .15, 1]); break;                                    // a thin aiming light
      case 'fire': if (h.t < .5) for (let i = 0; i < 3; i++) this.put('flame', bx + Math.sin(t * 20 + i * 2) * .5, 1.5, -bd + 1 + i * .5, .6 * (1 - h.t)); break;
      case 'scythe': if (h.t < .6) this.put('scythe', h.from, 1.2, 0, 1.05 * (1 - h.t), -1.2, 0, t * 12); break;
    }
  }
  landed(h, k, bx, bd) {
    const mid = (h.a + h.b) / 2, fade = 1 - k;
    switch (h.style) {
      case 'bolt': this.put('bolt', h.x, 0, 0, [1 + (this.t * 20 % 1) * .3, 1, 1], 0, Math.floor(this.t * 24) * 2.1); if (k < .5) this.put('bolt', h.x + .3, 0, -.4, [.6, 1, .6], 0, 2); break;
      case 'laser': this.put('beam', mid, 0, 0, [(h.b - h.a) * fade * .8, 1, 1]); break;
      case 'tentacle': this.put('tentacle', mid, k > .6 ? -(k - .6) * 5 : Math.sin(this.t * 60) * .06, 0, 1); break;
      case 'claw': { const wide = Math.max(1, Math.round((h.b - h.a) / 3.6)); for (let i = 0; i < wide; i++) this.put('claw', h.a + (i + .5) * (h.b - h.a) / wide, 0, -k * 6, 1.05); break; }
      case 'spike': { const up = k < .2 ? k * 5 : 1 - (k - .2) * 1.25; if (h.kind === 'circle') this.put('spike', h.x, -.2, 0, [1.4, 1.5 * up, 1.4], 0, h.id); else for (let x = h.a + .8, i = 0; x < h.b; x += 1.5, i++) for (const z of [0, -4, -8]) this.put('spike', x + (i % 2) * .3, -.2, z + (i % 3) * .6, [1.2, 1.4 * up, 1.2], 0, i); break; }
      case 'axe': this.put('axe', h.x, 1.1, 0, 1.35, -2.7 + Math.sin(this.t * 50) * .08 * fade, 0, 0); break;
      case 'cleave': this.put('axe', mid, 1.6, -3, 2.6, -1.9, 0, 0); break;
      case 'boulder': this.put('boulder', h.x, 1.5 - k * 4, k * 9, 1.05, k * 8); break;
    }
  }

  // ---- warnings on the ground
  flat(g, geo, color, y, o = 1) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); m.position.y = y; g.add(m); return m; }
  // A disc with a white ring and an X, flashing faster as the moment comes; a yellow ring closes in on it.
  target() {
    const g = new T.Group(); g.cross = []; const disc = () => new T.CircleGeometry(1, 32).rotateX(-Math.PI / 2);
    g.disc = this.flat(g, disc(), RED, .04, .45); g.fill = this.flat(g, disc(), RED, .05, .6); g.rim = this.flat(g, new T.RingGeometry(.86, 1, 36).rotateX(-Math.PI / 2), '#fff', .06);
    for (const a of [1, -1]) { const b = this.flat(g, new T.PlaneGeometry(1.35, .24).rotateX(-Math.PI / 2), '#fff', .07); b.rotation.y = a * Math.PI / 4; g.cross.push(b); }
    g.near = this.flat(g, new T.RingGeometry(.93, 1, 40).rotateX(-Math.PI / 2), '#ffd21f', .08); return g;
  }
  // A band down the road that fills up; for beams, an arrowed track showing how far it will sweep.
  strip() { const g = new T.Group(), plane = () => new T.PlaneGeometry(1, 34).rotateX(-Math.PI / 2); g.base = this.flat(g, plane(), RED, .03, .3); g.fill = this.flat(g, plane(), RED, .04, .5); g.arrows = [0, 1, 2].map(() => { const s = new T.Shape([[0, .9], [1, 0], [0, -.9], [.35, 0]].map(p => new T.Vector2(...p))); return this.flat(g, new T.ShapeGeometry(s).rotateX(-Math.PI / 2), '#fff', .06, .9); }); g.position.z = -9; return g; }
  drawMarks(sim) {
    const seen = new Set(); let next = null;
    for (const h of sim.hazards) if (h.kind === 'circle' && h.by === 'boss' && !h.follow && h.t > 0 && (!next || h.t < next.t)) next = h;
    for (const h of sim.hazards) {
      const ring = h.kind === 'circle' || h.kind === 'pool';
      if (h.follow || h.t > (ring ? 2.6 : 1.5) || (h.t <= 0 && h.kind !== 'beam')) continue;       // later ones light up in turn
      seen.add(h.id); let m = this.marks.get(h.id);
      if (!m) { const i = this.spare.findIndex(o => o.ring === ring); m = i < 0 ? ring ? this.target() : this.strip() : this.spare.splice(i, 1)[0]; m.ring = ring; this.marks.set(h.id, m); this.scene.add(m); const c = TINT[h.style] || RED; (ring ? [m.disc, m.fill] : [m.base, m.fill]).forEach(o => o.material.color.set(c)); m.tint = c; }
      const full = clamp(1 - h.t / Math.min(ring ? 2.1 : 1.5, h.warn));
      if (!ring) {
        const beam = h.kind === 'beam', a = beam ? Math.min(h.from, h.to) - h.w / 2 : h.a, b = beam ? Math.max(h.from, h.to) + h.w / 2 : h.b; m.position.x = (a + b) / 2; m.base.scale.x = b - a;
        const way = Math.sign(h.to - h.from); m.arrows.forEach((o, i) => { o.visible = beam && h.t > 0; o.scale.x = way; o.position.set(((this.t * 1.6 + i / 3) % 1 - .5) * (b - a - 2) * way, .06, 9); });
        if (beam) { const at = h.from + (h.to - h.from) * clamp(-h.t / h.stay); m.fill.scale.x = h.w; m.fill.position.x = at - m.position.x; } else { m.fill.position.x = 0; m.fill.scale.x = Math.max(.01, (b - a) * full); }
        continue;
      }
      // Against a boss only the next one to land is bright (or any landing with it); the rest wait their turn as faint outlines.
      const d = h.by === 'boss' ? 0 : sim.speed * h.t, x = h.x + (h.by === 'boss' ? 0 : sim.bend(d)), live = h.by !== 'boss' || !next || h.kind === 'pool' || h.t - next.t < .1, lit = live && Math.sin((1 - h.t) * (h.t < .7 ? 34 : 17)) > -.2;
      m.position.set(x, 0, -d); m.scale.setScalar(h.r); m.renderOrder = live ? 2 : 1;
      m.fill.visible = live && !h.hunt; m.fill.scale.setScalar(Math.max(.01, full)); m.disc.material.opacity = h.hunt ? .12 : lit ? .6 : live ? .25 : .13;
      m.rim.material.color.set(h.hunt ? '#ffd21f' : lit ? '#fff' : m.tint); m.rim.material.opacity = live ? 1 : .45;
      for (const c of m.cross) { c.visible = !h.hunt; c.material.opacity = live ? 1 : .22; }
      m.near.visible = live && !h.hunt; m.near.scale.setScalar(1 + clamp(h.t * .94) * 1.6);
    }
    for (const [id, m] of this.marks) if (!seen.has(id)) { this.scene.remove(m); this.marks.delete(id); this.spare.push(m); }
  }
}

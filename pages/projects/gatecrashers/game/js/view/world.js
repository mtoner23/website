// The causeway, sea, sky and everything that scrolls past.
import * as T from 'three';
import { inst, put, done } from './instancing.js';
import * as M from './models.js';
import { THEMES, PLACES } from './themes.js';
import { Scenery } from './scenery.js';
import { Ribbon, STEP } from './ribbon.js';
import { ROAD } from '../rules/constants.js';
import { bend, halfWidth, smooth, swing, APART } from '../rules/road.js';
import { along } from './corner.js';

export class World {
  constructor(scene, mat) {
    Object.assign(this, { scene, mat, t: 0, scroll: 0 });
    scene.fog = new T.Fog('#fff', 42, 105);
    this.hemi = new T.HemisphereLight('#fff', '#8aa0b8', 1.8); this.sun = new T.DirectionalLight('#fff', 2.1); this.sun.position.set(-5, 10, 6);
    scene.add(this.hemi, this.sun); this.build();
  }
  build() {
    const add = (g, m, y = 0, z = -40) => { const o = new T.Mesh(g, m); o.position.set(0, y, z); this.scene.add(o); return o; };
    this.sky = add(new T.SphereGeometry(150, 16, 12), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } },
      vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.0,.35,h)),1.);\n#include <colorspace_fragment>\n}',
    }), 0, 0);
    this.disc = add(new T.CircleGeometry(9, 32), new T.MeshBasicMaterial({ fog: false }), 24, -135); this.disc.material.bends = 'never'; this.heading = this.turned = 0;
    this.seaMat = new T.MeshLambertMaterial(); this.seaMat.bends = 'never'; this.sea = add(new T.PlaneGeometry(320, 300).rotateX(-Math.PI / 2), this.seaMat, -3);
    this.waves = inst(this.scene, this.mat, new T.BoxGeometry(1, .02, .12), 90, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .35 }));
    this.kerbMat = new T.MeshLambertMaterial(); this.ribbons = [0, 1, 2].map(() => new Ribbon(this.scene));
    this.dash = inst(this.scene, this.mat, new T.BoxGeometry(.16, .02, 1.7), 90, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75 }));
    this.posts = inst(this.scene, this.mat, new T.BoxGeometry(.5, .3, .9), 190, this.postMat = new T.MeshLambertMaterial({ color: '#ef2b3d' }));
    this.lamps = inst(this.scene, this.mat, M.lamp(), 24); this.piers = inst(this.scene, this.mat, new T.CylinderGeometry(.7, .9, 3.4, 8), 60, this.kerbMat);
    this.arrows = inst(this.scene, this.mat, M.arrow(), 3, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8 })); this.patches = inst(this.scene, this.mat, new T.BoxGeometry(1, .012, 1), 12, new T.MeshBasicMaterial({ color: '#1b2733', transparent: true, opacity: .09, depthWrite: false }));
    this.scenery = new Scenery(this.scene, this.mat, (...a) => this.edge(...a)); this.slide = 0; this.wet = 1;
    this.clouds = inst(this.scene, this.mat, M.merge([[new T.SphereGeometry(4, 8, 6), '#fff', [0, 0, 0], [0, 0, 0], [1.7, .55, .7]], [new T.SphereGeometry(3, 8, 6), '#fff', [3, 1.4, 0]], [new T.SphereGeometry(2.4, 8, 6), '#fff', [-2.4, 1.2, 0]]]), 18, new T.MeshBasicMaterial({ color: '#fff', fog: false, transparent: true, opacity: .8 })); this.clouds.material.bends = 'never';
  }
  // Change the scenery, all at once or fading over some seconds.
  setTheme(name, seconds = 0) {
    if (seconds) this.scenery.place = name; else this.scenery.reset(name); this.water = PLACES[name].water ? 1 : 0; if (!seconds) { this.wet = this.water; this.heading = 0; }
    this.to = Object.fromEntries(Object.entries(THEMES[name]).map(([k, v]) => [k, typeof v === 'string' ? new T.Color(v) : v])); this.to.cloud = name === 'night' ? .12 : .8;
    if (!seconds || !this.now) { this.now = { ...this.to }; for (const k in this.now) if (this.now[k].isColor) this.now[k] = this.now[k].clone(); this.fading = 0; this.tint(); } else this.fading = seconds;
  }
  tint() {
    const t = this.now;
    this.sky.material.uniforms.a.value.copy(t.top); this.sky.material.uniforms.b.value.copy(t.low);
    this.scene.fog.color.copy(t.low); this.seaMat.color.copy(t.sea); for (const r of this.ribbons) r.paint(t.road, t.kerb); this.kerbMat.color.copy(t.kerb); this.postMat.color.copy(t.post);
    this.sun.color.copy(t.sun); this.hemi.intensity = t.amb; this.disc.material.color.copy(t.sun); this.clouds.material.opacity = t.cloud;
  }
  fade(dt) {
    const k = Math.min(1, dt / this.fading); this.fading -= dt;
    for (const n in this.now) if (this.now[n].isColor) this.now[n].lerp(this.to[n], k); else this.now[n] += (this.to[n] - this.now[n]) * k;
    this.tint();
  }
  // A foggy stage closes in, and clears when it's over.
  haze(on, dt) { const f = this.scene.fog, k = 1 - Math.exp(-dt * 1.2); f.near += ((on ? 16 : 42) - f.near) * k; f.far += ((on ? 46 : 105) - f.far) * k; }
  loop(i, gap, n, near = 12) { return near - (((i * gap - this.scroll) % (gap * n)) + gap * n) % (gap * n); }
  // The outline of road r at distance d. Where roads still overlap they're cut along the line between them, so no two surfaces
  // ever share a spot; kerbs rise out of the ground as a gap opens.
  edge(sim, r, d) {
    const f = sim.fork, k = f ? f.roads.length : 1, half0 = halfWidth(sim.level, sim.dist + d), OFF = { on: false, L: 0, R: 0, kl: 0, kr: 0, wl: 0, wr: 0 };
    if (r >= k) return OFF;
    if (f?.turn) return this.curved(sim, f, r, d, half0);
    // A road that slants is wider measured straight across.
    const at = q => f ? bend(f, q, d) : 0, lean = f ? (bend(f, r, d + .5) - bend(f, r, d - .5)) : 0, half = half0 * Math.min(1.8, Math.hypot(1, lean)), c = at(r), step = k > 1 ? at(1) - at(0) : 0;      // before they part, the roads are slices of one road
    const gap = step - half * 2, side = open => open ? { h: 1, w: .4 } : { h: Math.min(1, Math.max(0, gap / 1.2)), w: Math.min(.4, Math.max(0, gap / 2.2)) };
    const cut = Math.min(half, step / 2), l = side(r === 0), g = side(r === k - 1);
    return { on: true, c, half, L: c - (r ? cut : half), R: c + (r === k - 1 ? half : cut), kl: l.h, wl: l.w, kr: g.h, wr: g.w, lines: gap > .4 || (r === 0 && step < .02) };
  }
  // The same for a turn-off, where each road starts as a slice of this one and curves out of the others' way.
  // Neighbours are cut along a line running straight ahead, and a kerb rises where they come apart.
  curved(sim, f, r, d, half) {
    const k = f.roads.length, v = d - f.d, way = Math.sign(swing(f, r)), far = v > 0 ? (r - sim.onRoad) * APART : 0, line = k === 2 ? 0 : 1.33 + 2.67 * smooth(v / 11);
    const p = along(Math.max(0, v), 1), gap = (p.x - line) / Math.max(.25, Math.cos(p.h)) - half;      // how far a curving road has cleared its neighbour
    const kerb = { h: Math.min(1, Math.max(0, gap / 1.2)), w: Math.min(.4, Math.max(0, gap / 2.2)) }, full = { h: 1, w: .4 };
    const inner = Math.min(half, Math.max(-half, (p.x - line) / Math.max(.25, Math.cos(p.h)))), mid = Math.min(half, line + 1.2);      // the straight road tucks a little under its neighbours, so no sliver shows
    const L = way < 0 ? -half : way > 0 ? -inner : -mid, R = way > 0 ? half : way < 0 ? inner : mid, kl = way < 0 ? full : kerb, kr = way > 0 ? full : kerb;
    return { on: true, c: far, half, L: far + L, R: far + R, kl: kl.h, wl: kl.w, kr: kr.h, wr: kr.w, lines: gap > .4 || (v < 0 && r === 0) };
  }
  settle(by, turn, road) { this.scenery.settle(by, road); this.slide += by; this.heading += turn; }
  draw(sim, dt, camX = 0) {
    if (this.fading > 0) this.fade(dt);
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 6); this.hemi.intensity = this.now.amb + this.flash * .45; }
    this.t += dt; this.scroll += sim.speed * dt;
    const slip = (sim.dist % STEP + STEP) % STEP; this.ribbons.forEach((b, r) => b.shape(d => this.edge(sim, r, d), slip));
    const roads = sim.fork ? sim.fork.roads.length : 1, n = { dash: 0, post: 0, lamp: 0, pier: 0 };
    const along = (gap, count, near, f) => { for (let r = 0; r < roads; r++) for (let i = 0; i < count; i++) { const z = this.loop(i, gap, count, near), e = this.edge(sim, r, -z); if (e.on) f(e, z, r, i); } };
    along(4.5, 26, 12, (e, z) => { if (e.lines) put(this.dash, n.dash++, e.c, .015, z); });
    along(4, 30, 12, (e, z) => { if (e.kl > .95) put(this.posts, n.post++, e.L - .2, .5, z); if (e.kr > .95) put(this.posts, n.post++, e.R + .2, .5, z); });
    along(14, 9, 12, (e, z, r) => { if (r === 0 && n.lamp < 24) put(this.lamps, n.lamp++, e.c - e.half - .5, .2, z, Math.PI); if (r === roads - 1 && n.lamp < 24) put(this.lamps, n.lamp++, e.c + e.half + .5, .2, z); });
    along(14, 9, 12, (e, z) => { if (e.kl) put(this.piers, n.pier++, e.L + .5, -2.1, z); if (e.kr) put(this.piers, n.pier++, e.R - .5, -2.1, z); });
    done(this.dash, n.dash); done(this.posts, n.post); done(this.lamps, n.lamp); done(this.piers, n.pier);
    const L = (m, n, f) => { for (let i = 0; i < n; i++) f(m, i); done(m, n); };
    this.sky.position.x = this.sea.position.x = camX;  this.wet += (this.water - this.wet) * Math.min(1, dt); this.waves.visible = this.wet > .05; this.waves.material.opacity = .35 * this.wet;
    this.scenery.draw(sim, dt, camX);
    // Worn patches in the road, and arrows painted where it's about to split.
    L(this.patches, 12, (m, i) => { const z = this.loop(i, 9.7, 12), e = this.edge(sim, sim.fork?.pick ?? i % roads, -z), k = .7 + i * 7 % 5 * .2; put(m, i, e.on ? e.c + (i * 13 % 5 - 2) : 0, e.on ? .008 : -9, z, i % 3 * .1, k); });
    const f = sim.fork, a = f && f.d > 4 ? roads : 0; for (let i = 0; i < a; i++) put(this.arrows, i, (i - (roads - 1) / 2) * (roads === 2 ? 3.6 : 2.5), .02, -(f.d - 3), -(i - (roads - 1) / 2) * .5, 1.1); done(this.arrows, a);
    L(this.waves, 90, (m, i) => { const x = (((i * 37 - this.slide) % 60) + 60) % 60 - 30 + camX; put(m, i, x + Math.sin(this.t + i) * .4, -2.95, this.loop(i, 1.3, 90), 0, 1 + i % 3 * .7); });
    // Sky things sit on a circle around you, so they swing past when you turn.
    const round = (a, r) => { const h = a - this.heading - this.turned; return [camX + Math.sin(h) * r, -Math.cos(h) * r, -h]; };
    L(this.clouds, 18, (m, i) => { const [x, z, ry] = round(i * .349 + i * i % 5 * .06, 114 + i % 3 * 8); put(m, i, x, 17 + i * 13 % 17, z, ry, .7 + i % 3 * .3); });
    const [sx, sz, sr] = round(.1, 135); this.disc.position.set(sx, 24, sz); this.disc.rotation.y = sr;
  }
}

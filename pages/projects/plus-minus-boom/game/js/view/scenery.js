// Plants the place you're in along both sides of the road. Planting happens out at the horizon, in rows (see PLACES in themes.js),
// and everything scrolls past from there. At a turn-off each road is planted with the place it leads to, so you can see where you're going.
import * as T from 'three';
import { inst, put, done } from './instancing.js';
import { PROPS, CROSSINGS, chevrons, car } from './props.js';
import { PLACES } from './themes.js';
import { bend, swing, CORNER, ARC, APART } from '../rules/road.js';
const GROUND = -3, FAR = 112, NEAR = 16, CAP = 64, CARS = ['#ef2b3d', '#1677ff', '#ffd21f', '#ffffff', '#2f9e6b', '#ff8a1f'].map(c => new T.Color(c));
const pick = a => a[Math.floor(Math.random() * a.length)], between = (a, b) => a + Math.random() * (b - a), wrap = (v, n) => ((v % n) + n) % n;

// One stretch of road being planted: the main road, or one road after a turn-off. `s` is metres since the run began.
class Stretch {
  constructor(place, from, road = null) { Object.assign(this, { place, from, road, to: Infinity, things: [], unders: [] }); this.enter(place, from); }
  enter(place, s) {
    this.place = place; const P = PLACES[place];
    this.rows = [-1, 1].flatMap(side => (side < 0 ? P.left : P.right).map(row => ({ ...row, side, next: s + (row.ground ? 0 : between(0, row.gap)) })));
    this.under = P.under ? s + between(30, P.every) : Infinity; this.every = P.every;
  }
}
export class Scenery {
  constructor(scene, mat, edge) {
    Object.assign(this, { edge, run: 0, t: 0, main: new Stretch('noon', 0), roads: [], fork: null });
    this.meshes = {}; this.used = {}; this.mesh = (kind, make) => this.meshes[kind] ||= inst(scene, mat, make(), CAP);
    this.cars = inst(scene, mat, car(), 60); this.boards = [-1, 1].map(w => inst(scene, mat, chevrons(w), 4));
  }
  get place() { return this.main.place; }
  set place(p) { if (!this.fork) this.main.enter(p, this.run + FAR); }                       // on a turn-off the new place is already planted
  reset(place) { this.run = 0; this.fork = null; this.roads = []; this.main = new Stretch(place, -NEAR); }
  // The road you took has become the middle of the world.
  settle(by, road) { const mine = this.roads[road]; if (mine) { mine.road = null; for (const o of mine.things) o.x = o.off; this.main = mine; } else for (const o of this.main.things) o.x -= by; this.roads = []; this.fork = null; }
  draw(sim, dt, camX) {
    this.t += dt; this.run += sim.speed * dt; this.used = {}; let cars = 0;
    const f = sim.fork, corner = f?.turn ? this.run + f.d + CORNER : 0;
    if (f?.turn && this.fork !== f) { this.fork = f; this.main.to = corner - 9; this.roads = f.roads.map((r, i) => new Stretch(r.place || this.place, corner + ARC + 3, i)); }
    for (const st of [this.main, ...this.roads]) {
      if (st.road != null && f?.pick != null && st.road !== f.pick && f.d < -CORNER - ARC) continue;      // the other road is out of sight now
      this.plant(st, sim, f); this.show(st, sim, f, camX); cars = this.traffic(st, sim, f, camX, cars);
    }
    done(this.cars, cars); this.signs(sim, f);
    for (const k in this.meshes) { const m = this.meshes[k], n = this.used[k] || 0; m.visible = !!n; done(m, n); }
  }
  middle(st, f) { return bend(f, st.road, f.d + 99) + (st.road - (f.pick ?? f.lean)) * APART; }
  plant(st, sim, f) {
    const edge = Math.min(this.run + FAR, st.to);
    while (st.under < edge) { st.unders.push({ s: st.under, kind: PLACES[st.place].under }); st.under += st.every * between(.8, 1.3); }
    for (const row of st.rows) while (row.next < edge) {
      const s = row.next, kind = pick(row.kinds), size = between(...row.size), off = row.off + between(-row.loose, row.loose); row.next += row.gap;
      if (Math.random() > row.fill || st.unders.some(u => Math.abs(u.s - s) < (row.ground ? -1 : 5.5 + row.room)) || Math.abs(st.under - s) < 5.5 + row.room && !row.ground) continue;
      let x = row.side * off;
      if (st.road == null) { const roads = sim.fork ? sim.fork.roads.length : 1, e = this.edge(sim, row.side < 0 ? 0 : roads - 1, s - this.run); x = e.on ? (row.side < 0 ? e.L : e.R) + x : x + row.side * 4; }
      else {
        // On the inside of a corner there's only room close to the road for a while, or things would stand where you just came from.
        const way = swing(f, st.road), past = s - st.from; x += row.side * 4; if (past < 62 && (way ? row.side === way : true) && off + row.room > 13) continue;
      }
      // Houses stand in a clearing: whatever was planted there first goes.
      if (row.clears) st.things = st.things.filter(o => Math.hypot(o.x - x, o.s - s) > row.clears || o.fixed);
      else if (st.things.some(o => o.clears && Math.hypot(o.x - x, o.s - s) < o.clears)) continue;
      st.things.push({ kind, s, x, off: x, size, drift: row.drift || 0, id: s, clears: row.clears, fixed: row.ground, room: row.room, turn: row.turn === 'any' ? Math.random() * 6.283 : row.turn === 'side' ? Math.PI / 2 : row.side < 0 ? 0 : Math.PI * 2 });
    }
  }
  show(st, sim, f, camX) {
    const base = st.road == null ? 0 : this.middle(st, f), water = PLACES[st.place].water; st.things = st.things.filter(o => o.s - this.run > -NEAR && !o.gone); st.unders = st.unders.filter(u => u.s - this.run > -NEAR - 6);
    for (const o of st.things) {
      const d = o.s - this.run; if (o.drift) o.s += o.drift * 1 / 60;
      if (f && !f.turn && st.road == null && this.blocked(sim, o.x, d, o.fixed ? 12 : Math.max(2, o.room))) { o.gone = true; continue; }
      this.add(o.kind, PROPS[o.kind], base + o.x, GROUND + (o.drift && water ? Math.sin(this.t * 1.6 + o.id) * .1 : 0), -d, o.turn, o.size);
    }
    for (const u of st.unders) { const d = u.s - this.run; if (st.road == null || d < FAR) this.add('under-' + u.kind, CROSSINGS[u.kind], st.road == null ? camX : base, GROUND + .22, -d); }
  }
  blocked(sim, x, d, room) { for (let r = 0; r < sim.fork.roads.length; r++) { const e = this.edge(sim, r, d); if (e.on && x > e.L - room && x < e.R + room) return true; } return false; }
  add(kind, make, x, y, z, ry = 0, s = 1) { const m = this.mesh(kind, make), n = this.used[kind] || 0; if (n >= CAP) return; this.used[kind] = n + 1; put(m, n, x, y, z, ry, s); }
  // Cars on whatever passes underneath, and on the street alongside.
  traffic(st, sim, f, camX, n) {
    const P = PLACES[st.place], base = st.road == null ? 0 : this.middle(st, f), drop = (i, x, d, turn) => { if (n < 60) { this.cars.setColorAt(n, CARS[i % CARS.length]); put(this.cars, n++, x, GROUND + .3, -d, turn, .85); } };
    if (P.under === 'road' || P.under === 'neon') st.unders.forEach((u, j) => { for (let i = 0; i < 5; i++) { const way = i % 2 ? 1 : -1; drop(i + j, wrap(i * 31 + Math.floor(u.s) + this.t * (8 + i % 3 * 2) * way, 150) - 75 + (st.road == null ? 0 : base), u.s - this.run + way * -1.9, way > 0 ? 0 : Math.PI); } });
    if (P.traffic) for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const way = i % 2 ? 1 : -1, start = this.run - NEAR, s = start + wrap(i * 23 + side * 7 + this.t * way * (7 + i % 3 * 2) - start, FAR + NEAR), d = s - this.run;
      if (s < st.from || s > Math.min(st.to, this.run + FAR) || (f && !f.turn && d > f.d - 4 && d < f.d + f.len)) continue;
      const e = this.edge(sim, 0, d); drop(i + 2, st.road == null ? (side < 0 ? e.L : e.R) + side * (P.traffic - way * 1.7 * side) : base + side * (4 + P.traffic) - way * -1.7, d, way > 0 ? Math.PI / 2 : -Math.PI / 2);
    }
    return n;
  }
  // Boards with arrows round the outside of a corner.
  signs(sim, f) {
    const n = [0, 0];
    if (f?.turn) f.roads.forEach((r, i) => { const way = Math.sign(swing(f, i)); if (!way) return; const x = bend(f, i, f.d + 99) + (i - (f.pick ?? f.lean)) * APART - way * 6.3; for (const v of [.62, 1]) { const b = way > 0 ? 1 : 0; put(this.boards[b], n[b]++, x, 0, -(f.d + CORNER + ARC * v), -way * .35); } });
    this.boards.forEach((m, i) => done(m, n[i]));
  }
}

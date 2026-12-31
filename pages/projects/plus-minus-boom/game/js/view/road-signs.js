// Gantry signs over each road of a fork, so you can see what you're choosing.
import * as T from 'three';
import { makeSign, write } from './sign.js';
import { PLACES } from './themes.js';
const EDGE = '#061a35';
export class RoadSigns {
  constructor(scene) {
    this.boards = [0, 1, 2].map(() => {
      const o = new T.Group(), s = o.sign = makeSign(new T.PlaneGeometry(8.6, 2.6), 688, 208); s.position.y = 5.2; o.add(s); o.visible = false; scene.add(o);
      for (const x of [-4.2, 4.2]) { const p = new T.Mesh(new T.CylinderGeometry(.16, .16, 6.4, 8), new T.MeshLambertMaterial({ color: '#f3f6f8' })); p.position.set(x, 3.2, 0); o.add(p); }
      return o;
    });
  }
  draw(sim) {
    const f = sim.fork, d = f ? f.d + (f.turn ? 9.5 : 16) : 0;
    this.boards.forEach((o, i) => {
      o.visible = !!f && i < f.roads.length && d > (f.turn ? 6 : 13); if (!o.visible) return;
      const r = f.roads[i], on = i === (f.pick ?? f.lean);
      o.sign.show(r.name + on + r.place, sim.time, c => {
        const to = r.place && PLACES[r.place].name;                // green signs lead somewhere new
        c.fillStyle = to ? '#0b6b3a' : '#0c2f5c'; c.fillRect(0, 0, 688, 208); c.strokeStyle = on ? '#ffd21f' : '#fff'; c.lineWidth = on ? 24 : 12; c.strokeRect(8, 8, 672, 192);
        write(c, r.name, { size: to ? 96 : 118, x: 344, y: to ? 78 : 108, edge: EDGE, max: 610 }); if (to) write(c, 'to ' + to, { size: 54, x: 344, y: 160, edge: EDGE, color: '#ffe45c', max: 560 });
      });
      o.position.set(sim.shift({ fork: f, road: i }, d), 0, -d);
    });
  }
}

// Draws gate rows. Each gate has a small canvas for its number, redrawn only when the number changes.
import * as T from 'three';
import { label, perHit, helps } from '../rules/gates.js';
import { makeSign, write } from './sign.js';
const W = 384, H = 288;
// One colour per ability, wherever it appears. A red frame means the gate would make it worse.
export const ABILITY = { squad: { name: 'SQUAD', face: '#1677ff', edge: '#0b3f94' }, gun: { name: 'GUN', face: '#e8730c', edge: '#7a3500' } };
const BAD = '#ff1f35';

function icon(c, stat, x, y) {
  c.fillStyle = '#fff';
  if (stat === 'squad') for (const dx of [-24, 24, 0]) {
    c.beginPath(); c.arc(x + dx, y - 14, 11, 0, 7); c.fill();
    c.beginPath(); c.roundRect(x + dx - 14, y, 28, 26, [14, 14, 3, 3]); c.fill();
  } else {                                            // a side-on gun
    c.beginPath(); c.roundRect(x - 34, y - 16, 58, 18, 5); c.fill(); c.fillRect(x + 20, y - 12, 18, 9);
    c.beginPath(); c.roundRect(x - 28, y - 4, 16, 28, 5); c.fill(); c.fillRect(x - 4, y, 11, 16);
  }
}
function paint(c, g, ok, rank) {
  const { name, face, edge } = ABILITY[g.stat], fixed = !g.inc;
  c.globalAlpha = .84; c.fillStyle = face; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  const heat = Math.min(1, g.hits / 90);          // a gate you've worked on glows brighter
  if (heat && !fixed) { const q = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .6); q.addColorStop(0, `rgba(255,255,255,${heat * .45})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
  c.strokeStyle = ok ? '#fff' : BAD; c.lineWidth = ok ? 16 : 26; c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
  const put = (t, size, y, color, line, x = W / 2) => write(c, t, { size, x, y, color, line, edge, max: W - 60 });
  icon(c, g.stat, 104, 64); put(name, 42, 64, '#fff', 8, 236);
  const t = label(g);
  put(t, t.length > 5 ? 100 : t.length > 4 ? 114 : 136, 150, '#fff', 20);
  if (fixed) {                                      // a calm plate: what you see is what you get
    c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.roundRect(W / 2 - 74, 214, 148, 46, 23); c.fill(); put('Fixed', 36, 238, '#fff', 6);
  } else {                                          // arrows: shoot me and I go up
    put(perHit(g, rank), 40, 238, '#ffe45c', 9);
    c.fillStyle = '#ffe45c'; for (const x of [40, W - 40]) for (const dy of [0, 20]) { c.beginPath(); c.moveTo(x - 15, 196 + dy); c.lineTo(x, 180 + dy); c.lineTo(x + 15, 196 + dy); c.lineTo(x + 15, 204 + dy); c.lineTo(x, 189 + dy); c.lineTo(x - 15, 204 + dy); c.fill(); }
  }
}
export const gateColor = g => ABILITY[g.stat].face;
// Far gates are drawn oversized so they can be read early; by 18 metres they're true to size.
export const farScale = d => 1 + Math.max(0, Math.min(1, (d - 18) / 40)) * .7;

export class GatesView {
  constructor(scene) {
    this.scene = scene; this.live = new Map(); this.pool = [];
    this.plane = new T.PlaneGeometry(3.7, 2.8); this.post = new T.CylinderGeometry(.13, .13, 3.2, 8);
    this.postMat = new T.MeshLambertMaterial({ color: '#f3f6f8' });
  }
  make() {
    const o = new T.Group(), panel = makeSign(this.plane, W, H); panel.position.y = 1.7; o.add(panel);
    for (const x of [-1.9, 1.9]) { const p = new T.Mesh(this.post, this.postMat); p.position.set(x, 1.6, 0); o.add(p); }
    return Object.assign(o, { panel });
  }
  update(sim) {
    const seen = new Set();
    for (const row of sim.rows) for (const g of row.gates) {
      seen.add(g);
      let o = this.live.get(g);
      if (!o) { o = this.pool.pop() || this.make(); o.panel.key = ''; o.panel.last = -9; this.live.set(g, o); this.scene.add(o); }
      const ok = helps(g, sim.stats);
      o.panel.show(label(g) + ok + sim.rank + (g.hits >> 3), sim.time, c => paint(c, g, ok, sim.rank));
      const s = farScale(row.d), bounce = row.drop ? Math.abs(Math.sin(row.drop * 5)) * row.drop * 9 : 0;
      o.position.set(g.x * s + sim.shift(row), bounce, -row.d); o.scale.set(s * g.w / 4, s * (.45 + .55 * g.w / 4), 1);
      o.visible = !(row.used && (g.taken || row.d < -.8));
      const punch = 1 + g.hit * (g.inc ? .9 : .2) + (g.inc ? Math.min(.12, g.hits / 900) : 0);
      o.panel.scale.set(punch, punch, 1); o.panel.position.y = 1.7 * punch;
      o.panel.material.opacity = row.used ? .35 : 1;
    }
    for (const [g, o] of this.live) if (!seen.has(g)) { this.scene.remove(o); this.live.delete(g); this.pool.push(o); }
  }
}

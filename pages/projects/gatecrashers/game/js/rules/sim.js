// The run itself: steering, bullets, hordes and gate rows. Gate maths is in gates.js, road pieces in pieces.js, bosses in boss.js.
import { helps, result, gain } from './gates.js';
import { makeBoss, stepBoss } from './boss.js';
import { salvo, stepHazards } from './hazards.js';
import { bend, halfWidth, leaning, LOCK, ARC, APART, swing } from './road.js';
import { formation, rankFor } from './army.js';
import { KINDS, explode, stepPieces, wallAt, wallHere } from './pieces.js';
import { ROAD, VIEW, VOLLEYS, MAX_SHOTS, CHARGE, BULLET, STEER } from './constants.js';
import { TYPES, TIER, SMALL, rollTier, wearing } from './foes.js';
import { gunStats, gunLevel } from './guns.js';
const MOST_LOST = .5;
const INTRO = 2.6;      // seconds to read the level's name before the first gate comes into view
const FORK_VIEW = 112;  // forks show up well before anything on them, to leave time to choose
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const gateAt = (row, x) => row.gates.find(g => Math.abs(x - g.x) <= g.w / 2);

export class Sim {
  constructor(level, rand = Math.random) {
    Object.assign(this, {
      level, rand, n: level.start, rank: rankFor(level.start), gun: level.gun || 1, gunAt: gunLevel(level.gun || 1), met: new Set(['grunt']), worst: 0, x: 0, aim: 0, dist: Math.min(0, (level.events.find(e => e.gates)?.at ?? 99) - VIEW - level.speed * INTRO), time: 0, speed: level.speed,
      fallen: null, enemies: [], rows: [], pieces: [], fuses: [], bullets: [], hazards: [], boss: null, fx: [], next: 0, cue: 0, cool: 0,
      over: null, boom: 0, booms: 0, perks: {}, offer: null, blame: null, kills: 0, peak: level.start, id: 0, fork: null, half: ROAD, bossHits: 0, route: [],
      road: level.events.filter(e => !e.rockets), cues: level.events.filter(e => e.rockets),
    });
    for (const e of level.events) if (e.fork) e.fork.live = null;      // levels are reused between runs, so forget the last one
  }
  // Endless mode: swap in the next stretch of road, starting `base` metres along. The old one is dropped entirely.
  extend(level, base) {
    const events = level.events.map(e => ({ ...e, at: e.at + base }));
    Object.assign(this, { level: { ...level, from: this.dist, length: level.length + base, wideUntil: this.dist + 6 }, road: events.filter(e => !e.rockets), cues: events.filter(e => e.rockets), next: 0, cue: 0, speed: level.speed, boss: null });
    if (this.route.length > 30) this.route.splice(0, this.route.length - 30);
  }
  get stats() { return { squad: this.n, gun: this.gun }; }
  get rate() { return gunStats(this.gun).fire * (1 + .12 * this.has('hands')); }
  get range() { return gunStats(this.gun).range + 4 * this.has('scopes'); }
  get slim() { return .82 ** this.has('slim'); }
  get r() { return formation(this.n, this.rank).r * this.slim; }
  has(perk) { return this.perks[perk] || 0; }
  take1(perk) { this.perks[perk] = this.has(perk) + 1; this.offer = null; }
  // ---- Boom: charged by fighting and by near misses, spent all at once
  charge(v) { const was = this.boom; this.boom = Math.min(1, was + v * (1 + .5 * this.has('fuse'))); if (was < 1 && this.boom >= 1) this.emit('ready'); }
  near(x) { this.charge(.08); this.emit('close', { x }); }
  blast() {
    if (this.boom < 1 || this.over) return false;
    this.boom = 0; this.booms++; this.emit('nova'); const B = this.boss;
    for (const e of [...this.enemies]) if (e.hp > 0 && e.d < 42 && this.here(e)) this.damage(e, TYPES[e.type].heavy ? e.max * .75 : e.hp, { x: this.x, d: 0 }, true);
    for (const p of this.pieces) if (p.kind === 'saw' && p.d < 42 && this.here(p)) { p.gone = true; this.emit('scrap', { x: p.x, d: p.d }); }
    this.hazards = []; this.boom = 0;
    if (B?.here && !B.dead) { B.stun = Math.max(B.stun, 1.2); B.raise = 0; B.wait = Math.max(B.wait, 1.6); B.hp -= B.max * (B.calm ? .16 : .1); B.hit = .2; if (B.hp <= 0) { B.hp = 0; this.win(B); } }
    return true;
  }
  get reach() { return Math.max(.1, this.half - this.r * .95); }
  // The road you're on, or lined up with. Things on other roads can't touch you or be shot.
  get onRoad() { const f = this.fork; return f ? f.pick ?? f.lean : 0; }
  here(o) { return !o.fork || o.fork !== this.fork || o.road === this.onRoad; }
  // How far sideways to draw something: anything with a fork and road, or (bend) a spot on your own road.
  // For drawing only: past a corner, roads other than yours are kept well apart so they can't be mixed up (see view/corner.js).
  shift(o, d = o.d) { const f = this.fork; return o.fork ? bend(o.fork, o.road, d) + (o.fork === f && f.turn && d > f.d ? (o.road - this.onRoad) * APART : 0) : f?.turn && f.pick != null ? bend(f, f.pick, d) : 0; }
  bend(d = 0) { return this.fork ? bend(this.fork, this.onRoad, d) : 0; }
  steer(x) {
    let lo = -this.reach, hi = this.reach;
    const f = this.fork;                            // until the roads part for good, the whole width is yours
    if (f && f.pick == null) { const at = q => bend(f, q, 0) - bend(f, f.lean, 0); lo += at(0); hi += at(f.roads.length - 1); }
    const w = wallHere(this);
    if (w) { w.side ||= this.x >= 0 ? 1 : -1; const edge = Math.min(this.reach, .2 + this.r * .95); if (w.side > 0) lo = edge; else hi = -edge; }
    this.aim = clamp(x, lo, hi);
  }
  emit(type, o = {}) { this.fx.push({ type, ...o }); }

  step(dt) {
    if (this.over) return;
    this.time += dt;
    this.half = halfWidth(this.level, this.dist);
    this.steer(this.aim);
    const quick = STEER * (this.fork?.pick == null && this.fork?.d < 0 ? 1.7 : 1) * dt;      // extra nimble for a last-second change of road
    this.x += clamp(this.aim - this.x, -quick, quick);
    this.dist += this.speed * dt;
    this.spawn();
    this.stepFork(dt);
    this.shoot(dt);
    this.moveBullets(dt);
    this.moveRows(dt);
    stepPieces(this, dt);
    this.moveEnemies(dt);
    if (this.boss) stepBoss(this, dt);
    if (this.fallen && (this.fallen.d -= this.speed * dt) < -8) this.fallen = null;
    stepHazards(this, dt);
    this.peak = Math.max(this.peak, this.n);
    const rank = rankFor(this.n, this.rank); if (rank !== this.rank) { const up = rank > this.rank; this.rank = rank; this.emit('rank', { rank, up }); }
    const lv = gunLevel(this.gun); if (lv !== this.gunAt) { this.emit('gun', { level: lv, up: lv > this.gunAt, faster: gunStats(lv).fire !== gunStats(this.gunAt).fire }); this.gunAt = lv; }
    if (!this.over && this.n <= 0 && this.has('wind')) { this.perks.wind = 0; this.n = Math.max(6, Math.round(this.peak * .25)); this.hazards = []; this.enemies = this.enemies.filter(e => e.d > 24); this.boom = 1; this.emit('revive'); }
    if (!this.over && this.n <= 0) { this.n = 0; this.over = 'lose'; this.emit('lose'); }
  }

  // ---- putting things on the road
  spawn() {
    const ahead = !this.fork && this.road.find((e, i) => e.fork && !e.fork.live && i >= this.next);
    if (ahead && ahead.at - this.dist < FORK_VIEW) this.fork = ahead.fork.live = { d: ahead.at - this.dist, len: ahead.fork.len, turn: ahead.fork.turn, roads: ahead.fork.roads, pick: null, lean: 0, from: null };
    while (this.next < this.road.length && this.road[this.next].at - this.dist < VIEW) {
      const e = this.road[this.next++], d = e.at - this.dist, on = e.on ? { fork: e.on.live, road: e.road } : {};
      if (on.fork && on.fork.pick != null && on.fork.pick !== e.road) continue;                 // a road you didn't take
      if (e.gates) this.addRow(e.gates, d, 0, { ...e, ...on });
      if (e.horde) this.addHorde(e.horde, d, on);
      if (e.split) this.addSplit(e.split, d, on);
      if (e.pieces) for (const p of e.pieces) this.addPiece({ ...p, ...on }, d);
    }
    while (this.cue < this.cues.length && this.cues[this.cue].at <= this.dist) {
      const c = this.cues[this.cue]; if (c.on?.live && c.on.live.pick == null) break;      // wait until you've chosen a road
      this.cue++; if (!c.on || (c.on.live && c.on.live.pick === c.road)) this.launch(salvo(c.rockets, this.x), 'rocket');
    }
    if (!this.boss && this.next >= this.road.length && this.level.length - this.dist < VIEW) this.boss = makeBoss(this.level.boss, this.level.length - this.dist);
  }
  stepFork(dt) {
    const f = this.fork; if (!f) return;
    f.d -= this.speed * dt;
    if (f.pick == null) {
      // x is measured from the middle of the road you're lined up with, so crossing to another one shifts it.
      const was = bend(f, f.lean, 0), lean = leaning(f, this.x + was);
      if (lean !== f.lean) { const by = was - bend(f, lean, 0); f.lean = lean; this.x += by; this.aim += by; this.emit('lean'); }
      if (f.d <= -LOCK) { f.pick = f.lean; f.from = { n: this.n, gun: this.gun }; this.emit('fork', { road: f.roads[f.pick] }); }
    }
    if (f.d + f.len < -9) {
      const power = this.n / f.from.n * 1.3 ** (this.gun - f.from.gun);
      this.route.push({ road: f.roads[f.pick].name, from: f.from.n, to: this.n, power, others: f.roads.filter((_, i) => i !== f.pick).map(r => r.name) });
      // After a turn-off your road becomes the middle of the world again. Everything drawn moves over by the same amount, so nothing shows.
      if (f.turn) { const by = bend(f, f.pick, 0); for (const b of this.bullets) b.wx -= by; this.emit('settle', { by, turn: swing(f, f.pick), road: f.pick }); }
      this.fork = null;
    }
  }
  // Two gates fill half the road each, three fill thirds. `slide` moves the row from side to side.
  addRow(list, d, pace = 0, { slide = 0, lane = null, fork, road, arena, toll } = {}) {
    const k = list.length, w = arena ? 4 : slide ? (k === 1 ? 3 : 2.8) : ROAD * 2 / k, gap = arena ? 7.6 : slide && k > 1 ? 3.2 : w;
    // n² gates pay off wildly for a squad well past what was planned, so those are resized as they come into view.
    list = list.map(g => g?.op === 'square' && this.n / g.v > 2.4 ? { ...g, v: Number((this.n / 1.9).toPrecision(2)) } : g);
    const gates = list.map((g, i) => g && { ...g, cx: (i - (k - 1) / 2) * gap, x: (i - (k - 1) / 2) * gap, w, hits: 0, hit: 0 }).filter(Boolean);
    this.rows.push({ id: ++this.id, gates, d, pace, slide, lane, fork, road, toll, hits: 0, phase: this.rand() * 6, drop: pace ? 1 : 0 });
  }
  addSplit({ len, gap = 20, left, right }, d, on) {
    const lane = { left, right, last: Math.max(left.length, right.length) - 1 };
    this.addPiece({ kind: 'wall', x: 0, len, ...on }, d);
    for (let i = 0; i <= lane.last; i++) this.addRow([left[i], right[i]], d + 8 + i * gap, 0, { lane: { of: lane, i }, ...on });
  }
  addPiece(p, d) { const q = { ...p, id: ++this.id, d: d + (p.d || 0) }; if (q.kind === 'saw') q.cx = q.x; this.pieces.push(q); return q; }
  get edge() { return this.boss?.here ? this.half : ROAD; }
  addHorde({ n, type, hp, power, side = 0, width, tier = 0 }, d, on = {}) {
    const cx = side * 2, gap = Math.max(1.45, TYPES[type].r * 2.5), cols = Math.max(1, Math.floor(width / gap) + 1);
    let top = 0; const pack = {};
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols, r = TYPES[type].r;
      const t = rollTier(tier, this.rand), k = TIER ** t; top = Math.max(top, t);
      const x = cx + (col - (inRow - 1) / 2) * gap + (this.rand() - .5) * .3;
      this.enemies.push({ type, pack, tier: t, hp: hp * k, power: Math.max(1, Math.round(power * Math.sqrt(k))), max: hp * k, ...on, x: clamp(x, r - this.edge, this.edge - r), d: d + row * gap + this.rand() * .3, off: (this.rand() - .5) * 2, ph: this.rand() * 6, hit: 0, id: ++this.id });
    }
    if (top > this.worst || !this.met.has(type)) this.emit('newfoe', { kind: this.met.has(type) ? null : type, tier: top > this.worst ? top : 0 });
    this.worst = Math.max(this.worst, top); this.met.add(type);
  }
  launch(list, by) {
    for (const h of list) this.hazards.push({ ...h, warn: h.t, by, id: ++this.id });
    this.emit('warn', { by }); return Math.max(...list.map(h => h.t + (h.stay || 0) * .6));
  }

  // ---- shooting
  shoot(dt) {
    this.cool = Math.max(this.cool - dt, -dt);
    if (this.cool > 0) return;
    this.cool += 1 / (VOLLEYS * this.rate);
    const k = Math.min(this.n, MAX_SHOTS), r = this.r, slope = this.slope;
    const dmg = this.n / k * (1 + .2 * this.has('sharp'));
    for (let i = 0; i < k; i++) {
      const x = this.x + (k === 1 ? 0 : (i / (k - 1) * 2 - 1) * r * .9) + (this.rand() - .5) * .15;
      const d = r * .6 + this.rand() * .8; this.bullets.push({ x, d, wx: x + this.bend(d), slope, dmg });
    }
    this.emit('shot');
  }
  // Bullets fly dead straight. Where the road bends, the squad turns to face the nearest thing on it.
  get slope() {
    if (!this.fork) return 0;
    let near = this.range; const see = o => { if (o.d > 7 && o.d < near && this.here(o)) near = o.d; };
    this.rows.forEach(see); this.enemies.forEach(see); for (const p of this.pieces) if (KINDS[p.kind].half) see(p);
    return (this.bend(near) - this.bend(0)) / near;
  }
  damage(e, amount, from, quiet) {
    const had = e.tier && wearing(e); e.hp -= amount; e.hit = .1;
    if (e.hp > .001) { if (had && wearing(e) < had) this.emit('crack', { x: e.x, d: e.d, tier: had, kind: e.type }); return; }
    e.hp = 0; this.kills++; this.charge(TYPES[e.type].heavy ? .035 : e.type === 'bit' ? .004 : .011); this.emit('kill', { x: e.x, d: e.d, kind: e.type, big: e.type === 'brute', power: e.power, from });
    if (quiet) return;
    if (e.type === 'bomber') explode(this, e.x, e.d, 'bomber');
    if (e.type === 'blob' && this.enemies.length < 220) for (const s of [-1, 1]) this.enemies.push({ ...e, type: 'bit', tier: 0, hp: e.max * .22, max: e.max * .22, power: Math.max(1, Math.round(e.power * .4)), x: clamp(e.x + s * .6, .4 - this.edge, this.edge - .4), d: e.d + .5, off: s, hit: 0, born: .2, id: ++this.id });
  }
  moveBullets(dt) {
    if (!this.bullets.length) return;
    const mv = BULLET * dt, pad = mv / 2, B = this.boss, f = this.fork, bendAt = f && swing(f, this.onRoad) ? f.d : -99;
    const reach = bendAt > 0 ? Math.min(this.range, bendAt + 8) : bendAt > -ARC ? Math.min(this.range, 10) : this.range, far = reach + 2;      // bullets don't go round corners
    const rows = this.rows.filter(w => !w.drop && w.d < far && this.here(w)), things = this.pieces.filter(q => KINDS[q.kind].half && !q.gone && q.d < far && this.here(q));
    // Enemies go into metre-wide columns, so each bullet only looks at the few in its way.
    const columns = new Map();
    for (const e of this.enemies) {
      if (e.d > far || !this.here(e)) continue;
      const w = TYPES[e.type].r + .12; for (let c = Math.floor(e.x - w); c <= Math.floor(e.x + w); c++) { const list = columns.get(c); if (list) list.push(e); else columns.set(c, [e]); }
    }
    let kept = 0;
    for (const b of this.bullets) {
      b.d += mv; if (b.d > reach) continue;
      const mid = b.d - pad; b.wx += b.slope * mv; b.x = this.fork ? b.wx - this.bend(mid) : b.wx;
      let gate, row; for (const w of rows) if (Math.abs(w.d - mid) <= pad + .3 && (gate = gateAt(w, b.x))) { row = w; break; }
      if (row) { this.hitGate(gate, b, row); continue; }
      const p = things.find(q => !q.gone && Math.abs(q.d - mid) <= pad + .5 && Math.abs(q.x - b.x) <= KINDS[q.kind].half);
      if (p) { KINDS[p.kind].shot(this, p); continue; }
      for (const e of columns.get(Math.floor(b.x)) || []) {
        const r = TYPES[e.type].r;
        if (e.hp <= 0 || Math.abs(e.x - b.x) > r + .12 || Math.abs(e.d - mid) > r + pad) continue;
        const dealt = Math.min(b.dmg, e.hp);          // leftover damage carries on through
        this.damage(e, dealt); b.dmg -= dealt;
        if (b.dmg <= .001) break;
      }
      if (b.dmg <= .001) continue;
      if (B?.here && !this.over && Math.abs(B.x - b.x) < 1.7 * (B.size || 1) && mid + pad > B.d - 1) {
        B.hp -= b.dmg * (1 + .35 * this.has('giant')); B.hit = .08;
        this.emit('spark', { x: b.x, d: B.d - 1.1 });
        if (B.hp <= 0) { B.hp = 0; this.win(B); break; }
        continue;
      }
      this.bullets[kept++] = b;
    }
    this.bullets.length = this.over || this.boss !== B ? 0 : kept;
  }
  win(B) {                                          // everyone else goes down with the boss
    this.hazards = []; B.dead = true;
    for (const e of this.enemies) if (e.hp > 0) this.damage(e, e.hp, { x: B.x, d: B.d }, true);
    this.enemies = [];
    if (this.level.endless) { this.fallen = B; this.rows = []; this.level.endless.beat(this, B); return; }
    this.over = 'win'; this.emit('win', { x: B.x, d: B.d });
  }
  hitGate(g, b, row) {
    g.hit = .1; g.hits += this.rank; row.hits += this.rank;            // locked gates count bullets too, so hindsight can be fair
    if (!g.inc) return this.emit('ping', { x: b.x, d: row.d });
    const was = helps(g, this.stats);
    g.v += g.inc * this.rank * (1 + .2 * this.has('crash'));
    this.emit('tick', { v: g.hits, flip: !was && helps(g, this.stats), x: g.x, d: row.d });
  }

  // ---- things arriving
  moveRows(dt) {
    for (const w of this.rows) {
      w.d -= (this.speed + w.pace) * dt;
      if (w.drop) w.drop = Math.max(0, w.drop - dt * 2.5);
      for (const g of w.gates) { g.hit = Math.max(0, g.hit - dt); if (w.slide && !w.used) g.x = g.cx + Math.sin(this.time * 1.5 + w.phase) * w.slide; }
      if (w.d > 0 || w.used) continue;
      w.used = true;
      if (!this.here(w)) continue;
      const g = gateAt(w, this.x);
      if (g) this.take(g, w); else if (!w.lane) this.emit('miss');
    }
    this.rows = this.rows.filter(w => w.d > -7);
  }
  take(g, row) {
    const had = this.stats, good = helps(g, had), shot = o => o === g || !o.inc ? 0 : row.hits - o.hits;
    // How it compares with the best gate in the row, had that one got the same bullets. Beside a wall there was no choice to judge.
    let pick = null;
    if (row.gates.length > 1 && !row.lane) {
      pick = gain(g, had) / Math.max(...row.gates.map(o => gain(o, had, shot(o))));
      this.route.push({ gates: row.gates.map(o => ({ g: o, to: result(o, had, shot(o)), mine: o === g })) });
    }
    let to = result(g, had);
    if (g.stat === 'squad') { if (to < this.n) to = Math.round(this.n - (this.n - to) * .6 ** this.has('insure')); else if (good) to = Math.round(to * (1 + .04 * this.has('interest'))); if (to < this.n) this.blame = 'a bad gate'; }
    if (g.stat === 'squad') this.n = to; else this.gun = to;
    g.taken = true;
    this.emit('take', { g, good, pick, toll: row.toll, diff: to - had[g.stat] });
  }
  moveEnemies(dt) {
    const r = this.r, wall = wallHere(this);
    for (const e of this.enemies) {
      if (!this.here(e)) { e.d -= this.speed * dt; continue; }
      const T = TYPES[e.type], awake = e.d < 34;
      e.hit = Math.max(0, e.hit - dt); if (e.born) e.born = Math.max(0, e.born - dt);
      e.d -= (this.speed + (awake ? T.pace + (this.boss?.here ? 2.5 : 0) : 0)) * dt;
      const w = wallAt(this, e.d), was = e.x;
      if (T.weave && awake && e.d >= CHARGE) e.x = clamp(e.x + Math.cos(this.time * 2.4 + e.ph) * T.weave * 2.4 * dt, T.r - this.edge, this.edge - T.r);
      if (e.d < CHARGE && e.d > -1) e.x += clamp(this.x + e.off * r - e.x, -T.home * dt, T.home * dt);
      if (w && e.x * was < 0) e.x = was;                // can't run through the wall
      if (e.hp > 0 && Math.hypot(e.x - this.x, e.d) < r + T.r && !(wall && e.x * wall.side < 0)) {
        const lost = this.bitten(e);
        this.n -= lost; e.hp = 0;
        this.emit('clash', { x: e.x, d: e.d, lost, kind: e.type, big: e.type === 'brute' }); if (e.type === 'bomber') this.emit('boom', { x: e.x, d: e.d, by: 'bomber' });
      }
    }
    this.enemies = this.enemies.filter(e => e.hp > 0 && e.d > -7);
  }
  // What an enemy costs you on contact. One horde can take at most half the squad it meets, unless it badly outmatches you:
  // it always takes more than one mistake to go from strong to gone.
  bitten(e) {
    const p = e.pack || {};
    if (p.met == null) { const total = this.enemies.reduce((a, o) => a + (o.pack === p && o.hp > 0 ? o.power : 0), 0); Object.assign(p, { met: this.n, left: this.n * 3 < total || this.n < SMALL ? Infinity : this.n * MOST_LOST }); }
    const lost = Math.min(this.n, e.power, Math.max(0, Math.floor(p.left))); p.left -= lost; if (lost) this.blame = e.type; return this.soften(lost);
  }
  soften(k) { return this.has('vests') && k ? Math.max(1, Math.round(k * .82 ** this.has('vests'))) : k; }
  hurt(k, by) { k = Math.min(this.n, this.soften(k)); this.n -= k; if (by) this.blame = by; this.emit('hurt', { lost: k }); }
}

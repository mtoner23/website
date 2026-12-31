// Camera and renderer. Hands the sim to each part of the view; never changes it.
import * as T from 'three';
import { setCorner } from './corner.js';
import { World } from './world.js';
import { Actors } from './actors.js';
import { Effects } from './effects.js';
import { Strikes } from './strikes.js';
import { GatesView } from './gates-view.js';
import { PiecesView } from './pieces-view.js';
import { Ragdolls } from './ragdolls.js';
import { ROAD } from '../rules/constants.js';
import { ARENA } from '../rules/road.js';
const V = new T.Vector3();

export class Scene {
  constructor(canvas) {
    this.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(55, 1, .1, 170);
    const mat = new T.MeshLambertMaterial({ vertexColors: true });
    this.world = new World(this.scene, mat); this.actors = new Actors(this.scene, mat);
    this.effects = new Effects(this.scene); this.strikes = new Strikes(this.scene); this.gates = new GatesView(this.scene);
    this.pieces = new PiecesView(this.scene, mat); this.ragdolls = new Ragdolls(this.scene, mat);
    this.shake = 0; this.kick = 0; this.pull = 0; this.look = 0; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  }
  setTheme(name) { this.world.setTheme(name); this.actors.setTheme(name); this.effects.clear(); this.strikes.clear(); this.ragdolls.clear(); this.pull = this.look = this.kick = this.here = this.ahead = 0; }
  fadeTo(name) { this.world.setTheme(name, 1.8); }
  // After a turn-off the road you took becomes the middle of the world; shift everything that isn't redrawn from scratch.
  settle(by, turn, road) { this.world.settle(by, turn, road); this.effects.settle(by); this.ragdolls.settle(by); this.here -= by; this.ahead -= by; }
  burst(...a) { this.effects.burst(...a); }
  resize(w, h) {
    this.gl.setPixelRatio(Math.min(devicePixelRatio, 2)); this.gl.setSize(w, h, false);
    this.w = w; this.h = h; this.cam.aspect = w / h;
    this.cam.fov = Math.min(80, 2 * Math.atan(Math.tan(.5) * Math.max(1, .56 / this.cam.aspect)) * 180 / Math.PI); this.cam.updateProjectionMatrix();
  }
  draw(sim, dt) {
    const corner = setCorner(sim, dt); this.world.turned = corner.turned; this.world.haze(sim.level.twist?.id === 'fog' && !sim.boss?.here, dt); this.actors.bank = this.bank = (this.bank || 0) + (corner.rate - (this.bank || 0)) * (1 - Math.exp(-dt * 6)); this.world.draw(sim, dt, this.here || 0); this.actors.draw(sim, dt); this.effects.draw(sim, dt); this.strikes.draw(sim, dt); this.gates.update(sim); this.pieces.draw(sim, dt); this.ragdolls.draw(sim.speed, dt);
    this.shake = Math.max(0, this.shake - dt * 2.2);
    const k = this.calm ? 0 : this.shake * this.shake * .5, j = () => (Math.random() - .5) * k;
    // The camera backs off for big armies, tips up to watch a boss land or roar, and lunges a little at each gate.
    const ease = (from, to, rate) => from + (to - from) * (1 - Math.exp(-dt * rate)), B = sim.boss;
    this.pull = ease(this.pull, (sim.rank - 1) * .3, 1.5);
    this.look = ease(this.look, B && !this.calm && ((!B.here && B.d < 34) || (B.here && B.t < .7) || B.stun > .4 || sim.over === 'win') ? 1 : 0, 5);
    this.kick = ease(this.kick, 0, 6);
    // It also follows the bends of a fork, and rises and pulls back in the wide boss arena.
    const wide = this.wide = ease(this.wide || 0, (sim.half - ROAD) / (ARENA - ROAD), 2.5);
    // Glide between roads while the choice is still open.
    const here = this.here = ease(this.here || 0, sim.bend(0), 9), ahead = this.ahead = ease(this.ahead || 0, (sim.bend(0) + sim.bend(12)) / 2, 9);
    this.cam.position.set(here + sim.x * (.3 + wide * .3) + j(), 8.6 + this.pull * .9 - this.look * 1.2 + wide * 3.2 + j(), 9.2 + this.pull * 1.3 - this.look * 2 + wide * 4 - (this.calm ? 0 : this.kick));
    this.cam.lookAt(ahead + this.bank * 6 + sim.x * (.22 + wide * .28), .4 + this.look * 1.6 + j(), -8.5);
    if (!this.calm) this.cam.rotateZ(-this.bank * .5);          // looks and leans into a corner
    this.gl.render(this.scene, this.cam);
  }
  project(x, y, z) { V.set(x, y, z).project(this.cam); return [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h]; }
}

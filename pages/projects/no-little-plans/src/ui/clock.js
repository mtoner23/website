// Time. Pressing a piece plays the film from here to the end of that turn. Afterwards the city idles.

let T = 0;
let order = [];
let goal = null;
let hk = '';
let capk = '';
let idleB = 0;
let from = 0;
let i0 = 0;
let LV = {};
const END = () => turnEnds[turnEnds.length - 1];
const jump = t => {
  T = t;
  idle = 0;
  idleB = 0;
  goal = null;
  hk = '';
};
const play = to => {
  goal = to;
  from = T;
  i0 = idle;
  hk = '';
};
const settle = () => {
  if (goal !== null) {
    T = goal;
    goal = null;
    idle = Math.ceil(idle - 1e-6);
  }
};
let prev = 0;
function tick(n) {
  const dt = Math.min(0.25, (n - prev) / 1000); // a slow frame skips ahead instead of slowing the film down
  prev = n;
  if (!calm) {
    clock += dt;
    flow += T > freezeT && T < thawT ? 0 : T > reverseT ? -dt : dt;
  }
  if (goal !== null) {
    T = calm ? goal : Math.min(goal, T + dt);
    if (T > loopT) idle = mix(i0, Math.ceil(i0 - 1e-6), EASE.io(clamp((T - from) / 1.6)));
    if (T >= goal) {
      goal = null;
      hk = '';
      if (order.length === 8 && T >= END() - 1e-6) finish();
    }
  } else if (!calm && order.length && T >= END() - 1e-6) {
    if (T > loopT) idle += (dt * TRAIN_SPEED) / LAP;
    if (T > boatsT) idleB += dt;
  }
  draw(T);
  requestAnimationFrame(tick);
}

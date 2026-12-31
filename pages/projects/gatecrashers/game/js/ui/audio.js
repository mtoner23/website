// Small synth. Nothing plays until the first tap, as browsers require.
let ac, out, lastShot = 0;
export const sound = { muted: false };
export function wake() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch { /* play silently */ }
}
function tone(f, to, len, vol, type = 'square', wait = 0) {
  if (!ac || sound.muted) return;
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
const run = (notes, gap, len, vol, type) => notes.forEach((f, i) => tone(f, f, len, vol, type, i * gap));
export const play = {
  shot() { const n = performance.now(); if (n - lastShot > 85) { lastShot = n; tone(620, 170, .06, .035); } },
  tick: v => tone(420 + Math.max(-20, Math.min(60, v)) * 11, 700, .05, .05, 'triangle'),
  flip: () => run([660, 990], .06, .12, .09, 'triangle'),
  ping: () => tone(1900, 1500, .04, .02, 'triangle'),
  good: () => run([523, 659, 784, 1047], .055, .16, .1, 'triangle'),
  bad: () => tone(240, 70, .35, .12, 'sawtooth'),
  kill: () => tone(260, 80, .07, .04, 'triangle'),
  clash: () => tone(150, 50, .1, .09),
  warn: by => by === 'rocket' ? tone(1500, 380, .8, .05, 'sine') : run([880, 880], .16, .1, .06),
  level: () => run([523, 784, 1047, 1568], .07, .22, .12, 'square'),
  lock: () => run([1400, 1400], .07, .05, .07, 'square'),
  lean: () => tone(520, 640, .05, .05, 'triangle'),
  clank: () => { tone(1250, 700, .07, .05, 'square'); tone(2100, 1500, .05, .025, 'triangle'); },
  join: () => tone(700 + Math.random() * 260, 1100, .07, .06, 'triangle'),
  knock: () => tone(190, 120, .05, .07, 'square'),
  free: () => run([392, 523, 659, 880], .05, .16, .1, 'triangle'),
  boom: () => { tone(160, 30, .4, .3, 'sine'); tone(90, 25, .35, .16, 'sawtooth'); },
  cut: () => tone(1300, 300, .25, .08, 'sawtooth'),
  chop: () => { tone(900, 90, .14, .12, 'sawtooth'); tone(130, 35, .3, .25, 'sine'); },
  zap: () => { tone(2600, 120, .22, .1, 'sawtooth'); tone(1700, 60, .3, .1, 'square'); tone(70, 30, .5, .2, 'sine', .04); },
  pop: () => tone(500, 1500, .08, .12, 'sine'),
  splat: () => { tone(300, 60, .2, .16, 'triangle'); tone(120, 40, .25, .16, 'sine'); },
  whoosh: () => { tone(260, 900, .35, .09, 'sawtooth'); tone(180, 500, .5, .08, 'triangle'); },
  roar: () => { tone(130, 55, .9, .22, 'sawtooth'); tone(97, 40, .9, .2, 'square'); },
  slam: () => { tone(110, 28, .45, .35, 'sine'); tone(70, 30, .3, .14, 'sawtooth'); },
  boss: () => run([196, 185, 147], .2, .3, .12, 'sawtooth'),
  ready: () => run([784, 1175, 1568], .06, .14, .1, 'triangle'),
  near: () => tone(900, 1700, .09, .05, 'triangle'),
  nova: () => { tone(220, 24, .9, .45, 'sine'); tone(120, 30, .7, .2, 'sawtooth'); tone(1800, 90, .35, .08, 'square'); },
  win: () => run([523, 659, 784, 1047, 784, 1047, 1319], .1, .25, .11, 'triangle'),
  lose: () => run([392, 330, 262, 196], .15, .28, .1, 'triangle'),
};

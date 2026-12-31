// Words for writing levels. `at` is metres along the road; inside a fork it's metres from where the roads part (leave 22 clear at each end).
// Gate and pick-up sizes are shares of the squad you should have by then (see specs.js), so the same words work at any point in any level.
export const gates = (at, ...list) => ({ at, gates: list });
// Every gate here costs you. One of them can be shot back up; the rest are what they are.
export const toll = (at, ...list) => ({ at, gates: list, toll: true });
export const sliding = (at, slide, ...list) => ({ at, slide, gates: list });
export const split = (at, left, right, gap = 20) => ({ at, split: { left, right, gap, len: 12 + gap * (Math.max(left.length, right.length) - 1) } });
export const fork = (at, len, ...roads) => ({ at, fork: { len, roads } });
// Roads that part for good, each leading somewhere else.
export const turnoff = (at, len, ...roads) => ({ at, fork: { len, roads, turn: true } });
export const road = (name, hint, ...events) => ({ name, hint, events });
// tough: share of a good squad's fire needed to clear it. bite: share of that squad lost if none are shot.
export const horde = (at, n, tough, bite, o = {}) => ({ at, tough, bite, horde: { n, type: 'grunt', side: 0, width: 5, ...o } });
export const L = { side: -1, width: 3 }, R = { side: 1, width: 3 }, wide = { width: 6.6 }, run = { type: 'runner' }, brute = { type: 'brute' }, shield = { type: 'shield' }, bat = { type: 'bat' }, bomber = { type: 'bomber' }, blob = { type: 'blob' };
// How generous pick-ups are, across the whole game.
const STRAGGLERS = .4, CRATES = .65;
const PATHS = { snake: i => Math.sin(i * .42) * 2.5, left: () => -2.4, right: () => 2.4, middle: () => 0, cross: (i, n) => -2.6 + 5.2 * i / (n - 1), back: (i, n) => 2.6 - 5.2 * i / (n - 1) };
export const recruits = (at, n, share, path) => ({ at, pieces: Array.from({ length: n }, (_, i) => ({ kind: 'recruit', share: share * STRAGGLERS / n, x: PATHS[path](i, n), d: i * 1.7 })) });
export const crates = (at, ...list) => ({ at, pieces: list.map(([x, hits, share]) => ({ kind: 'crate', x, hits, share: share * CRATES })) });
export const barrels = (at, ...list) => ({ at, pieces: list.map(([x, d = 0]) => ({ kind: 'barrel', x, d, hits: 8 })) });
export const saws = (at, ...list) => ({ at, pieces: list.map(([x, d, amp = 0, speed = 2, phase = 0]) => ({ kind: 'saw', x, d, amp, speed, phase })) });
// Trickier blades. hunters: follow you, then commit. bouncers: roll at you off the kerbs. shutters: rows that pop up on a beat, with a moving gap.
const blade = (d, o) => ({ kind: 'saw', x: 0, amp: 0, speed: 1, phase: 0, d, ...o });
export const hunters = (at, ...ds) => ({ at, pieces: ds.map(d => blade(d, { mode: 'hunt' })) });
export const bouncers = (at, ...list) => ({ at, pieces: list.map(([d, x, vx]) => blade(d, { mode: 'bounce', x, vx, pace: 5 })) });
export const shutters = (at, ...list) => ({ at, pieces: list.flatMap(([d, phase]) => [0, 1, 2, 3].map(slot => blade(d, { mode: 'pop', x: -3 + slot * 2, slot, phase }))) });
export const rockets = (at, ...list) => ({ at, rockets: list });       // [x, seconds after the first]; 'hunt' follows you, then locks

// Rocket patterns. `gap` is the time between rockets: .55 is gentle, .4 is a scramble.
const other = x => x > 0 ? -2.1 : 2.1;
export const PATTERNS = {
  weave: (n, gap) => Array.from({ length: n }, (_, i) => [i % 2 ? 2.1 : -2.1, i * gap]),
  // Two on one side, then a quick swap: punishes moving on rhythm alone.
  stutter: (n, gap) => { let x = -2.1, t = 0; return Array.from({ length: n }, (_, i) => { const r = [x, t]; if (i % 3 !== 0) x = other(x); t += i % 3 === 0 ? gap * .7 : gap; return r; }); },
  // Each one follows you and locks on late, so you have to keep moving.
  hunt: (n, gap) => Array.from({ length: n }, (_, i) => ['hunt', i * gap * 1.5]),
  // Hunters herding you into fixed targets.
  pincer: (n, gap) => Array.from({ length: n }, (_, i) => i % 3 === 2 ? ['hunt', i * gap * 1.15] : [i % 2 ? 2.1 : -2.1, i * gap * 1.15]),
  // Starts slow and speeds up until it's a sprint.
  drumroll: (n, gap) => { let t = 0; return Array.from({ length: n }, (_, i) => { const r = [i % 2 ? 2.1 : -2.1, t]; t += gap * (1.35 - .6 * i / n); return r; }); },
};
export const barrage = (at, kind, n, gap = .5) => rockets(at, ...PATTERNS[kind](n, gap));


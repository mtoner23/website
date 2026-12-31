// Enemy bodies, and the armour they wear on top. All face +z, towards the camera.
import { merge, box, ball, dome, pill, cone, rod, both, eyes } from './shapes.js';
const HORN = '#ffe9c9';
export const FOES = {
  grunt: () => merge([[pill(.23, .26), '#ef2b3d', [0, .62, 0]], [ball(.23), '#ff5c62', [0, 1.1, 0]], ...both(s => [[cone(.07, .22), HORN, [s * .15, 1.34, 0], [0, 0, -s * .4]], [pill(.075, .3), '#c4162a', [s * .25, .78, .22], [1.3, 0, 0]]]), ...eyes(1.13, .2)]),
  runner: () => merge([[pill(.17, .32), '#ff8a1f', [0, .66, .04], [.35, 0, 0]], [ball(.2), '#ffab4a', [0, 1.1, .16]], [cone(.13, .5), '#c2410c', [0, 1.26, -.06], [-1.1, 0, 0]], ...eyes(1.13, .34, .08), [pill(.06, .3), '#d95d0b', [-.22, .76, -.12], [-1, 0, 0]], [pill(.06, .3), '#d95d0b', [.22, .76, .16], [1, 0, 0]]]),
  // Hovers: a round body, long ears and wide wings.
  bat: () => merge([[ball(.3), '#7b3fd6', [0, 1.35, 0]], [ball(.2), '#c79bff', [0, 1.28, .16]], ...both(s => [[cone(.1, .42, 5), '#5a24ad', [s * .16, 1.72, 0], [0, 0, -s * .25]], [box(.62, .05, .4), '#5a24ad', [s * .55, 1.45, -.02], [0, 0, s * .35]], [cone(.2, .5, 3), '#5a24ad', [s * .95, 1.5, -.02], [0, 0, s * -1.9]], [cone(.035, .12, 4), '#fff', [s * .07, 1.14, .3], [Math.PI, 0, 0]]]), ...eyes(1.42, .27, .11, 1.1, '#ffef6b')]),
  // A walking bomb with a lit fuse.
  bomber: () => merge([[ball(.46, 10), '#1f2733', [0, .78, 0]], [rod(.13, .16, .14, 8), '#8fa3b8', [0, 1.26, 0]], [rod(.03, .03, .3, 4), '#e8d9b0', [.06, 1.44, 0], [0, 0, -.4]], [ball(.1, 5), '#ffd21f', [.13, 1.6, 0]], [cone(.09, .24, 5), '#ff5c1f', [.13, 1.72, 0]], ...eyes(.88, .42, .14, 1.4, '#ff5c3a'), [box(.3, .05, .05), '#ff5c3a', [0, .66, .45]]]),
  blob: () => merge([[ball(.72, 11), '#2fc26a', [0, .55, 0], [0, 0, 0], [1.1, .85, 1]], [ball(.4, 9), '#7df0a4', [-.2, .86, .22]], [ball(.24), '#2fc26a', [.62, .22, .3]], [ball(.2), '#2fc26a', [-.68, .2, .22]], ...both(s => [[ball(.15), '#fff', [s * .25, .8, .6]], [ball(.075, 5), '#0c2f1c', [s * .25, .78, .73]]]), [box(.3, .06, .06), '#0c5c2e', [0, .5, .72]]]),
  bit: () => merge([[ball(.36, 8), '#4fdc86', [0, .3, 0], [0, 0, 0], [1.05, .9, 1]], ...both(s => [[ball(.08, 5), '#fff', [s * .13, .44, .28]], [ball(.04, 4), '#0c2f1c', [s * .13, .43, .35]]])]),
  // Hunched behind a door-sized shield.
  shield: () => merge([[pill(.32, .4), '#8d1d36', [0, .75, -.15]], [ball(.26), '#d3455a', [0, 1.38, -.1]], [box(1.15, 1.35, .14), '#31557a', [0, .82, .36]], [box(1.25, .12, .18), '#c8d6e2', [0, 1.5, .36]], [box(1.25, .12, .18), '#c8d6e2', [0, .16, .36]], [box(.16, 1.3, .18), '#c8d6e2', [0, .82, .38]], [ball(.2, 8), '#ffd21f', [0, .85, .44]], ...eyes(1.6, .3, .13, 1.2)]),
  brute: () => merge([
    [ball(.85, 12), '#a3122b', [0, 1.35, 0], [0, 0, 0], [1.1, 1, .85]], [ball(.62, 12), '#ff8d86', [0, 1.2, .28], [0, 0, 0], [1, .95, .8]], [ball(.36), '#d3203a', [0, 2.3, .2]],
    ...both(s => [[cone(.12, .42), HORN, [s * .32, 2.6, .15], [0, 0, -s * .6]], [pill(.24, .6), '#a3122b', [s * 1.02, 1.25, .25], [.4, 0, s * .35]], [rod(.24, .28, .5), '#7c0d20', [s * .4, .25, 0]]]), ...eyes(2.36, .53, .14, 1.4)]),
};
export const WALKS = { grunt: 1, runner: 1, shield: 1 };       // the rest have no legs to swing

// Armour, tier by tier. Each look adds to the last and has its own metal, so strength reads at a glance and from far off.
const METAL = ['', '#9aa7b4', '#4f86b8', '#ffc21f', '#2a2f3d', '#17131f'], TRIM = ['', '#6d7a88', '#dce9f5', '#b8720a', '#ff3b30', '#b14dff'];
const small = t => { const m = METAL[t], c = TRIM[t]; return merge([
  [dome(.3), m, [0, 1.13, .03]], [box(.09, .1, .5), c, [0, 1.4, .02]],
  ...(t > 1 ? [[pill(.29, .2), m, [0, .66, .02]], [box(.5, .07, .5), c, [0, .5, .02]]] : []),
  ...(t > 2 ? both(s => [[ball(.18), m, [s * .33, .92, 0]], [ball(.09, 5), c, [s * .4, 1.02, 0]]]) : []),
  ...(t > 3 ? [...both(s => [[cone(.09, .42, 5), c, [s * .42, 1.16, 0], [0, 0, -s * .7]]]), [cone(.09, .46, 5), c, [0, 1.62, 0]]] : []),
  ...(t > 4 ? [...both(s => [[cone(.08, .6, 5), c, [s * .24, 1.55, -.02], [0, 0, -s * .5]]]), [box(.62, .8, .05), c, [0, .66, -.32], [-.2, 0, 0]]] : []),
]); };
const big = t => { const m = METAL[t], c = TRIM[t]; return merge([
  [dome(.46, 10), m, [0, 2.36, .18]], [box(.12, .14, .8), c, [0, 2.78, .18]],
  ...(t > 1 ? [[box(1.15, .95, .3), m, [0, 1.35, .72]], [box(1.2, .14, .34), c, [0, 1.35, .73]]] : []),
  ...(t > 2 ? both(s => [[ball(.42, 9), m, [s * .98, 1.95, .1]], [ball(.16, 6), c, [s * 1.15, 2.25, .1]]]) : []),
  ...(t > 3 ? both(s => [[cone(.17, .8, 5), c, [s * 1.3, 2.4, .1], [0, 0, -s * .7]], [cone(.13, .5, 5), c, [s * .35, 1.5, 1.05], [1.4, 0, 0]]]) : []),
  ...(t > 4 ? [...both(s => [[cone(.14, 1, 5), c, [s * .4, 3.1, .1], [0, 0, -s * .5]]]), [cone(.15, .9, 5), c, [0, 3.2, .1]], [box(1.8, 1.7, .08), c, [0, 1.4, -.85], [-.15, 0, 0]]] : []),
]); };
const round = t => { const m = METAL[t], c = TRIM[t]; return merge([           // for bodies that are mostly a ball of radius .5, centred on the origin
  [dome(.54, 10), m, [0, .06, 0]], [rod(.55, .55, .07, 12), c, [0, .02, 0]],
  ...(t > 1 ? [[box(.12, .62, .12), c, [0, .28, .46], [-.5, 0, 0]], [ball(.12, 6), c, [0, .62, 0]]] : []),
  ...(t > 2 ? both(s => [[ball(.2), m, [s * .56, .08, 0]]]) : []),
  ...(t > 3 ? [0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283 + .3; return [cone(.09, .4, 5), c, [Math.cos(a) * .42, .5, Math.sin(a) * .42], [Math.sin(a) * .8, 0, -Math.cos(a) * .8]]; }) : []),
  ...(t > 4 ? both(s => [[cone(.1, .8, 5), c, [s * .3, .85, 0], [0, 0, -s * .45]]]) : []),
]); };
export const ARMOR = { small, big, round };
export const METALS = METAL.map((m, i) => [m, TRIM[i]]);
// Which set each enemy wears, how high up and how large.
export const FITS = { grunt: ['small', 0, 1], runner: ['small', 0, .95], shield: ['small', .28, 1.05], brute: ['big', 0, 1], bat: ['round', 1.36, .64], bomber: ['round', .8, .92], blob: ['round', .6, 1.42] };

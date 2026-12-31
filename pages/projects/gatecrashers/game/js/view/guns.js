// What the squad carries. Five bodies, each used for two gun levels; the bullets change colour every level.
import { merge, box, rod, cone, both } from './shapes.js';
const DARK = '#22303f', ALONG = [Math.PI / 2, 0, 0], X = .19, Y = .74;
export const GUN_LOOKS = [
  () => merge([[box(.1, .12, .34), DARK, [X, Y, -.3]], [box(.08, .2, .1), DARK, [X, Y - .12, -.18]], [box(.12, .12, .1), '#ffd21f', [X, Y, -.48]]]),
  () => merge([[box(.12, .15, .7), DARK, [X, Y, -.4]], [rod(.05, .05, .5, 6), '#8fa3b8', [X, Y + .02, -.9], ALONG], [box(.1, .26, .12), '#ff8a1f', [X, Y - .18, -.42]], [box(.06, .08, .2), '#ff8a1f', [X, Y + .12, -.4]]]),
  () => merge([[box(.15, .19, .8), '#dce6ee', [X, Y, -.4]], [rod(.06, .06, .8, 6), DARK, [X, Y + .02, -1.1], ALONG], [rod(.09, .09, .36, 8), '#12b5d6', [X, Y + .18, -.4], ALONG], [box(.12, .3, .16), '#12b5d6', [X, Y - .2, -.5]]]),
  () => merge([[box(.3, .24, .8), '#5b2230', [X, Y, -.38]], ...both(s => [[rod(.08, .08, .95, 7), DARK, [X + s * .1, Y + .03, -1.05], ALONG], [rod(.11, .11, .12, 7), '#ff5c3a', [X + s * .1, Y + .03, -1.5], ALONG]]), [box(.2, .26, .3), '#ffd21f', [X, Y - .22, -.4]]]),
  () => merge([[rod(.2, .26, .8, 8), '#ffffff', [X, Y, -.35], ALONG], ...[-.7, -.95, -1.2].map((z, i) => [rod(.24 - i * .03, .24 - i * .03, .08, 9), '#8a5cff', [X, Y, z], ALONG]), [rod(.1, .1, 1, 8), '#4df0ff', [X, Y, -1.05], ALONG], ...both(s => [[cone(.07, .5, 4), '#8a5cff', [X + s * .2, Y + .12, -.2], [.9, 0, s * -.5]]])]),
];
export const BULLETS = ['#fff27a', '#ffd21f', '#ffb02e', '#ff8a1f', '#7df3ff', '#3fdcff', '#ff8fa0', '#ff5c5c', '#d9a6ff', '#ffffff'];

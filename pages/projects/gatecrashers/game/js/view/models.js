// Soldiers and everything on or beside the road. Enemies are in foes.js, bosses in bosses.js, guns in guns.js.
import { merge, box, ball, dome, pill, cone, rod } from './shapes.js';
export { merge };
const skin = '#ffcf9e';

const trooper = (main, dark, hat, pack) => [      // faces -z, away from the camera
  [pill(.21, .24), main, [0, .62, 0]],
  [box(.3, .32, .16), pack, [0, .68, .22]],
  [ball(.2), skin, [0, 1.08, 0]],
  [dome(.24), hat, [0, 1.1, 0]],
  [rod(.27, .27, .05, 8), main, [0, 1.1, 0]],
];
const arm = [[pill(.075, .24), '#1677ff', [-.12, .72, -.22], [1.2, 0, -.6]]];
const pads = (c, r = .15) => [-1, 1].map(s => [ball(r), c, [s * .27, .86, 0]]);
// One model per level: recruit blue, gold-helmet veteran, silver heavy, gold champion with a cape, white-and-violet titan. The gun is drawn separately.
export const SOLDIERS = [
  () => merge([...trooper('#2f8dff', '#0b3f94', '#4da6ff', '#ffd21f'), ...arm]),
  () => merge([...trooper('#1259c9', '#0b2f73', '#ffc21f', '#ef7b1f'), ...arm, ...pads('#ffc21f', .12)]),
  () => merge([...trooper('#dce6ee', '#7d90a3', '#dce6ee', '#1677ff'), ...arm, ...pads('#1677ff'), [box(.07, .16, .46), '#1677ff', [0, 1.36, 0]]]),
  () => merge([...trooper('#ffc21f', '#b8720a', '#ffd95a', '#d3203a'), ...arm, ...pads('#fff0b0', .17), [box(.5, .62, .05), '#d3203a', [0, .5, .34], [.18, 0, 0]], [cone(.09, .4, 5), '#d3203a', [0, 1.5, 0]]]),
  () => merge([...trooper('#ffffff', '#6a3df0', '#ffffff', '#6a3df0'), ...arm, ...pads('#a98bff', .18), ...[-.16, 0, .16].map(x => [cone(.06, .34, 5), '#ffd21f', [x, 1.45, 0]])]),
];
export const soldier = SOLDIERS[0];
export const recruit = () => merge([...trooper('#3ecf6b', '#1f8a45', '#ffffff', '#ffffff'),        // arms up, waving
  [pill(.07, .4), '#3ecf6b', [-.32, 1.12, 0], [0, 0, .5]], [pill(.07, .4), '#3ecf6b', [.32, 1.12, 0], [0, 0, -.5]], [ball(.09, 6), skin, [-.46, 1.42, 0]], [ball(.09, 6), skin, [.46, 1.42, 0]]]);
export const leg = color => merge([[pill(.085, .2), color, [0, -.19, 0]], [box(.17, .1, .26), '#22303f', [0, -.36, -.03]]]);

export const lamp = () => merge([
  [rod(.07, .11, 3.6, 6), '#f3f6f8', [0, 1.8, 0]], [box(.9, .1, .14), '#f3f6f8', [-.4, 3.6, 0]], [box(.5, .1, .22), '#ffe88a', [-.7, 3.52, 0]],
]);
export const arrow = () => merge([[box(.32, .02, 2), '#fff', [0, 0, .5]], [cone(.75, 1.2, 3), '#fff', [0, 0, -1], [-Math.PI / 2, 0, 0], [1, 1, .02]]]);

export const crate = () => merge([
  [box(2.6, .16, 1.5), '#8b5a35', [0, .1, 0]], [box(2.7, .2, 1.6), '#a06a3f', [0, 2.05, 0]],
  ...[-1.22, -.6, 0, .6, 1.22].flatMap(x => [[box(.12, 1.9, .12), '#c98a52', [x, 1.05, .7]], [box(.12, 1.9, .12), '#8b5a35', [x, 1.05, -.7]]]),
  [box(2.6, .14, .14), '#a06a3f', [0, .7, .74]],
  ...trooper('#2f8dff', '#0b3f94', '#4da6ff', '#ffd21f').map(([g, c, p, r, k]) => [g, c, [p[0] - .5, p[1] + .1, p[2]], r, k]),
  ...trooper('#2f8dff', '#0b3f94', '#4da6ff', '#ffd21f').map(([g, c, p, r, k]) => [g, c, [p[0] + .5, p[1] + .1, p[2]], r, k]),
]);
export const barrel = () => merge([
  [rod(.5, .5, 1.3, 12), '#ff8a1f', [0, .65, 0]], [rod(.54, .54, .1, 12), '#22303f', [0, .25, 0]], [rod(.54, .54, .1, 12), '#22303f', [0, 1.05, 0]],
  [rod(.44, .44, .06, 12), '#ffd21f', [0, 1.32, 0]], [cone(.2, .5, 6), '#ffd21f', [0, .7, .5]], [rod(.04, .04, .4, 5), '#fff', [.1, 1.5, 0], [0, 0, -.4]],
]);
export const saw = () => merge([
  [rod(.85, .85, .12, 20), '#dfe7ee', [0, 0, 0], [Math.PI / 2, 0, 0]], [rod(.3, .3, .2, 12), '#ef2b3d', [0, 0, 0], [Math.PI / 2, 0, 0]],
  ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283; return [cone(.2, .42, 4), '#b8c6d2', [Math.cos(a) * .95, Math.sin(a) * .95, 0], [0, 0, a - 1.9]]; }),
]);

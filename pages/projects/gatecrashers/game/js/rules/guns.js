// The gun everyone in the squad carries. Gun gates fill its bar; each full bar is a new level, which either shoots faster or farther.
// `gun` is a number like 3.4: level 3, with 40% of the way to level 4 done.
const at = (name, fire, range) => ({ name, fire, range });
export const GUNS = [
  at('Pistol', .5, 24), at('Quick pistol', .7, 24), at('Carbine', .7, 29), at('Repeater', 1, 29), at('Long rifle', 1, 34),
  at('Machine gun', 1.45, 34), at('Marksman gun', 1.45, 39), at('Twin barrel', 2.1, 39), at('Rail gun', 2.1, 44), at('Storm cannon', 3, 44),
];
export const MAX_GUN = GUNS.length, GUN_WORTH = 1.48;        // roughly what one level is worth: harder hitting, and every later gate climbs faster
export const clampGun = g => Math.max(1, Math.min(MAX_GUN, g));
export const gunLevel = g => Math.floor(clampGun(g) + 1e-6);
export const gunStats = g => GUNS[gunLevel(g) - 1];
// Fire and range partway between levels, for predicting how strong a squad should be.
export function gunPace(g) {
  g = clampGun(g); const a = GUNS[gunLevel(g) - 1], b = GUNS[Math.min(MAX_GUN, gunLevel(g) + 1) - 1], k = Math.max(0, g - gunLevel(g));
  return { fire: a.fire * (b.fire / a.fire) ** k, range: a.range + (b.range - a.range) * k };
}

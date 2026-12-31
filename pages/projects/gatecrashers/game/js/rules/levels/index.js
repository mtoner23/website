// Every level, by number from 0. The first few are hand-made; after that they're generated, for ever.
import { HANDMADE } from './handmade.js';
import { generate } from './generate.js';
import { tighten } from './tighten.js';
import { build } from './build.js';
import { TUNE, REROLL } from './tune.js';
const layouts = new Map(), built = new Map();
const cached = (map, i, make) => { if (!map.has(i)) map.set(i, make()); return map.get(i); };
export const HANDMADE_COUNT = HANDMADE.length;
export const layoutAt = i => cached(layouts, i, () => HANDMADE[i] ? tighten(HANDMADE[i]) : generate(i + 1, REROLL[i + 1]));
export const levelAt = i => cached(built, i, () => build(layoutAt(i), TUNE[i] ?? .8));

# Gatecrashers

A squad shooter with maths gates, played on a phone held upright. Plain JavaScript modules and Three.js (from a CDN), with no build step: `game/` is exactly what the site serves.

## Where to change things
| To change | Open |
|---|---|
| Hand-made levels 1 to 5 | `game/js/rules/levels/handmade.js` |
| Invented levels and endless stages | `game/js/rules/levels/generate.js`, building blocks in `chunks.js` |
| How hard endless mode ramps | `EDGE`, `RICH`, `STAGES_PER_TIER` and boss `tough` in `generate.js` |
| Perks after each endless boss | `game/js/rules/perks.js`, used through `sim.has(id)` |
| Starting squads and how to unlock them | `game/js/rules/squads.js` |
| Stage twists (fog, rush, saw country...) | `TWISTS` in `generate.js` |
| Saw blades and how they move | `sawAt` in `game/js/rules/pieces.js` |
| Boom | `charge` and `blast` in `game/js/rules/sim.js` |
| Boss attacks: where and when they hit | `game/js/rules/hazards.js` (`ATTACKS`, `MOVES`) |
| Boss attacks: how they look | `game/js/view/strikes.js` |
| Boss and enemy bodies | `game/js/view/bosses.js`, `game/js/view/foes.js` |
| Enemy kinds and armor tiers | `game/js/rules/foes.js` |
| Guns | `game/js/rules/guns.js`, looks in `game/js/view/guns.js` |
| Places and what stands in them | `game/js/view/themes.js`, models in `props.js` |
| Forks and corners | `game/js/rules/road.js`, drawn by `game/js/view/corner.js` |
| Menus and end cards | `game/index.html`, `game/js/modes.js`, `game/js/ui/hud.js` |

## How it works
- `game/js/rules/` is the whole game with no graphics, so test players can run it thousands of times faster than real time. `view/` only draws it, and `ui/` turns events into sound, sparks and text.
- Levels don't hold final numbers. `build.js` works out how big a good squad would be at each point and sizes gates, enemies and bosses to match.
- The rules treat every road as straight. `corner.js` bends the picture on the graphics chip.
- Level N is always the same. `tune.js` holds a strength for each of the first 100, written by `npm run tune`.

## Testing
Needs Node, `npm install`, then `pip install playwright pillow` and `playwright install chromium`.
- `npm start`, then open `http://127.0.0.1:8123/test/lab.html`: click through 91 named scenes and play them yourself.
- `python3 test/shoot.py boss-crab fork-turn`: photographs matching scenes, five frames each. With no names it does all of them in under a minute. Fails if the page reports an error.
- `npm test`: rules, fairness and pacing of 200 levels and 600 endless stages.
- `node test/bots.mjs smart,skilled,person 40 1 10`: win rates on levels 1 to 10.
- `node test/critic.mjs`: what costs players soldiers in endless mode, and how far they get.
- `node test/dodge.mjs`: how often each boss attack hits each kind of player.
- `npm run tune`: re-tunes all 100 levels (about 3 minutes). Run it after changing enemies, gates or bosses. Always give it 100, because it rewrites the whole table.
- `python3 test/soak.py 25`: 25 endless stages, checking memory and frame cost.

Add a scene in `test/scenes.mjs` whenever something new needs looking at.

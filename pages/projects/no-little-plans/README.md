# No Little Plans

An order puzzle. `src/` is the source, `node build.mjs` joins it into `dist/index.html`, and that one file is the game.

## Where to change things
| To change | Open |
|---|---|
| What levels up, and when | `src/rules.js` |
| Where something stands | `src/map/places.js` |
| What a piece does on its turn | `src/turns/<piece>.js` |
| An ending | `src/endings/` |
| How something looks | `src/art/` |
| How a character moves | `src/engine/poses.js` |
| The camera, or what repaints | `src/draw/camera.js`, `src/engine/screen.js` |
| Buttons, scores, the clock | `src/ui/`, `page/` |

## How it works
- A turn is a function `TURNS[piece](t, now, was)`. It queues keyframes from time `t` and returns when it ends. Nothing is simulated.
- `K(node, time, seconds, {to}, ease)` is a keyframe. `bits()` throws particles. `cam()` moves the camera. `up()` is a level up.
- Shared moments (`loopT`, `takeoffT`...) live in `src/engine/film.js`, and `resetFilm()` clears them all.
- Files share one scope and load in the order in `src/files.json`. Scenery dice (`rnd`, `dice`, `cornDice`) depend on that order.
- `bk()` turns finished art into a flat picture. Use it for anything that does not change shape.

## Setup
- Building needs only Node: `npm run build`, or `node build.mjs path/to/output.html` to write it somewhere else.
- The checks need `npm install`, then `pip install playwright pillow` and `playwright install chromium`.

## Before shipping
- `python3 check.py`: lint, exactly one winning order, animation agrees with the rules on 67 orders, no errors.
- `python3 check.py same old.html`: pictures match an older build. Use it for any change that should be invisible.
- `python3 check.py look out.png P 8:39`: a picture of 39 seconds into turn 8 of the winning run.
- `python3 check.py sweep 600`: follows every person and building through 600 random orders and reports teleports, people in water, overlapping buildings and things nobody built. The plain check runs a short one.
- `python3 check.py speed`: frames that really reach the screen.

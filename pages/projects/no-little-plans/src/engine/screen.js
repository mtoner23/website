// How big things are on the page. The scene is three stacked sheets (still ground, water and traffic, standing things)
// plus a canvas for particles. Only the sheet that changed gets repainted, and none is bigger than the screen.

const SHEETS = [$('world'), $('w2'), $('w3')];
const MARGIN = 36; // spare pixels around the sheets, so a shake never shows an edge
const fxE = $('fx');
const fxC = fxE.getContext('2d');
let fitBox = null; // the stage inside the game, in pixels, and the game's own size
let view = [-240, -70, 1460, 850]; // what the camera sees: x, y, width, height
let painted = null; // what the sheets were last painted for, see draw/camera.js

function fit() {
  const game = $('game').getBoundingClientRect(),
    stage = $('stage').getBoundingClientRect(),
    d = Math.min(1.5, devicePixelRatio || 1);
  fitBox = {
    x: stage.left - game.left,
    y: stage.top - game.top,
    w: stage.width,
    h: stage.height,
    d,
    W: game.width,
    H: game.height,
  };
  painted = null;
  for (const e of SHEETS) {
    e.style.left = -fitBox.x - MARGIN + 'px';
    e.style.top = -fitBox.y - MARGIN + 'px';
    e.style.width = game.width + 2 * MARGIN + 'px';
    e.style.height = game.height + 2 * MARGIN + 'px';
  }
  const w = Math.round(game.width * d),
    h = Math.round(game.height * d);
  if (fxE.width !== w || fxE.height !== h) {
    fxE.width = w;
    fxE.height = h;
  }
}

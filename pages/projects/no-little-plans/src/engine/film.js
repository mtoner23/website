// What one film knows about itself: the moments the drawing code waits for, and everything queued up along the way.
// Turns write these, draw/ reads them, and resetFilm() clears them before each build. Times are in seconds, and NO means never.

// ---- trains
let trainInT; // the first train arrives
let loopGoT; // it sets off again, onto the new Loop
let rampT; // the end of the south line is jacked up
let loopT; // it reaches the Loop
let haulT; // hauling rubble starts
let haulEndT; // and stops
let haulKeys; // [time, duration, from, to] along the haul track
let loads; // { from, full, dump }: when rubble starts going in, when the cars are full, when the front car tips out
let expressTs; // when an express runs through
let plowT; // the front car gets a snow plow
let flightT; // it leaves the Loop for the runway
let wingsT;
let takeoffT;
let landedT;
let PATH; // the flight, or the way into the cornfield
// ---- the critter
let ratWalksT;
let gnawing; // [from, until]
let pigeonT;
let flapT; // the fire scares it
let boardT; // it gets on the train
let rexT;
// ---- people
let lived; // somebody has turned up
const here = new Set(); // which of FOLK have moved in
let homeT; // the suitcase goes away
let friendsT; // boats bring friends
let jobs; // [who, from, until, doing what, facing]
const busyUntil = {};
let jumpTimes;
let hops; // when everybody hops
let cheerT; // when they cheer and do not stop
// ---- town
let riverT; // the river is in the way from here
let bridgeT; // until there is a bridge
let bridgeUpT;
let reverseT; // the river runs backwards
let fallen; // the hot dog fell over
let eaten; // the rat got the hot dog
let burnt; // the first house is gone
let cornStage; // index into CORN_SIZES
let runwayT;
let parkT;
let airportTurn; // which turn the airport opened, false, or 'shut'
let airportShutTurn;
let streetsT;
let towerLitT;
let freezeT; // the river stops
let thawT; // and starts again
// ---- endings
let boatsT; // popcorn boats
let greenT;
let stormT;
let dragonT;
let dragonLandsT;
let trollHits;
// ---- everything queued up
let turnEnds; // turnEnds[n] is when turn n ends
let events; // levels and spoken captions
let camKeys;
let particles;
let frontFx; // markup for one-off things, in front and on the ground
let groundFx;
let nfx;

function resetFilm() {
  trainInT = rampT = loopGoT = loopT = haulT = haulEndT = plowT = flightT = wingsT = takeoffT = landedT = NO;
  ratWalksT = pigeonT = flapT = boardT = rexT = homeT = friendsT = cheerT = NO;
  riverT = bridgeT = bridgeUpT = reverseT = runwayT = parkT = streetsT = towerLitT = freezeT = thawT = NO;
  boatsT = greenT = stormT = dragonT = dragonLandsT = NO;
  lived = fallen = eaten = burnt = airportTurn = false;
  airportShutTurn = -9;
  cornStage = nfx = 0;
  gnawing = [0, 0];
  PATH = FLY;
  rampUp = 1;
  haulKeys = [];
  loads = [];
  expressTs = [];
  jobs = [];
  hops = [];
  trollHits = [];
  events = [];
  camKeys = [];
  particles = [];
  jumpTimes = {};
  frontFx = groundFx = '';
  turnEnds = [0];
  here.clear();
  for (const k in busyUntil) delete busyUntil[k];
  seed = 7; // so the same order always rolls the same dice
}

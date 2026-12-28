// What levels up, and when. Nothing in here knows about drawing.

// Kept apart from the drawing, so wrong orders can be added without touching it.
// now: this piece must be played this turn. min: pieces that must already be at a level. since: turns that must have passed.
const ORDER = ['person', 'corn', 'river', 'train', 'dog', 'critter', 'fire', 'snow'];
const MAXL = { person: 4, corn: 4, river: 3, train: 5, dog: 3, critter: 3, fire: 4, snow: 3 };
const ALL = { person: 4, river: 3, train: 5, dog: 3, critter: 3, fire: 4, snow: 3 };
// after: pieces that must have been played before this one was
const RULES = [
  { id: 'person', lv: 2, since: ['person', 1], why: 'Wait one turn. They build a house.' },
  {
    id: 'person',
    lv: 3,
    now: 'river',
    since: ['person', 2],
    why: 'Once the house is finished, play the river. Friends arrive by boat.',
  },
  {
    id: 'person',
    lv: 4,
    now: 'fire',
    min: { person: 3, fire: 2, train: 2 },
    why: 'After the fire takes the house, there has to be a full train line to bring the bricks for a better one.',
  },
  {
    id: 'corn',
    lv: 2,
    now: 'river',
    min: { person: 1 },
    why: 'Play the river after it. Somebody has to be here to water it.',
  },
  { id: 'corn', lv: 3, now: 'fire', min: { corn: 2, fire: 2 }, why: 'The Great Fire toasts it.' },
  { id: 'corn', lv: 4, now: 'snow', min: ALL, why: 'It only pops when every other piece is at max.' },
  {
    id: 'river',
    lv: 2,
    now: 'fire',
    min: { train: 4 },
    why: 'Rubble dumped in the lake pushes the water back up the river, and it runs backwards.',
  },
  {
    id: 'river',
    lv: 3,
    now: 'snow',
    min: { river: 2, snow: 2 },
    why: 'The streets run straight into the river, so it finally gets a bridge.',
  },
  {
    id: 'train',
    lv: 2,
    now: 'dog',
    after: ['river'],
    min: { person: 1 },
    no: 'critter',
    why: 'Lay the track on drained land. The hot dog stands draw a crowd, and the crowd needs a Loop. A rat would eat the hot dog first.',
  },
  {
    id: 'train',
    lv: 3,
    now: 'critter',
    min: { train: 2, dog: 2 },
    why: 'When the shacks go up, the line heads north to reach them.',
  },
  {
    id: 'train',
    lv: 4,
    now: 'fire',
    min: { train: 3, fire: 2 },
    why: 'Trains haul the burned shacks to the lake, and the rubble becomes new land. Then a branch goes west, with an airport at the end of it.',
  },
  {
    id: 'train',
    lv: 5,
    now: 'snow',
    min: { train: 4, critter: 3 },
    why: 'With a dinosaur at the controls, it can leave the ground.',
  },
  {
    id: 'dog',
    lv: 2,
    now: 'critter',
    min: { river: 1 },
    why: 'It needs drained ground first. Then play the critter. A rat gnaws windows into it.',
  },
  {
    id: 'dog',
    lv: 3,
    now: 'snow',
    min: { dog: 2, train: 4, snow: 2 },
    why: 'With streets plowed, the airport needs a control tower. The charred hot dog becomes the tallest thing in town.',
  },
  { id: 'critter', lv: 2, min: { dog: 2 }, why: 'The rat becomes a pigeon after eating enough hot dog.' },
  {
    id: 'critter',
    lv: 3,
    now: 'snow',
    min: { critter: 2, dog: 3 },
    why: 'Once the airport has its tower, rats dig up a dinosaur behind the museums.',
  },
  {
    id: 'fire',
    lv: 2,
    now: 'fire',
    min: { river: 1, dog: 2, person: 1 },
    no: 'snow',
    why: 'It needs shacks to burn, and a river to stop it from burning everything else.',
  },
  {
    id: 'fire',
    lv: 3,
    now: 'fire',
    min: { fire: 2, corn: 2, person: 2 },
    why: 'With corn standing in the middle of town, one guy keeps the last flame going as a pizza kitchen.',
  },
  {
    id: 'fire',
    lv: 4,
    now: 'snow',
    min: { fire: 3, corn: 3, snow: 3 },
    why: 'By the time the market is open, the little kitchen is a giant oven.',
  },
  {
    id: 'snow',
    lv: 2,
    now: 'snow',
    min: { train: 2, fire: 2 },
    why: 'It needs burned-out land for the streets, and a train to plow them.',
  },
  {
    id: 'snow',
    lv: 3,
    min: { snow: 2, dog: 3 },
    why: 'With streets and a tower in place, a Christmas market pops up.',
  },
];
function simulate(order) {
  const L = {},
    at = {};
  order.forEach((it, t) => {
    L[it] = 1;
    at[it] = t;
    let go = true;
    while (go) {
      go = false;
      for (const r of RULES)
        if (
          L[r.id] === r.lv - 1 &&
          (!r.now || r.now === it) &&
          !(r.no in L) &&
          (r.after || []).every(k => k in at && at[k] < at[r.id]) &&
          Object.entries(r.min || {}).every(([k, v]) => L[k] >= v) &&
          (!r.since || (r.since[0] in at && t - at[r.since[0]] >= r.since[1]))
        ) {
          L[r.id] = r.lv;
          go = true;
        }
    }
  });
  return L;
}

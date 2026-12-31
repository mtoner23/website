// What each place looks like: sky, ground, road and light, then what grows or stands there.
export const THEMES = {
  noon: { top: '#2aa5ee', low: '#c9f1fb', sea: '#12a5c9', road: '#c9d1d8', kerb: '#ffffff', post: '#ef2b3d', sun: '#fff6dc', amb: 1.9 },
  sunset: { top: '#ff7a59', low: '#ffd9a0', sea: '#4f7d9c', road: '#c9b3ab', kerb: '#fff0dc', post: '#ff8a1f', sun: '#ffd9a8', amb: 1.7 },
  storm: { top: '#5b7fa8', low: '#dbe4ec', sea: '#7b858f', road: '#a3abb4', kerb: '#eef2f5', post: '#ffc21f', sun: '#eef3ff', amb: 1.8 },
  snow: { top: '#5fa8d8', low: '#eef7fb', sea: '#e4eff6', road: '#b4c6d2', kerb: '#ffffff', post: '#1677ff', sun: '#ffffff', amb: 1.9 },
  night: { top: '#150f3a', low: '#5a3a8a', sea: '#2a2350', road: '#6d6a94', kerb: '#c9b8ff', post: '#ff5fd2', sun: '#ffd9ef', amb: 1.6 },
  desert: { top: '#3fb0d8', low: '#ffe9bd', sea: '#e6b872', road: '#b9ab98', kerb: '#fff6e0', post: '#c4532a', sun: '#fff1cc', amb: 1.9 },
  mint: { top: '#4bb8e8', low: '#e6fbef', sea: '#8ccb62', road: '#c4c9c4', kerb: '#ffffff', post: '#e23b2e', sun: '#fffbe0', amb: 1.9 },
  dusk: { top: '#3b2f7a', low: '#ffb08a', sea: '#4f7a4a', road: '#a596ae', kerb: '#ffe0d6', post: '#8b5a35', sun: '#ffd0a8', amb: 1.7 },
};
// What stands beside the road. Each entry: which things, how far their middle is from the edge of the road, and how far apart they are.
//   fill: how often a spot is used    loose: random sideways shift    turn: 'any' way round (otherwise square to the road)
//   size: smallest and largest        drift: moves along (boats)      room: half its length, kept clear of whatever passes underneath
const line = (kinds, off, gap, o = {}) => ({ kinds, off, gap, fill: 1, loose: 0, size: [.95, 1.05], room: 3, ...o });
const wild = (kinds, off, gap, loose, o = {}) => line(kinds, off, gap, { loose, fill: .8, turn: 'any', size: [.75, 1.2], room: 2, ...o });
const ground = (kind, off, o) => line([kind], off, 12, { size: [1, 1], room: -9, ground: true, ...o });
const sea = [wild(['sail', 'boat'], 24, 34, 12, { drift: 1.5, turn: 0, size: [.9, 1.3] }), wild(['island'], 52, 70, 10), wild(['lighthouse'], 40, 230, 4, { fill: 1 })];
const city = [ground('street', 8), line(['oak'], 2.6, 9, { size: [.5, .62], room: 1 }), line(['brick', 'shop', 'block', 'brick', 'shop'], 17.5, 9.4, { room: 4.6 }), line(['glass', 'step', 'block', 'glass'], 28, 10.5, { room: 4.6 }), line(['step', 'glass'], 39, 12, { size: [1.1, 1.5], room: 6 })];
const neon = [ground('neonstreet', 8), line(['neonA', 'neonC', 'neonA'], 17.5, 9.4, { room: 4.6 }), line(['neonB', 'neonA', 'neonB'], 28, 10.5, { room: 4.6 }), line(['neonB'], 39, 12, { size: [1.1, 1.5], room: 6 })];
const hills = [wild(['snowpine'], 8.5, 6.5, 3), wild(['snowpine'], 18, 6, 5), wild(['snowpine'], 28, 7, 5), line(['lodge'], 14, 84, { room: 5, clears: 9 }), wild(['peak'], 54, 19, 7, { fill: 1, size: [.9, 1.4], room: 8 })];
const sands = [wild(['cactus'], 9, 15, 4), wild(['cactus'], 22, 17, 7), line(['adobe'], 15, 74, { room: 5, clears: 8 }), wild(['mesa'], 52, 34, 8, { fill: 1, size: [.9, 1.5], room: 9 }), wild(['arch'], 34, 130, 4, { fill: 1, room: 7 })];
const fields = [line(['field', 'meadow', 'crops', 'field', 'meadow'], 10.5, 11.6, { size: [1, 1], room: 5.8 }), line(['crops', 'field', 'crops'], 24.2, 11.6, { size: [1, 1], room: 5.8 }), line(['oak'], 32.5, 7, { size: [.7, .9] }), line(['farm', 'mill', 'farm'], 44, 34, { room: 9 })];
const woods = [wild(['pine', 'autumn', 'pine'], 8, 5.2, 2.5), wild(['pine', 'pine', 'autumn'], 16, 5, 4), wild(['pine'], 25, 5.6, 5), line(['cabin'], 11.5, 78, { room: 4, clears: 8 }), wild(['hill'], 50, 24, 6, { fill: 1, room: 9 })];
// `left` and `right` of the road, what passes underneath and how often, and whether there's traffic on the street alongside.
export const PLACES = {
  noon: { name: 'Coast', water: true, left: sea, right: [ground('beach', 15), ground('grass', 40), wild(['palm'], 6, 10, 2.5), wild(['parasol'], 12, 9, 3, { fill: .65, size: [.9, 1.1] }), line(['hut'], 21, 47), line(['villa'], 32, 11, { fill: .8 }), wild(['hill'], 62, 26, 5, { fill: 1 })] },
  sunset: { name: 'Harbor', water: true, left: [line(['ship'], 27, 88, { drift: 1.2, room: 0 }), wild(['boat'], 13, 38, 4, { drift: 2.4, turn: 0 }), wild(['island'], 60, 80, 6)], right: [ground('quay', 24), line(['stack'], 9.5, 7.4, { fill: .85, turn: 'side' }), line(['stack'], 18, 7.4, { fill: .85, turn: 'side' }), line(['crane'], 30, 27, { room: 5 }), line(['shed'], 41, 9.6, { room: 4 })] },
  storm: { name: 'City', left: city, right: city, under: 'road', every: 64, traffic: 8 },
  night: { name: 'Neon city', left: neon, right: neon, under: 'neon', every: 64, traffic: 8 },
  snow: { name: 'Mountains', left: hills, right: hills, under: 'ice', every: 150 },
  desert: { name: 'Desert', left: sands, right: sands, under: 'road', every: 120 },
  mint: { name: 'Farms', left: fields, right: fields, under: 'track', every: 93 },
  dusk: { name: 'Woods', left: woods, right: woods, under: 'river', every: 130 },
};

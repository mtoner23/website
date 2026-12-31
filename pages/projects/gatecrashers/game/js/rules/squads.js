// Who you start an endless run with. `need` reads the lifetime totals kept in save.js.
export const SQUADS = [
  { id: 'recruits', name: 'Recruits', note: '12 soldiers and a pistol', n: 12 },
  { id: 'scouts', name: 'Scouts', note: 'Only 8, but with a quick pistol and scopes', n: 8, gun: 2, perks: { scopes: 1 }, goal: 'Reach stage 4', need: t => [t.stage, 4] },
  { id: 'counters', name: 'Counters', note: 'Gates climb faster from the start', n: 10, perks: { crash: 1 }, goal: 'Beat 10 bosses in total', need: t => [t.bosses, 10] },
  { id: 'dancers', name: 'Dancers', note: 'Narrow squad. Boom charges faster', n: 10, perks: { slim: 1, fuse: 1 }, goal: 'Beat 3 bosses untouched', need: t => [t.clean, 3] },
  { id: 'bruisers', name: 'Bruisers', note: '20 armored soldiers, but no perk after the first boss', n: 20, perks: { vests: 1 }, late: true, goal: 'Reach stage 9', need: t => [t.stage, 9] },
  { id: 'gamblers', name: 'Gamblers', note: 'Just 5. Start with three random perks', n: 5, random: 3, goal: 'Use Boom 25 times', need: t => [t.booms, 25] },
];
export const unlocked = (q, totals) => { if (!q.need) return true; const [have, want] = q.need(totals); return have >= want; };

// Endless mode: after every boss you choose one of three. They stack, and they're what makes one run different from the next.
// Each is read where it matters, through sim.has(id), which says how many you hold.
export const PERKS = {
  sharp: { name: 'Sharpshooters', note: 'Bullets hit enemies 20% harder', max: 5 },
  giant: { name: 'Giant killers', note: 'Bosses take 35% more damage', max: 3 },
  crash: { name: 'Quick math', note: 'Gates climb 20% faster', max: 4 },
  insure: { name: 'Insurance', note: 'Bad gates cost 40% less', max: 2 },
  interest: { name: 'Interest', note: 'Every good gate adds 4% more soldiers', max: 4 },
  vests: { name: 'Armor vests', note: 'Lose 18% fewer soldiers to every hit', max: 4 },
  slim: { name: 'Tight ranks', note: 'A narrower squad that dodges more', max: 2 },
  magnet: { name: 'Magnet', note: 'Green guys run to you and count for more', max: 2 },
  locks: { name: 'Locksmiths', note: 'Crates break twice as fast and hold 40% more', max: 2 },
  hands: { name: 'Fast hands', note: 'Shoot 12% faster', max: 4 },
  scopes: { name: 'Scopes', note: 'Shoot 4 meters farther', max: 3 },
  fuse: { name: 'Short fuse', note: 'Boom charges 50% faster', max: 3 },
  wind: { name: 'Second wind', note: 'Survive one wipeout with a quarter of your best squad', max: 1 },
};
export const offer = (r, held) => r.shuffle(Object.keys(PERKS).filter(k => (held[k] || 0) < PERKS[k].max)).slice(0, 3);

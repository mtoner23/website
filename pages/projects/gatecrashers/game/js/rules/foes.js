// Enemy kinds and armour. All growth in enemy strength comes from armour, so what you see is what you're up against.
export const TYPES = {
  grunt: { r: .42, pace: 1.6, home: 5.5 },
  runner: { r: .4, pace: 5, home: 8 },
  bat: { r: .42, pace: 2.6, home: 6, weave: 1.7 },            // swoops from side to side
  bomber: { r: .5, pace: 4.2, home: 6.5 },                       // blows up when shot, taking its friends along
  blob: { r: .7, pace: 1.3, home: 4 },                         // splits in two
  bit: { r: .34, pace: 3.4, home: 7 },
  shield: { r: .6, pace: .9, home: 3, heavy: true },
  brute: { r: 1, pace: .6, home: 3.5, heavy: true },
};
export const SMALL = 60;                                      // squads below this get no mercy: one horde can end them
export const TIER = 1.35, LOOKS = 5;                           // each tier of armour is this much tougher; tiers past LOOKS share the last look
export const TIER_NAMES = ['', 'Iron helmets', 'Steel plates', 'Gold guard', 'Spiked armor', 'Dark knights'];
export const tierName = t => t <= LOOKS ? TIER_NAMES[t] : `${TIER_NAMES[LOOKS]} +${t - LOOKS}`;
// The armour still on: it breaks off a tier at a time as health drops.
export const wearing = e => Math.min(LOOKS, Math.ceil((e.tier || 0) * e.hp / e.max - 1e-6));
// Tier 2.3 means mostly tier 2 with some tier 3 mixed in.
export const rollTier = (t, rand) => Math.floor(t) + (rand() < t % 1);

// Repeatable randomness: the same seed always gives the same level, on every phone.
export function seeded(seed) {
  let s = seed * 2654435761 | 0;
  const next = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  const r = { next, between: (a, b) => a + (b - a) * next(), int: (a, b) => Math.floor(a + (b - a + 1) * next()), pick: list => list[Math.floor(next() * list.length)], chance: p => next() < p };
  r.shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  r.sign = () => r.chance(.5) ? 1 : -1;
  return r;
}

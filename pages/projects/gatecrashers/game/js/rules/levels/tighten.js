// Closes up long empty stretches: walks the main road and pulls everything after a gap closer, without crowding a fork or hiding a horde behind a gate.
import { clearOf, lastGate } from './chunks.js';
const WAIT = 44;                         // metres of nothing before something must happen, about four seconds
const over = e => e.at + (e.split ? e.split.len : e.pieces ? Math.max(...e.pieces.map(p => p.d || 0)) : e.rockets ? 24 : 0);
const starts = e => e.at + (e.rockets ? 12 : 0);
export function tighten(layout) {
  let off = 0, busy = 0, last = 0, gate = -99, ended = -999; const out = [];
  for (const e of [...layout.events].sort((a, b) => a.at - b.at)) {
    const now = starts(e) - off, least = e.fork ? Math.max(gate + 26, ended + 80) : Math.max(ended + (e.gates || e.split ? 26 : 8), e.horde ? gate + clearOf(e) : 0) + starts(e) - e.at;
    off = Math.max(0, off + Math.max(0, now - Math.max(busy + WAIT, least)) - Math.max(0, least - now));      // and never past what must keep its distance
    const at = e.at - off, m = { ...e, at }; out.push(m);
    last = Math.max(last, e.fork ? 0 : over(m));
    if (e.fork) {
      ended = at + e.fork.len; busy = at + Math.min(...e.fork.roads.map(r => Math.max(...r.events.map(over)))); gate = Math.max(gate, ...e.fork.roads.map(r => at + lastGate(r.events, -99)));
    } else { busy = Math.max(busy, over(m)); gate = lastGate([m], gate); }
  }
  return { ...layout, events: out, length: Math.ceil(Math.min(layout.length - off, Math.max(last + 60, ended + 78))) };
}

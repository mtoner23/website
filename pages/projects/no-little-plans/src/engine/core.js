// Small helpers everything uses: maths, and dice that always roll the same.

const $ = i => document.getElementById(i);
const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, p) => a + (b - a) * p;
let seed = 840593448; // where the scenery's dice start. build() rolls its own from 7
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
};
const NO = 1e9;
const sin = Math.sin;

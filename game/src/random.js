// Sprout & Season — a tiny seeded random number generator (mulberry32).
// The game rolls weather with it, and the screenshot scenes pass a fixed
// seed so a staged garden looks the same on every machine.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rngRange(rng, low, high) {
  return low + rng() * (high - low);
}

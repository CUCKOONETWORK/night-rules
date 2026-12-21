// random.js — 种子随机数（mulberry32），保证每一局与截图可复现
export function createRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pickWithRng(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function rangeWithRng(rng, min, max) { return min + rng() * (max - min); }

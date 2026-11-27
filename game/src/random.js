// Deterministic seeded PRNG (mulberry32) so gameplay trials and screenshot scenes
// are 100% repeatable from any numeric seed.

export function createSeededRandom(seed) {
  let state = (seed | 0) ^ 0x6d2b79f5;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function jitterRange(random, min, max) {
  return min + random() * (max - min);
}

export function pickWeightedHazard(random, entries) {
  let total = 0;
  for (let i = 0; i < entries.length; i += 1) total += entries[i].weight;
  let roll = random() * total;
  for (let i = 0; i < entries.length; i += 1) {
    roll -= entries[i].weight;
    if (roll <= 0) return entries[i].kind;
  }
  return entries[entries.length - 1].kind;
}

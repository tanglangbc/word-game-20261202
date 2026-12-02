// A tiny seeded random generator, so ?seed=N always deals the same ladder.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seed from the page URL (?seed=N), defaulting to 1. */
export function seedFromUrl(url) {
  const n = Number(new URL(url).searchParams.get('seed'));
  return Number.isInteger(n) && n > 0 ? n : 1;
}

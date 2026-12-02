// The ladder itself: the four-letter words, their neighbours, the shortest
// path between two words, and dealing a fresh ladder from a seed.
import { WORDS } from './words.js';

/** Only the four-letter words play: the list also holds shorter and longer ones. */
export const FOUR = Object.keys(WORDS).filter((w) => w.length === 4);
const SET = new Set(FOUR);

/** The one-line meaning of a word, or '' when the list has none. */
export function gloss(word) {
  return WORDS[word] ?? '';
}

/** Is this a word the game accepts? */
export function isWord(word) {
  return SET.has(word);
}

/** How many letters differ between two words. */
export function distance(a, b) {
  let n = 0;
  for (let i = 0; i < 4; i += 1) if (a[i] !== b[i]) n += 1;
  return n;
}

/** Every word one letter away from `word`. */
export function neighbours(word) {
  const out = [];
  for (let i = 0; i < 4; i += 1) {
    for (let c = 97; c < 123; c += 1) {
      const next = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
      if (next !== word && SET.has(next)) out.push(next);
    }
  }
  return out;
}

/** The shortest ladder from `from` to `to`, as words, or null when none exists. */
export function shortestPath(from, to) {
  if (from === to) return [from];
  const prev = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const word = queue.shift();
    for (const next of neighbours(word)) {
      if (prev.has(next)) continue;
      prev.set(next, word);
      if (next === to) {
        const path = [to];
        let cur = to;
        while (prev.get(cur) !== null) {
          cur = prev.get(cur);
          path.unshift(cur);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/**
 * Deal a ladder from a random source: a start and target whose shortest path
 * is 4 to 6 rungs, so a round is short and always winnable.
 */
export function dealLadder(random) {
  for (let tries = 0; tries < 500; tries += 1) {
    const from = FOUR[Math.floor(random() * FOUR.length)];
    const to = FOUR[Math.floor(random() * FOUR.length)];
    if (from === to) continue;
    const path = shortestPath(from, to);
    if (path && path.length >= 5 && path.length <= 7) {
      return { from, to, par: path.length - 1, solution: path };
    }
  }
  // Fallback: a known-good ladder, so a round always exists.
  return { from: 'cold', to: 'warm', par: 5, solution: ['cold', 'fold', 'ford', 'form', 'farm', 'warm'] };
}

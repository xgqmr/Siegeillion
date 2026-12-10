// Picks the seven prompts of a game: 2 operator, 2 weapon, 1 gadget, 1 ability, 1 history.
import { PROMPTS, CATEGORIES } from './bank/index.mjs';

export const FIRST_DAY = '2026-12-09';

// Small seeded random generator, so every player gets the same daily puzzle.
function seeded(text) {
  let a = 2166136261;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function dailyPuzzle(date) {
  const day = Math.round((Date.parse(date) - Date.parse(FIRST_DAY)) / 86400000);
  // Each category walks its own shuffled deck, so nothing repeats until the deck runs out.
  const prompts = Object.entries(CATEGORIES).flatMap(([key, { perGame }]) => {
    const pool = PROMPTS.filter(p => p.category === key);
    const start = day * perGame;
    const cycle = Math.floor(start / pool.length);
    const deck = shuffle(pool, seeded(`${key}:${cycle}`));
    const offset = start - cycle * pool.length;
    return deck.slice(offset, offset + perGame);
  });
  return { date, dayNumber: day + 1, source: 'Siegeillion question bank', prompts: shuffle(prompts, seeded(date)) };
}

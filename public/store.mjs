// Everything the game remembers lives in one cookie on the player's own device:
//   stats     games played, streaks, best and total score, answers per rank, last 30 daily scores
//   today     today's prompts, answers and clock, so a reload carries on
//   settings  operator, drone, sound and the toggles
import { TIERS } from './rules.mjs';

export const COOKIE = 'sg';
const MAX_AGE = 400 * 24 * 60 * 60; // the longest browsers allow
export const RANK_KEYS = ['unranked', ...Object.keys(TIERS)];

const blank = () => ({ v: 1, p: 0, c: 0, b: 0, h: 0, t: 0, l: 0, r: RANK_KEYS.map(() => 0), d: [], g: null, o: {} });

// Encode only what a cookie cannot hold, to stay small.
export const encode = data => encodeURIComponent(JSON.stringify(data))
  .replace(/%5B/g, '[').replace(/%5D/g, ']').replace(/%7B/g, '{').replace(/%7D/g, '}').replace(/%3A/g, ':');
export function decode(text) {
  try {
    const data = JSON.parse(decodeURIComponent(text));
    return data?.v === 1 ? { ...blank(), ...data } : blank();
  } catch {
    return blank();
  }
}

// `jar` is document in the browser; tests pass a stand-in with a `cookie` property.
export function createStore(jar, { path = '/', secure = false } = {}) {
  const read = () => {
    const found = jar.cookie.split('; ').find(part => part.startsWith(COOKIE + '='));
    return found ? decode(found.slice(COOKIE.length + 1)) : blank();
  };
  const write = data => {
    jar.cookie = `${COOKIE}=${encode(data)}; Path=${path}; Max-Age=${MAX_AGE}; SameSite=Lax${secure ? '; Secure' : ''}`;
  };
  // Read, change, write: another tab may have saved something since we last looked.
  const update = change => {
    const data = read();
    change(data);
    write(data);
    return data;
  };
  return { read, update };
}

// Adds one finished daily game to the stats. `results` are the seven scored rounds.
export function recordGame(data, day, results) {
  if (data.l >= day) return;
  const score = results.reduce((sum, r) => sum + r.score, 0);
  data.c = data.l === day - 1 ? data.c + 1 : 1;
  data.l = day;
  data.p += 1;
  data.b = Math.max(data.b, data.c);
  data.h = Math.max(data.h, score);
  data.t += score;
  for (const r of results) data.r[RANK_KEYS.indexOf(r.tier || 'unranked')] += 1;
  data.d = [...data.d, [day, score]].slice(-30);
}

export function summary(data, today) {
  return {
    played: data.p,
    // a streak only survives if yesterday or today was played
    current: data.l >= today - 1 ? data.c : 0,
    bestStreak: data.b,
    best: data.h,
    average: data.p ? Math.round(data.t / data.p) : 0,
    ranks: RANK_KEYS.map((key, i) => [key, data.r[i] || 0]),
    recent: [...data.d].reverse(),
  };
}

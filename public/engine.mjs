// Runs a game in the browser: the clock, matching and scoring.
import { matchAnswer, etDate, resetAt, ROUND_MS, PREVIEW_MS, ROUNDS, TIERS } from './rules.mjs';
import { isOtherName, promptsById } from './bank/index.mjs';
import { dailyPuzzle, FIRST_DAY } from './deal.mjs';
import { recordGame } from './store.mjs';

export const dayNumber = date => Math.round((Date.parse(date) - Date.parse(FIRST_DAY)) / 86400000) + 1;

// progress = { a: [answer name or 0 per finished round], s: round start time or null, p: paused at or null }
// `load` and `save` decide where it lives.
export function createGame({ prompts, date, day, mode, label = '', load, save, now = Date.now }) {
  const resultsOf = progress => progress.a.map((name, round) => {
    const answer = name ? prompts[round].answers.find(a => a.answer === name) : null;
    return { round, answer: answer?.answer || null, tier: answer?.tier || null, score: answer ? TIERS[answer.tier].score : 0, quip: answer?.quip || null };
  });

  const view = () => {
    const progress = load();
    const results = resultsOf(progress);
    return {
      id: `${mode}:${day}`, mode, label, date, dayNumber: day, resetsAt: resetAt(date),
      prompts: prompts.map(({ id, text, category, hint, answerType, asOf, unverified }) => ({ id, text, category, hint, answerType, asOf, unverified })),
      round: results.length, roundStart: progress.s, pausedAt: progress.p || null,
      completed: results.length >= ROUNDS, results, score: results.reduce((sum, r) => sum + r.score, 0),
    };
  };

  return {
    view,
    answer(round, raw, { confirm = false, timeout = false, previewCorrection = true } = {}) {
      const progress = load();
      if (progress.p || progress.a.length >= ROUNDS || progress.s === null || round !== progress.a.length || now() < progress.s) {
        return { alreadyScored: true, state: view() };
      }
      const prompt = prompts[round];
      const text = String(raw || '').trim().slice(0, 256);
      const late = now() > progress.s + ROUND_MS;
      // a small grace period only for the clock's own submission
      const timely = !late || (timeout && now() <= progress.s + ROUND_MS + 1500);
      let match = text && timely ? matchAnswer(text, prompt.answers) : null;
      // a real name that is wrong for this prompt is not a typo of a right one
      if (match?.correction && isOtherName(text, prompt, match.answer)) match = null;
      if (!match && text && !late && !timeout) return { rejected: true, message: `“${text}”: doesn’t fit. try again` };
      if (match?.correction && !confirm && !late && !timeout && previewCorrection) return { correction: match.answer, original: text };

      progress.a = [...progress.a, match ? match.answer : 0];
      progress.s = null;
      save(progress, resultsOf(progress));
      const state = view();
      return { result: { ...state.results[round], rawAnswer: text || null }, state };
    },
    next() {
      const progress = load();
      if (!progress.p && progress.a.length < ROUNDS && progress.s === null) {
        progress.s = now() + PREVIEW_MS;
        save(progress, resultsOf(progress));
      }
      return view();
    },
    pause(paused) {
      const progress = load();
      if (paused && !progress.p && progress.s !== null && now() <= progress.s + ROUND_MS) progress.p = now();
      else if (!paused && progress.p) {
        progress.s += now() - progress.p;
        progress.p = null;
      } else return view();
      save(progress, resultsOf(progress));
      return view();
    },
    // every accepted answer, only once the game is over
    review() {
      if (!view().completed) return null;
      return prompts.map(p => ({ ...p, answers: p.answers.map(a => ({ ...a, score: TIERS[a.tier].score })).sort((a, b) => b.score - a.score || a.answer.localeCompare(b.answer)) }));
    },
  };
}

// Today's daily game, saved in the cookie. Returns null if it has not been started and `start` is false.
export function dailyGame(store, { now = Date.now, start = false } = {}) {
  const date = etDate(now());
  const day = dayNumber(date);
  let saved = store.read().g;
  if (saved && (saved.n !== day || !promptsById(saved.ids).every(Boolean))) saved = null;
  if (!saved) {
    if (!start) return null;
    saved = { n: day, ids: dailyPuzzle(date).prompts.map(p => p.id), a: [], s: now() + PREVIEW_MS, p: null };
    store.update(data => { data.g = saved; });
  }
  const { ids } = saved;
  return createGame({
    prompts: promptsById(ids), date, day, mode: 'daily', now,
    load: () => {
      const g = store.read().g;
      return g?.n === day ? { a: [...g.a], s: g.s, p: g.p } : { a: [...saved.a], s: saved.s, p: saved.p };
    },
    save: (progress, results) => {
      store.update(data => {
        data.g = { n: day, ids, ...progress };
        if (progress.a.length >= ROUNDS) recordGame(data, day, results);
      });
    },
  });
}

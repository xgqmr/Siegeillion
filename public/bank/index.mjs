// Builds the question bank in the shape the game server scores:
//   { id, category, text, hint?, answerType, asOf, unverified?, answers: [{ answer, tier, quip?, aliases? }] }
import { OPERATORS, ALIASES, FAME_ORDER } from './operators.mjs';
import { WEAPONS, STATS_VERIFIED, STATS_DATE } from './weapons.mjs';
import { GADGETS } from './gadgets.mjs';
import operator from './questions/operator.mjs';
import weaponQuestions from './questions/weapon.mjs';
import gadget from './questions/gadget.mjs';
import ability from './questions/ability.mjs';
import history from './questions/history.mjs';
import { BALRIGHT } from './balright.mjs';
import { bombSitePrompts, roomPrompts, ROOM_NAMES, ALL_ROOMS } from './map-questions.mjs';
import { TIERS, normalize } from '../rules.mjs';

// Seven question types, and every game asks one of each, so they all show up equally often.
export const CATEGORIES = {
  operator: { label: 'Operator', perGame: 1 },
  weapon: { label: 'Weapon', perGame: 1 },
  gadget: { label: 'Gadget', perGame: 1 },
  ability: { label: 'Ability', perGame: 1 },
  history: { label: 'History', perGame: 1 },
  bombsite: { label: 'Bomb Site', perGame: 1 },
  room: { label: 'Map Room', perGame: 1 },
};
const TIER_KEYS = ['copper', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'champion', 'legend'];

// Every name the game knows, with its nicknames, per answer type.
const NAMES = {
  operator: new Map(OPERATORS.map(name => [name, Object.keys(ALIASES).filter(a => ALIASES[a] === name)])),
  weapon: new Map(WEAPONS.map(w => [w.name, w.aliases])),
  gadget: new Map(GADGETS.map(g => [g.name, g.aliases])),
};

const entry = (answer, tier, quip, aliases) => ({ answer, tier, ...(quip ? { quip } : {}), ...(aliases?.length ? { aliases } : {}) });

function handQuestions({ category, answerType: fallbackType, asOf, questions }) {
  return questions.map((q, i) => {
    const answerType = q.answerType || fallbackType;
    const answers = TIER_KEYS.flatMap(tier => {
      const group = q[tier];
      if (!group) return [];
      const pairs = typeof group === 'string' ? group.split(',').map(n => [n.trim()]) : Object.entries(group);
      return pairs.map(([name, quip]) => entry(name, tier, quip, NAMES[answerType].get(name)));
    });
    return { id: `${category}-${i + 1}`, category, text: q.text, ...(q.hint ? { hint: q.hint } : {}), answerType, asOf, answers };
  });
}

// Weapon questions are rules over the stats table. Fame sets the rank: the better known half of
// each fame level gets the lower of its two ranks.
const FAME_RANKS = { 1: ['copper', 'bronze'], 2: ['silver', 'gold'], 3: ['platinum', 'emerald'], 4: ['diamond'], 5: ['champion'] };
function fameRank(weapon, matches) {
  const peers = matches.filter(w => w.fame === weapon.fame);
  const ranks = FAME_RANKS[weapon.fame];
  return ranks[Math.floor((peers.indexOf(weapon) * ranks.length) / peers.length)];
}
function weaponPrompts() {
  return weaponQuestions.map((q, i) => {
    const matches = WEAPONS.filter(w => (q.removed || !w.removed) && q.rule(w));
    const limit = matches.length >= 50 ? 2 : 1;
    let picks = Object.entries(q.legend).filter(([name]) => matches.some(w => w.name === name)).slice(0, limit);
    // If an updated table drops the chosen weapon, promote the most obscure match instead.
    if (!picks.length && matches.length) picks = [[[...matches].sort((a, b) => b.fame - a.fame)[0].name, 'The most obscure weapon that fits this one.']];
    const legend = new Map(picks);
    const answers = matches.map(w => entry(w.name, legend.has(w.name) ? 'legend' : fameRank(w, matches), legend.get(w.name), w.aliases));
    return { id: `weapon-${i + 1}`, category: 'weapon', text: q.text, ...(q.hint ? { hint: q.hint } : {}), answerType: 'weapon', asOf: STATS_DATE, ...(STATS_VERIFIED ? {} : { unverified: true }), answers };
  });
}

function addBalright(prompts) {
  for (const { question, answer, quip, aliases } of BALRIGHT) {
    const prompt = prompts.find(p => p.text === question);
    if (!prompt) throw new Error('Balright question not found: ' + question);
    prompt.answers = prompt.answers.filter(a => a.answer !== answer);
    prompt.answers.push(entry(answer, 'balright', quip, aliases || NAMES[prompt.answerType].get(answer)));
  }
  return prompts;
}

// Questions with four or fewer answers are left out of the game. They stay in the source files,
// so one comes back by itself if its answer list grows.
export const MIN_ANSWERS = 5;

export const PROMPTS = addBalright([
  ...handQuestions(operator), ...weaponPrompts(), ...handQuestions(gadget), ...handQuestions(ability), ...handQuestions(history),
  ...bombSitePrompts(), ...roomPrompts(),
]).filter(p => p.answers.length >= MIN_ANSWERS);
const BY_ID = new Map(PROMPTS.map(p => [p.id, p]));
export const promptsById = ids => ids.map(id => BY_ID.get(id));

// True when the typed text is exactly a different real name, so typo correction must not turn it into `matched`.
// (SMG-11 is one letter from SMG-12, but it is its own gun.)
export function isOtherName(raw, { answerType, map, answers = [] }, matched) {
  const key = normalize(raw);
  const same = names => names.some(n => normalize(n) === key);
  // A nickname of the matched answer is a fair correction.
  const own = answers.find(a => a.answer === matched);
  if (own && same([own.answer, ...(own.aliases || [])])) return false;
  // Rooms are only compared within the map being asked about.
  if (answerType === 'room') return (map ? ROOM_NAMES[map] : ALL_ROOMS).some(name => name !== matched && same([name]));
  return [...NAMES[answerType]].some(([name, aliases]) => name !== matched && same([name, ...aliases]));
}

export function validateBank(prompts = PROMPTS) {
  const errors = [];
  const check = (ok, message) => ok || errors.push(message);
  for (const key of Object.keys(CATEGORIES)) {
    const count = prompts.filter(p => p.category === key).length;
    check(count >= 5, `${key}: only ${count} questions`);
  }
  const rooms = new Set(ALL_ROOMS);
  check(new Set(prompts.map(p => p.text)).size === prompts.length, 'duplicate question text');
  const special = new Set(BALRIGHT.map(b => b.answer));
  for (const p of prompts) {
    const where = `${p.id} "${p.text}"`;
    const count = tier => p.answers.filter(a => a.tier === tier).length;
    check(new Set(p.answers.map(a => a.answer)).size === p.answers.length, `${where}: duplicate answer`);
    check(count('legend') >= 1 && count('legend') <= (p.answers.length >= 50 ? 2 : 1), `${where}: ${count('legend')} legend answers`);
    check(count('balright') <= 1, `${where}: too many balright answers`);
    check(p.answers.length >= MIN_ANSWERS, `${where}: only ${p.answers.length} answers`);
    for (const a of p.answers) {
      check(TIERS[a.tier], `${where}: unknown tier ${a.tier}`);
      check((p.answerType === 'room' ? rooms.has(a.answer) : NAMES[p.answerType].has(a.answer)) || (a.tier === 'balright' && special.has(a.answer)), `${where}: unknown name ${a.answer}`);
      check(!['legend', 'balright'].includes(a.tier) || a.quip, `${where}: ${a.answer} needs a quip`);
    }
  }
  check(BALRIGHT.length <= 12, 'Balright is meant to be rare');
  if (errors.length) throw new Error('Question bank is invalid:\n' + errors.join('\n'));
  return true;
}

export { FAME_ORDER, OPERATORS, WEAPONS, GADGETS };

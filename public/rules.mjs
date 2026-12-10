// Scoring, matching and date rules.
export const TIERS = {
  copper: { name: 'Copper', score: 10, walls: 1, emoji: '🟫', color: '#b5533c', blurb: 'The answer everyone blurts out.' },
  balright: { name: 'Balright', score: 15, walls: 1, emoji: '🤓', color: '#a3e635', blurb: 'Technically. Balright.' },
  bronze: { name: 'Bronze', score: 20, walls: 2, emoji: '🥉', color: '#d08a45', blurb: 'A very safe pick.' },
  silver: { name: 'Silver', score: 30, walls: 3, emoji: '⬜', color: '#c3ccd6', blurb: 'Solid.' },
  gold: { name: 'Gold', score: 40, walls: 4, emoji: '🟨', color: '#f2c14e', blurb: 'You know your roster.' },
  platinum: { name: 'Platinum', score: 50, walls: 5, emoji: '🟦', color: '#4fd1d9', blurb: 'Past the obvious ones.' },
  emerald: { name: 'Emerald', score: 60, walls: 6, emoji: '🟩', color: '#35d399', blurb: 'Not many would pull that.' },
  diamond: { name: 'Diamond', score: 70, walls: 7, emoji: '💎', color: '#9d8cff', blurb: 'Sharp memory.' },
  champion: { name: 'Champion', score: 80, walls: 8, emoji: '🟪', color: '#ff3d9a', blurb: 'Deep game knowledge.' },
  legend: { name: 'Legend Division', score: 100, walls: 10, emoji: '👑', color: '#ff4d4d', blurb: 'History buff. Ten walls.' },
};
export const UNRANKED = { name: 'Unranked', score: 0, walls: 0, emoji: '⬛', color: '#7b8494', blurb: 'Bonk.' };
export const BANDS = [
  { min: 0, max: 0, tier: null, name: 'Unranked', text: 'The wall won.' },
  { min: 10, max: 99, tier: 'copper', name: 'Copper', text: 'Everyone starts somewhere.' },
  { min: 100, max: 149, tier: 'bronze', name: 'Bronze', text: 'Warming up.' },
  { min: 150, max: 199, tier: 'silver', name: 'Silver', text: 'Holding your own.' },
  { min: 200, max: 249, tier: 'gold', name: 'Gold', text: 'You know your roster.' },
  { min: 250, max: 299, tier: 'platinum', name: 'Platinum', text: 'Past the common picks.' },
  { min: 300, max: 359, tier: 'emerald', name: 'Emerald', text: 'Properly good.' },
  { min: 360, max: 419, tier: 'diamond', name: 'Diamond', text: 'Sharp.' },
  { min: 420, max: 499, tier: 'champion', name: 'Champion', text: 'Serious Siege brain.' },
  { min: 500, max: 700, tier: 'legend', name: 'Legend Division', text: 'You were there for Black Ice.' },
];
export const ROUND_MS = 25000;
export const PREVIEW_MS = 3000;
export const ROUNDS = 7;
export const tierFor = key => TIERS[key] || UNRANKED;
export const wallsFor = results => results.reduce((sum, r) => sum + tierFor(r.tier).walls, 0);
export const bandFor = score => [...BANDS].reverse().find(b => score >= b.min) || BANDS[0];
export const normalize = value => String(value).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
export function etDate(now = Date.now()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
}
export function resetAt(date) {
  const next = new Date(date + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
  const day = next.toISOString().slice(0, 10);
  const probe = new Date(day + 'T04:00:00Z');
  return etDate(probe) === day ? probe.getTime() : Date.parse(day + 'T05:00:00Z');
}
export function distance(a, b, limit = Infinity) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...next) > limit) return limit + 1;
    row = next;
  }
  return row[b.length];
}
export function matchAnswer(input, answers) {
  const key = normalize(input);
  if (!key || key.length > 256) return null;
  const entries = answers.flatMap(a => [a.answer, ...(a.aliases || [])].map(word => ({ word, a, key: normalize(word) })));
  const exact = entries.find(e => e.key === key);
  if (exact) return { ...exact.a, correction: key !== normalize(exact.a.answer) };
  const allowance = key.length < 4 ? 0 : key.length < 8 ? 1 : 2;
  const candidates = entries.map(e => ({ ...e, d: distance(key, e.key, allowance) })).filter(e => e.d <= allowance).sort((a, b) => a.d - b.d);
  if (candidates.length && (!candidates[1] || candidates[0].d < candidates[1].d || candidates[0].a.answer === candidates[1].a.answer)) return { ...candidates[0].a, correction: true };
  return null;
}
export function shareText(day, results, { origin = '', label = '' } = {}) {
  const score = results.reduce((s, r) => s + r.score, 0);
  return [
    `Siegeillion ${label ? label + ' ' : ''}#${day}`,
    `${score}/700 · ${wallsFor(results)} walls`,
    results.map(r => tierFor(r.tier).emoji).join(''),
    ...(origin ? [origin] : []),
  ].join('\n');
}

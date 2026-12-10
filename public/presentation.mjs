import { tierFor } from './rules.mjs';

export const tierImage = (tier, cls = '') => tier ? `<img class="${cls}" src="assets/rank-${tier}.svg" alt="" width="24" height="24">` : '<span class="miss-icon"></span>';

// One bar per round: taller means rarer.
export function breachChart(results, escape) {
  return `<div class="breach-chart" role="img" aria-label="Score for each of the seven answers">${results.map((r, i) => `<div class="breach-column" title="Round ${i + 1}: ${escape(r.answer || 'miss')}, ${r.score} points" style="--height:${r.score || 4}%;--color:${tierFor(r.tier).color};--delay:${i * 90}ms"><div class="breach-bar">${tierImage(r.tier)}</div><span>${i + 1}</span></div>`).join('')}</div>`;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PROMPTS, CATEGORIES, validateBank, isOtherName } from '../public/bank/index.mjs';
import { dailyPuzzle, FIRST_DAY } from '../public/deal.mjs';
import { createStore, summary, encode, RANK_KEYS } from '../public/store.mjs';
import { createGame, dailyGame, dayNumber } from '../public/engine.mjs';
import { etDate, resetAt, matchAnswer, shareText, bandFor, TIERS, ROUNDS, ROUND_MS, PREVIEW_MS } from '../public/rules.mjs';
import { homePage, infoPage, adsTxt, robotsTxt, sitemapXml, INFO_PAGES } from '../src/html.mjs';
import { showAd } from '../public/ads.mjs';
import { ADS } from '../public/ads-config.mjs';
import { MAPS, ROOMS, drawRoomArt } from '../public/maps.mjs';
import { RUNNERS, POSES } from '../public/runners.mjs';

// A stand-in for document.cookie: keeps the last value written, as a browser would for one cookie.
function jar() {
  let value = '', last = '';
  return { get cookie() { return value; }, set cookie(text) { last = text; value = text.split(';')[0]; }, get written() { return last; } };
}
// A device with its own cookie and a clock the test controls.
function device(start = '2026-12-12T17:00:00Z') {
  const cookies = jar();
  let time = Date.parse(start);
  const now = () => time;
  const store = createStore(cookies, { path: '/Siegeillion/', secure: true });
  return { cookies, store, now, wait: ms => { time += ms; }, game: (begin = true) => dailyGame(store, { now, start: begin }) };
}
// Plays the rest of today's game with the given rank (or a timeout for null).
function finish(d, tier = 'legend') {
  const game = d.game();
  while (!game.view().completed) {
    const { round } = game.next();
    d.wait(PREVIEW_MS + 10);
    const prompt = PROMPTS.find(p => p.id === game.view().prompts[round].id);
    const answer = tier && (prompt.answers.find(a => a.tier === tier) || prompt.answers.find(a => a.tier === 'legend')).answer;
    if (!answer) d.wait(ROUND_MS + 10);
    game.answer(round, answer || '', { timeout: !answer, confirm: true });
  }
  return game;
}
const prompt = text => PROMPTS.find(p => p.text === text);
const byId = id => PROMPTS.find(p => p.id === id);
const mix = prompts => prompts.map(p => p.category).sort().join();
const EXPECTED_MIX = ['ability', 'bombsite', 'gadget', 'history', 'operator', 'room', 'weapon'].join();

test('New York reset follows DST rather than device midnight', () => {
  assert.equal(etDate(Date.parse('2026-10-17T03:59:59Z')), '2026-10-16');
  assert.equal(etDate(Date.parse('2026-10-17T04:00:00Z')), '2026-10-17');
  assert.equal(new Date(resetAt('2026-10-17')).toISOString(), '2026-10-18T04:00:00.000Z');
  assert.equal(new Date(resetAt('2026-12-17')).toISOString(), '2026-12-18T05:00:00.000Z');
});

test('the bank is valid, with seven question types dealt one each', () => {
  assert.ok(PROMPTS.every(p => p.answers.length >= 5), 'no question with four or fewer answers');
  assert.ok(validateBank());
  assert.equal(Object.keys(CATEGORIES).length, ROUNDS);
  assert.ok(Object.values(CATEGORIES).every(c => c.perGame === 1));
  assert.equal(PROMPTS.filter(p => p.category === 'room').length, 15, 'one per ranked map');
  const balright = PROMPTS.flatMap(p => p.answers.filter(a => a.tier === 'balright'));
  assert.ok(balright.length > 0 && balright.length <= 12);
  assert.ok(balright.every(a => a.quip));
});

test('matching handles accents, nicknames and typos', () => {
  const speed = prompt('Name a 3-speed operator').answers;
  assert.deepEqual([matchAnswer('jager', speed).answer, matchAnswer('jager', speed).correction], ['Jäger', false]);
  assert.equal(matchAnswer('jagr', speed).correction, true);
  const americas = prompt('Name an operator born in the Americas').answers;
  assert.equal(matchAnswer('valk', americas).answer, 'Valkyrie');
  assert.equal(matchAnswer('valk', americas).correction, true);
  assert.equal(matchAnswer('xyz', speed), null);
  assert.equal(matchAnswer('nokk', prompt('Name a 2-speed attacker with a shotgun primary').answers).correction, false);
});

test('a real name that is wrong is never "corrected" into a right one', () => {
  const weapon = { answerType: 'weapon' }, operator = { answerType: 'operator' };
  assert.equal(isOtherName('SMG-11', weapon, 'SMG-12'), true);
  assert.equal(isOtherName('smg12', weapon, 'SMG-12'), false);
  assert.equal(isOtherName('valk', operator, 'Valkyrie'), false);
  assert.equal(isOtherName('jagr', operator, 'Jäger'), false);
});

test('the daily deal is the same for everyone, keeps the mix and does not repeat within a deck', () => {
  const day = n => new Date(Date.parse(FIRST_DAY) + n * 86400000).toISOString().slice(0, 10);
  assert.deepEqual(dailyPuzzle(day(3)), dailyPuzzle(day(3)));
  assert.equal(dailyPuzzle(FIRST_DAY).dayNumber, 1);
  const seen = new Set();
  // nothing repeats until the smallest deck is used up
  const smallest = Math.min(...Object.keys(CATEGORIES).map(key => PROMPTS.filter(p => p.category === key).length));
  for (let n = 0; n < smallest; n++) {
    const { prompts } = dailyPuzzle(day(n));
    assert.equal(mix(prompts), EXPECTED_MIX);
    for (const p of prompts) { assert.ok(!seen.has(p.id), p.id + ' repeated'); seen.add(p.id); }
  }
  assert.equal(mix(dailyPuzzle(day(-5)).prompts), EXPECTED_MIX);
});

test('seven legend answers score 700; a round cannot be answered twice', () => {
  const d = device();
  const game = d.game();
  const first = game.view();
  assert.equal(first.prompts.length, ROUNDS);
  assert.ok(first.prompts.every(p => !p.answers), 'the screen gets no answers before the end');
  assert.equal(game.review(), null);
  d.wait(PREVIEW_MS + 10);
  assert.equal(game.answer(0, 'zzzzzzzzzz').rejected, true);
  const answer = byId(first.prompts[0].id).answers.find(a => a.tier === 'legend').answer;
  assert.equal(game.answer(0, answer).result.score, 100);
  assert.equal(game.answer(0, answer).alreadyScored, true);
  finish(d);
  assert.equal(game.view().score, 700);
  assert.equal(game.review().length, ROUNDS);
});

test('a nickname asks for confirmation before it scores', () => {
  const d = device();
  const game = d.game();
  d.wait(PREVIEW_MS + 10);
  const answer = byId(game.view().prompts[0].id).answers.find(a => a.aliases?.length);
  if (!answer) return;
  assert.equal(game.answer(0, answer.aliases[0]).correction, answer.answer);
  assert.equal(game.answer(0, answer.answer, { confirm: true }).result.answer, answer.answer);
});

test('late answers score nothing, even after reloading or pausing too late', () => {
  const d = device();
  const game = d.game();
  const answer = byId(game.view().prompts[0].id).answers[0].answer;
  d.wait(PREVIEW_MS + ROUND_MS + 5000);
  assert.equal(game.pause(true).pausedAt, null);
  const reloaded = d.game(false);
  const late = reloaded.answer(0, answer, { timeout: true, confirm: true });
  assert.equal(late.result.score, 0);
  assert.equal(late.state.round, 1);
});

test('a reload carries on where it was, and pausing stops the clock', () => {
  const d = device();
  assert.equal(d.game(false), null, 'nothing to resume before starting');
  const game = d.game();
  const began = game.view().roundStart;
  d.wait(PREVIEW_MS + 4000);
  assert.ok(game.pause(true).pausedAt);
  d.wait(60000);
  const reloaded = d.game(false);
  assert.equal(reloaded.pause(false).roundStart, began + 60000);
  assert.deepEqual(reloaded.view().prompts, game.view().prompts);
});

test('stats and streaks come back from the cookie', () => {
  const d = device();
  finish(d);
  const today = () => dayNumber(etDate(d.now()));
  let s = summary(d.store.read(), today());
  assert.deepEqual([s.played, s.current, s.best, s.average], [1, 1, 700, 700]);
  assert.equal(finish(d).view().score, 700, 'one game a day: the finished one is shown again');
  assert.equal(summary(d.store.read(), today()).played, 1);

  d.wait(24 * 3600 * 1000);
  finish(d, null);
  s = summary(d.store.read(), today());
  assert.deepEqual([s.played, s.current, s.bestStreak, s.average], [2, 2, 2, 350]);
  assert.equal(s.ranks.find(([key]) => key === 'unranked')[1], 7);
  assert.equal(s.recent.length, 2);

  d.wait(3 * 24 * 3600 * 1000);
  assert.equal(summary(d.store.read(), today()).current, 0, 'a missed day ends the streak');
  finish(d);
  assert.equal(summary(d.store.read(), today()).current, 1);
});

test('the cookie stays small and is scoped to the site', () => {
  const d = device();
  for (let n = 0; n < 40; n++) { finish(d); d.wait(24 * 3600 * 1000); }
  d.store.update(data => { data.o = { runner: 'blackbeard', buddy: 'drone-champion', lowPower: true, colorblind: true, corrections: false, clearRejected: true, shareLink: false, muted: true }; });
  assert.equal(d.store.read().d.length, 30);
  // worst case: the longest possible names in every slot
  const longest = Math.max(...PROMPTS.flatMap(p => p.answers.map(a => a.answer.length)));
  const data = d.store.read();
  data.g = { n: 9999, ids: Array(7).fill('bombsite-60'), a: Array(7).fill('x'.repeat(longest)), s: Date.now(), p: Date.now() };
  data.r = RANK_KEYS.map(() => 99999);
  assert.ok(encode(data).length < 3000, `cookie is ${encode(data).length} bytes`);
  assert.match(d.cookies.written, /Path=\/Siegeillion\/; Max-Age=34560000; SameSite=Lax; Secure$/);
});

test('a damaged cookie is ignored rather than breaking the game', () => {
  const cookies = jar();
  cookies.cookie = 'sg=%7Bnot-json';
  assert.equal(createStore(cookies).read().p, 0);
});

test('a game from any seven prompts leaves the cookie alone', () => {
  const d = device();
  let progress = { a: [], s: null, p: null };
  const prompts = dailyPuzzle(FIRST_DAY).prompts;
  const game = createGame({ prompts, date: FIRST_DAY, day: 1, mode: 'custom', now: d.now, load: () => ({ ...progress, a: [...progress.a] }), save: value => { progress = value; } });
  for (let round = 0; round < ROUNDS; round++) {
    game.next();
    d.wait(PREVIEW_MS + 10);
    game.answer(round, prompts[round].answers[0].answer, { confirm: true });
  }
  assert.equal(game.view().completed, true);
  assert.equal(d.cookies.cookie, '');
});

test('every rank scores 10 more than the last and Legend is 100', () => {
  const ladder = ['copper', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'champion', 'legend'];
  assert.deepEqual(ladder.map(t => TIERS[t].score), [10, 20, 30, 40, 50, 60, 70, 80, 100]);
  assert.equal(TIERS.balright.score, 15);
  for (const t of ladder) assert.ok(PROMPTS.some(p => p.answers.some(a => a.tier === t)), t + ' unused');
});

test('rooms start in unranked maps and move into ranked ones', () => {
  const ranked = MAPS.map(m => !!m.ranked);
  const firstRanked = ranked.indexOf(true);
  assert.ok(firstRanked > 0);
  assert.ok(ranked.slice(firstRanked).every(Boolean));
});

test('the route has a room for every wall a game can break, two or three per map', () => {
  assert.equal(ROOMS.length, ROUNDS * TIERS.legend.walls + 1);
  assert.equal(new Set(MAPS.map(m => m.name)).size, 27);
  assert.ok(MAPS.every(m => m.rooms.length === 2 || m.rooms.length === 3));
  const looks = ROOMS.map(r => `${r.map.name}:${JSON.stringify(r.props)}`);
  assert.equal(new Set(looks).size, ROOMS.length, 'every room looks different');
  // every room draws without a missing prop
  for (const r of ROOMS) drawRoomArt(r, () => {}, () => {});
});

test('bomb site and room questions accept either half of a site and common shorthand', () => {
  const upstairs = prompt('Name a 2nd floor bomb site room on any ranked map');
  assert.equal(matchAnswer('ceo', upstairs.answers).answer, 'CEO Office');
  assert.equal(matchAnswer('executive lounge', upstairs.answers).correction, false);
  assert.equal(isOtherName('ceo', upstairs, 'CEO Office'), false);
  assert.ok(prompt('Name a room on Kafe Dostoyevsky').answers.length > 15);
  for (const p of PROMPTS.filter(p => p.answerType === 'room')) assert.ok(p.unverified, p.text);
});

test('there are bomb site questions for one floor or for one map', () => {
  const texts = PROMPTS.filter(p => p.category === 'bombsite').map(p => p.text);
  for (const floor of ['basement', '1st floor', '2nd floor']) assert.ok(texts.includes(`Name a ${floor} bomb site room on any ranked map`));
  assert.equal(texts.filter(t => /^Name a bomb site room on [A-Z]/.test(t)).length, 15, 'one per ranked map');
});

test('every selectable operator has all of its sprites', () => {
  for (const runner of Object.keys(RUNNERS)) {
    assert.ok(homePage().includes(`data-runner="${runner}"`));
    for (const pose of POSES) assert.ok(existsSync(new URL(`../public/assets/${runner}-${pose}.svg`, import.meta.url)), `${runner}-${pose}`);
  }
});

test('share text and ranks', () => {
  const results = [{ tier: 'legend', score: 100 }, { tier: null, score: 0 }, { tier: 'balright', score: 15 }];
  assert.equal(shareText(4, results), 'Siegeillion #4\n115/700 · 11 walls\n👑⬛🤓');
  assert.equal(bandFor(0).name, 'Unranked');
  assert.equal(bandFor(700).name, 'Legend Division');
});

test('ads: the real script is only in the published build, and ads.txt names the publisher', () => {
  assert.equal(adsTxt(), 'google.com, pub-9396945152098474, DIRECT, f08c47fec0942fa0\n');
  for (const page of [options => homePage(options), options => infoPage('privacy.html', options)]) {
    assert.ok(page({ live: true }).includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9396945152098474'));
    assert.ok(!page({}).includes('googlesyndication'));
    assert.ok(page({ live: true }).includes('name="google-adsense-account"'));
    assert.ok(!page({ live: true }).includes('ads-preview'));
  }
});

test('an ad slot with no number shows nothing on the published site', () => {
  const saved = ADS.slots.side;
  ADS.slots.side = '';
  let touched = false;
  assert.equal(showAd({ replaceChildren: () => { touched = true; } }, 'side', [160, 600], { preview: false }), false);
  assert.equal(touched, false);
  ADS.slots.side = saved;
});

test('there is no ad space on the start screen, and side ads are not pinned', () => {
  assert.ok(!/ad-lobby|ad-slot/.test(homePage()));
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
  assert.ok(!/ad-lobby|has-lobby-ad/.test(css));
  assert.ok(!/\.ad-[a-z]+\{[^}]*position:(fixed|sticky)/.test(css));
});

test('the guide and FAQ are substantial, linked and match the game', () => {
  const words = html => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const guide = infoPage('guide.html'), faq = infoPage('faq.html');
  assert.ok(words(guide) > 900, `guide has ${words(guide)} words`);
  assert.ok(words(faq) > 500, `faq has ${words(faq)} words`);
  for (const page of [guide, faq]) assert.ok(!/practice|undefined|NaN|\[object/i.test(page));
  for (const t of Object.values(TIERS)) assert.ok(guide.includes(`<td>${t.name}</td><td>${t.score}</td><td>${t.walls}</td>`), t.name);
  for (const r of Object.values(RUNNERS)) assert.ok(guide.includes(r.name));
  // every example question in the guide really is in the game
  for (const [, text] of guide.matchAll(/<li>(Name [^<]+)<\/li>/g)) assert.ok(PROMPTS.some(p => p.text === text), text);
  for (const page of INFO_PAGES) assert.ok(homePage().includes(`href="${page}"`), page);
});

test('robots.txt allows crawling and the sitemap lists every page', () => {
  assert.match(robotsTxt(), /User-agent: \*\nAllow: \/\n/);
  assert.ok(robotsTxt().includes('Sitemap: https://siegeillion.com/sitemap.xml'));
  for (const page of ['', ...INFO_PAGES]) assert.ok(sitemapXml().includes(`<loc>https://siegeillion.com/${page}</loc>`), page);
  assert.equal(sitemapXml().match(/<url>/g).length, INFO_PAGES.length + 1);
});

test('players can find the contact address', () => {
  for (const page of ['about.html', 'privacy.html', 'faq.html']) assert.ok(infoPage(page).includes('href="mailto:contact@siegeillion.com"'), page);
});

test('pages work from a subfolder, with no server, trackers or support links', () => {
  const pages = [homePage(), infoPage('about.html'), infoPage('privacy.html')].join('');
  assert.ok(pages.includes('Not affiliated with Ubisoft'));
  assert.ok(!/(src|href)="\/(?!\/)/.test(pages), 'no root-absolute paths');
  assert.ok(!/practice|report a bug|github\.com|suggestion|data-rating|plausible|googletagmanager/i.test(pages));
  for (const file of ['app.mjs', 'breach.mjs', 'presentation.mjs', 'style.css']) {
    const text = readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8');
    assert.ok(!/['"`(]\/(assets|api)\//.test(text), file);
    assert.ok(!/localStorage|fetch\(/.test(text), file);
  }
});

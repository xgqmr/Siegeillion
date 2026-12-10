// Plays the built game in Google Chrome. Start `npm run dev` first. Screenshots go to output/.
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { PROMPTS } from '../public/bank/index.mjs';

const BASE = process.env.BASE_URL || 'http://localhost:3051/';
await mkdir('output', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

async function watch(context) {
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  page.on('request', r => { if (r.url().includes('/api/')) errors.push('server call: ' + r.url()); });
  await page.goto(BASE);
  return page;
}
const open = async (width, height) => watch(await browser.newContext({ viewport: { width, height } }));
const cookie = async page => (await page.context().cookies()).find(c => c.name === 'sg');
const shot = (page, name) => page.screenshot({ path: `output/${name}.png` });
const phase = (page, name, timeout = 15000) => page.waitForFunction(n => document.body.dataset.phase === n, name, { timeout });
const currentPrompt = async page => {
  const text = await page.textContent('#prompt-text');
  return PROMPTS.find(p => p.text === text);
};
const pick = (prompt, tier) => (prompt.answers.find(a => a.tier === tier) || prompt.answers.find(a => a.tier === 'legend')).answer;
async function ready(page) {
  await phase(page, 'answering');
  await page.waitForSelector('#answer:enabled');
  return currentPrompt(page);
}

// Daily game on a desktop screen.
const page = await open(1280, 800);
await page.waitForFunction(() => document.getElementById('day-number').textContent !== 'OP …');
assert.equal(await page.textContent('#lobby-stats'), '', 'a new player has no stats yet');
await shot(page, '1-lobby');
await page.click('#start-btn');
const first = await ready(page);
await shot(page, '2-prompt');

await page.fill('#answer', 'zzzzzzzz');
await page.press('#answer', 'Enter');
await page.waitForFunction(() => document.getElementById('answer-status').textContent.includes('doesn’t fit'));

const withAlias = first.answers.find(a => a.aliases?.length);
const typo = withAlias ? withAlias.aliases[0] : first.answers.find(a => a.answer.length >= 6).answer.slice(0, -1);
await page.fill('#answer', typo);
await page.press('#answer', 'Enter');
await page.waitForSelector('.answer-status.correction');
assert.notEqual(await page.inputValue('#answer'), typo, 'correction should fill the box');
await shot(page, '3-correction');
await page.press('#answer', 'Enter'); // confirm
await phase(page, 'breach');
await phase(page, 'landed');
await page.waitForTimeout(1200);
assert.equal(await page.evaluate(() => document.body.dataset.phase), 'landed', 'must wait for Continue');
await shot(page, '4-landed');

// Reload resumes the same game on the result screen.
await page.reload();
await phase(page, 'landed');
await page.waitForTimeout(500);
await page.keyboard.press('Enter');

// Reload in the middle of a round: same question, and the clock keeps running.
await ready(page);
const question = await page.textContent('#prompt-text');
const score = await page.textContent('#score');
await page.waitForTimeout(3000);
await page.reload();
await ready(page);
assert.equal(await page.textContent('#prompt-text'), question);
assert.equal(await page.textContent('#score'), score);
assert.ok(Number(await page.textContent('#timer-number')) <= 22, 'clock did not restart');

for (let round = 1; round < 7; round++) {
  const prompt = await ready(page);
  if (round === 1) {
    // Let the clock run out.
    await phase(page, 'landed', 40000);
    assert.equal(await page.textContent('#land-tier'), 'UNRANKED');
    await shot(page, '5-timeout');
  } else {
    await page.fill('#answer', pick(prompt, 'legend'));
    const scoreBefore = await page.textContent('#score');
    await page.press('#answer', 'Enter');
    await phase(page, 'breach');
    assert.equal(await page.textContent('#score'), scoreBefore, 'score must stay hidden until Oryx stops');
    if (round === 2) { await page.waitForTimeout(900); await shot(page, '6-breach-mid'); }
    await phase(page, 'landed');
    if (round === 2) await shot(page, '7-legend');
    await page.waitForTimeout(400);
  }
  await page.click('#next-btn');
}
await phase(page, 'done');
await page.waitForTimeout(1300);
await shot(page, '8-results');
assert.equal(await page.locator('.review-toggle').count(), 7);
await page.locator('.review-toggle').nth(2).click();
await page.waitForSelector('.review-list li');
await page.locator('.review-list').first().scrollIntoViewIfNeeded();
await shot(page, '9-review');
await page.reload();
await phase(page, 'done');
const saved = await cookie(page);
assert.ok(saved && saved.path === '/' && saved.value.length < 4000);
assert.ok(saved.expires - Date.now() / 1000 > 300 * 86400, 'cookie lasts');
assert.equal(await page.evaluate(() => localStorage.length), 0, 'nothing in local storage');

// Close the tab and come back: the cookie brings the stats.
const context = page.context();
await page.close();
const again = await watch(context);
await phase(again, 'done');
const played = () => again.locator('.stats-grid strong').nth(1).textContent();
assert.equal(await played(), '1');
await again.click('#results [data-action="logbook"]');
await shot(again, '10-record');

// The next day: a fresh game, and yesterday still on record.
const state = await context.storageState();
const tomorrow = await browser.newContext({ storageState: state, viewport: { width: 390, height: 760 } });
await tomorrow.addInitScript(() => { const real = Date.now; Date.now = () => real() + 86400000; });
const next = await watch(tomorrow);
await phase(next, 'intro');
assert.match(await next.textContent('#lobby-stats'), /streak 1 · played 1/);
await shot(next, 'p0-returning');
await next.click('#start-btn');
for (let round = 0; round < 7; round++) {
  const prompt = await ready(next);
  await next.fill('#answer', pick(prompt, 'copper'));
  await next.press('#answer', 'Enter');
  // some answers ask to be confirmed
  await next.waitForTimeout(150);
  if (await next.evaluate(() => document.body.dataset.phase === 'answering')) await next.press('#answer', 'Enter');
  await phase(next, 'landed');
  await next.waitForTimeout(350);
  await next.click('#next-btn');
}
await phase(next, 'done');
assert.equal(await next.locator('.stats-grid strong').nth(0).textContent(), '2', 'streak grows');

// Practice exists only in a build made on this computer, and never touches the stats.
const phone = await open(390, 760);
await shot(phone, 'p1-lobby');
if (await phone.locator('#practice-btn').count()) {
  await phone.click('#practice-btn');
  await ready(phone);
  const one = await phone.textContent('#prompt-text');
  await shot(phone, 'p2-prompt');
  const prompt = await currentPrompt(phone);
  await phone.fill('#answer', pick(prompt, 'legend'));
  await phone.press('#answer', 'Enter');
  await phase(phone, 'landed');
  await shot(phone, 'p3-legend');
  assert.equal(await cookie(phone), undefined, 'practice leaves no stats');
  const seen = new Set([one]);
  for (let i = 0; i < 3; i++) {
    await phone.reload();
    await phone.click('#practice-btn');
    await ready(phone);
    seen.add(await phone.textContent('#prompt-text'));
  }
  assert.ok(seen.size > 1, 'practice prompts should vary');
  console.log('practice checked');
}

// Ads: results screen only, scrolling with the page and clear of the content.
const adCount = p => p.locator('.ad-unit').count();
for (const [width, height, label] of [[1440, 900, 'wide'], [1100, 800, 'mid'], [390, 760, 'narrow']]) {
  const p = await open(width, height);
  await p.waitForTimeout(500);
  assert.equal(await adCount(p), 0, `${label}: no ad on the start screen`);
  await shot(p, `ad-${label}-lobby`);
  await p.click('#start-btn');
  for (let round = 0; round < 7; round++) {
    const prompt = await ready(p);
    assert.equal(await adCount(p), 0, `${label}: no ads while answering`);
    await p.fill('#answer', pick(prompt, 'legend'));
    await p.press('#answer', 'Enter');
    await p.waitForTimeout(150);
    if (await p.evaluate(() => document.body.dataset.phase === 'answering')) await p.press('#answer', 'Enter');
    await phase(p, 'landed');
    assert.equal(await adCount(p), 0, `${label}: no ads on the result of a round`);
    await p.waitForTimeout(350);
    await p.click('#next-btn');
  }
  await phase(p, 'done');
  await p.waitForTimeout(900);
  await shot(p, `ad-${label}-results`);
  if (width >= 1080) {
    assert.equal(await p.locator('.ad-side .ad-unit').count(), 2, `${label}: side ads`);
    const boxes = () => Promise.all(['#ad-left', '#ad-right', '.answer-review'].map(s => p.locator(s).boundingBox()));
    const [left, right, column] = await boxes();
    assert.ok(left.x >= 56 && right.x + right.width <= width, `${label}: side ads on screen and clear of the menu button`);
    assert.ok(column.x - (left.x + left.width) >= 59 && right.x - (column.x + column.width) >= 40, `${label}: gap to the content ${column.x - left.x - left.width} / ${right.x - column.x - column.width}`);
    await p.evaluate(() => { document.getElementById('results').scrollTop = 400; });
    await p.waitForTimeout(200);
    const [leftAfter] = await boxes();
    assert.ok(Math.abs(left.y - leftAfter.y - 400) < 2, `${label}: side ads scroll with the page`);
    await shot(p, `ad-${label}-scrolled`);
  } else {
    assert.equal(await p.locator('#ad-inline .ad-unit').count(), 1, `${label}: inline ad`);
    await p.locator('#ad-inline').scrollIntoViewIfNeeded();
    await shot(p, `ad-${label}-inline`);
  }
  // Choosing the daily game again keeps the same ads instead of asking for new ones.
  await p.evaluate(() => { for (const unit of document.querySelectorAll('.ad-unit')) unit.dataset.first = '1'; });
  const before = await adCount(p);
  await p.click('#menu-btn');
  await p.click('#menu-dialog [data-action="daily"]');
  await p.waitForTimeout(500);
  assert.equal(await adCount(p), before);
  assert.equal(await p.locator('.ad-unit[data-first]').count(), before, `${label}: ads were requested again`);
  await p.context().close();
}

// Picking a character on the lobby sticks after a reload.
const picker = await open(390, 760);
await picker.locator('#hero [data-runner="sledge"]').click();
await picker.reload();
assert.equal(await picker.locator('#hero [data-runner="sledge"]').getAttribute('aria-pressed'), 'true');
await shot(picker, 'p4-picker');

// Every rank's animation for every character, mid-way and finished.
const others = ['sledge', 'buck', 'aruni', 'ram', 'blackbeard', 'ash'].map(name => [1280, 800, name, name]);
for (const [width, height, label, runner] of [[1280, 800, 'desk', 'oryx'], ...others, [390, 760, 'phone', 'oryx']]) {
  const stage = await open(width, height);
  await stage.evaluate(async () => {
    const { Breach } = await import(new URL('breach.mjs', location.href).href);
    const canvas = document.createElement('canvas');
    canvas.id = 'demo';
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99;image-rendering:pixelated';
    document.body.append(canvas);
    window.demo = new Breach(canvas);
    window.walls = 0;
    window.demo.onWall = n => { window.walls = Math.max(window.walls, n); };
  });
  await stage.evaluate(name => window.demo.setRunner(name), runner);
  await stage.waitForTimeout(600);
  const expected = { copper: 1, balright: 1, bronze: 2, silver: 3, gold: 4, platinum: 5, emerald: 6, diamond: 7, champion: 8, legend: 10, miss: 0 };
  // Oryx covers every rank; the others cover one wall, a full run and a miss.
  const tiers = runner === 'oryx' ? Object.entries(expected) : ['copper', 'legend', 'miss'].map(t => [t, expected[t]]);
  for (const [tier, walls] of tiers) {
    await stage.evaluate(t => { window.walls = 0; window.done = window.demo.play(t === 'miss' ? null : t); }, tier);
    // Catch the moment the first wall is hit, then the finished pose.
    await stage.waitForFunction(() => window.demo.hit);
    await shot(stage, `${label}-${tier}-mid`);
    await stage.evaluate(() => window.done);
    await stage.waitForTimeout(500);
    await shot(stage, `${label}-${tier}-end`);
    assert.equal(await stage.evaluate(() => window.walls), walls, `${tier} walls`);
    assert.equal(await stage.evaluate(() => window.demo.walls.filter(w => w.broken).length), walls, `${tier} broken`);
    // An unbroken wall is always left standing ahead of him.
    assert.ok(await stage.evaluate(() => window.demo.walls.some(w => !w.broken && w.x > window.demo.x)), `${tier} wall ahead`);
    // The next round starts exactly where this run stopped.
    if (walls) {
      const [stopped, resumed] = await stage.evaluate(n => { const a = window.demo.x; window.demo.idle(n); return [a, window.demo.x]; }, walls);
      assert.ok(Math.abs(stopped - resumed) < 1, `${tier} carries over: ${stopped} vs ${resumed}`);
    }
  }
}
await browser.close();
assert.deepEqual(errors, []);
console.log('BROWSER CHECKS PASSED');

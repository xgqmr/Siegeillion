import { TIERS, BANDS, ROUND_MS, bandFor, shareText, etDate, tierFor, wallsFor } from './rules.mjs';
import { Breach, RUNNERS } from './breach.mjs';
import { Sound } from './sound.mjs';
import { tierImage, breachChart } from './presentation.mjs';
import { createStore, summary, RANK_KEYS } from './store.mjs';
import { createGame, dailyGame, dayNumber } from './engine.mjs';
import { showAd, clearAds } from './ads.mjs';

const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const folder = new URL('.', location.href).pathname;
const store = createStore(document, { path: folder, secure: location.protocol === 'https:' });
const settings = { lowPower: false, colorblind: false, corrections: true, clearRejected: false, shareLink: true, buddy: 'drone', runner: 'oryx', ...store.read().o };
const saveSettings = () => store.update(data => { data.o = { ...settings }; });
const stats = () => summary(store.read(), dayNumber(etDate()));
const scene = new Breach($('scene'));
const sound = new Sound();
scene.onWall = count => { sound.event(count ? RUNNERS[scene.runner].sound : 'bonk'); $('wall-count').textContent = count ? `WALL ${count}` : 'BONK'; };

let engine = null; // the game being played
let game = null, phase = 'intro', busy = false, autoSent = false, correction = null, lastTick = -1;
let review = null, paused = false, landedAt = 0;
let hiddenRound = null; // the answer Oryx is still running for
const total = () => (game?.results || []).reduce((s, r) => s + r.score, 0);
// How many walls were down before a round, which is the room that round starts in.
const wallsBefore = round => wallsFor((game?.results || []).filter(r => r.round < round));

const buddies = [
  { id: 'drone', name: 'Recon Drone', streak: 0 },
  { id: 'drone-emerald', name: 'Emerald Drone', streak: 5 },
  { id: 'drone-champion', name: 'Champion Drone', streak: 14 },
  { id: 'drone-legend', name: 'Legend Drone', streak: 30 },
  { id: 'drone-gold', name: 'Gold Drone', streak: 45 },
];

function setPhase(value) {
  phase = value;
  document.body.dataset.phase = value;
  if (value !== 'answering') document.body.classList.remove('timer-hot');
  $('hero').hidden = value !== 'intro';
  $('intro').hidden = value !== 'intro';
  $('prompt-card').hidden = !['preview', 'answering'].includes(value);
  $('answer-dock').hidden = value !== 'answering';
  $('preview-label').hidden = value !== 'preview';
  $('breach-label').hidden = value !== 'breach';
  $('landing').hidden = value !== 'landed';
  $('next-wrap').hidden = value !== 'landed';
  $('results').hidden = value !== 'done';
  // ads belong to the start and results screens only: take them out before anything else happens
  if (value !== 'intro') hideLobbyAd();
  if (value !== 'done') clearAds($('ad-left'), $('ad-right'), $('ad-inline'));
}

// A small banner under the start screen, only where there is room to keep it well away from the buttons.
function showLobbyAd() {
  if (innerHeight < 700) return;
  const size = innerWidth >= 760 ? [728, 90] : [320, 50];
  if (!showAd($('ad-lobby'), 'lobby', size)) return;
  document.body.classList.add('has-lobby-ad');
  scene.hideNames = true;
  scene.resize();
}

function hideLobbyAd() {
  clearAds($('ad-lobby'));
  document.body.classList.remove('has-lobby-ad');
  scene.hideNames = false;
  scene.resize();
}

// Tall ads either side of the results on wide screens, otherwise one inside the results.
function showResultAds() {
  if (innerWidth >= 1040 && innerHeight >= 700) {
    const size = innerWidth >= 1360 ? [160, 600] : [120, 600];
    for (const side of ['ad-left', 'ad-right']) showAd($(side), 'side', size);
  } else if ($('ad-inline')) showAd($('ad-inline'), 'inline', [250, 250]);
}

function applySettings() {
  scene.lowPower = settings.lowPower;
  document.body.classList.toggle('low-power', settings.lowPower);
  document.body.classList.toggle('colorblind', settings.colorblind);
  document.querySelectorAll('[data-setting]').forEach(input => { input.checked = !!settings[input.dataset.setting]; });
  sound.mute(!!settings.muted);
  $('mute-btn').setAttribute('aria-pressed', String(!!settings.muted));
  $('mute-btn').setAttribute('aria-label', settings.muted ? 'Turn sound on' : 'Turn sound off');
  $('mute-btn').textContent = settings.muted ? '🔇' : '🔊';
  scene.setRunner(settings.runner);
  document.querySelectorAll('[data-runner]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.runner === scene.runner)));
  const buddy = buddies.find(b => b.id === settings.buddy) || buddies[0];
  $('mascot').querySelector('img').src = `assets/${buddy.id}.svg`;
  $('mascot').querySelector('img').alt = buddy.name;
}

function updateHud() {
  const results = (game?.results || []).filter(r => r.round !== hiddenRound);
  $('score').textContent = results.reduce((s, r) => s + r.score, 0);
  $('walls').textContent = wallsFor(results);
  $('round-label').textContent = game ? (game.completed ? 'OP COMPLETE' : `PROMPT ${Math.min(7, game.round + 1)} OF 7`) : 'LOBBY';
  document.querySelectorAll('#round-dots i').forEach((dot, i) => {
    const r = results.find(r => r.round === i);
    dot.className = r ? 'done' : i === (game?.round ?? -1) ? 'active' : '';
    dot.style.setProperty('--dot-color', tierFor(r?.tier).color);
  });
}

function setGame(value) {
  game = value;
  updateHud();
}

function lobbyStats() {
  const s = stats();
  $('lobby-stats').textContent = s.played ? `streak ${s.current} · played ${s.played} · best ${s.best} · avg ${s.average}` : '';
}

function resume() {
  if (game.completed) return showResults();
  if (game.roundStart === null && game.results.length) {
    const last = game.results.at(-1);
    scene.play(last.tier, wallsBefore(last.round));
    scene.skip();
    return showLanding(last);
  }
  return showRound();
}

async function open(next) {
  if (busy) return;
  busy = true;
  $('boot-error').hidden = true;
  await sound.init();
  try {
    engine = next();
    paused = false;
    setGame(engine.view());
    sound.event('begin');
    review = null;
    await resume();
  } catch (e) {
    setPhase('intro');
    $('boot-error').textContent = e.message;
    $('boot-error').hidden = false;
  } finally {
    busy = false;
  }
}

const begin = () => open(() => {
  const daily = dailyGame(store, { start: true });
  daily.next();
  return daily;
});

// Hook for extra game modes kept outside the published site. Progress lives in memory only.
export function startCustomGame(prompts, label) {
  return open(() => {
    let progress = { a: [], s: null, p: null };
    const date = etDate();
    const custom = createGame({
      prompts, date, day: dayNumber(date), mode: 'custom', label,
      load: () => ({ ...progress, a: [...progress.a] }),
      save: value => { progress = value; },
    });
    custom.next();
    return custom;
  });
}

const withArticle = type => (type === 'operator' ? 'an operator' : `a ${type}`);
const CATEGORY_LABELS = { bombsite: 'bomb site', room: 'map room' };

function showRound() {
  setPhase('preview');
  hiddenRound = null;
  scene.idle(wallsBefore(game.round));
  correction = null;
  autoSent = false;
  lastTick = -1;
  $('answer-status').textContent = '';
  $('answer-status').className = 'answer-status';
  const p = game.prompts[game.round];
  $('prompt-number').textContent = `PROMPT ${game.round + 1} OF 7`;
  $('prompt-category').textContent = CATEGORY_LABELS[p.category] || p.category;
  $('prompt-unverified').hidden = !p.unverified;
  $('prompt-text').textContent = p.text;
  $('prompt-hint').textContent = p.hint || '';
  $('prompt-asof').textContent = `answers as of ${p.asOf}`;
  $('answer').placeholder = `type ${withArticle(p.answerType)}…`;
  $('answer').value = '';
  $('answer').disabled = true;
  $('submit-btn').disabled = true;
  updateHud();
  tick();
}

function reject(message) {
  $('answer-status').className = 'answer-status';
  $('answer-status').textContent = message;
  sound.event('reject');
  $('answer').classList.remove('shake');
  void $('answer').offsetWidth;
  $('answer').classList.add('shake');
}

async function submit(timeout = false) {
  if (!game || busy || !['preview', 'answering'].includes(phase) || paused) return;
  const raw = $('answer').value.trim();
  if (!raw && !timeout) return;
  busy = true;
  $('submit-btn').disabled = true;
  try {
    const response = engine.answer(game.round, raw, { timeout, confirm: correction === raw, previewCorrection: settings.corrections });
    if (response.rejected) {
      reject(response.message);
      if (settings.clearRejected) $('answer').value = '';
      correction = null;
    } else if (response.correction) {
      correction = response.correction;
      $('answer-status').className = 'answer-status correction';
      $('answer-status').innerHTML = `“${escape(raw)}” → “${escape(correction)}”<small>submit again to confirm · or edit</small>`;
      $('answer').value = correction;
    } else if (response.alreadyScored) {
      setGame(response.state);
      await resume();
    } else {
      hiddenRound = response.result.round;
      setGame(response.state);
      sound.event('submit');
      await breach(response.result);
    }
  } catch (e) {
    $('answer-status').textContent = e.message;
    $('answer-status').className = 'answer-status';
  } finally {
    busy = false;
    if (phase === 'answering') {
      $('submit-btn').disabled = !$('answer').value.trim();
      $('answer').focus({ preventScroll: true });
    }
  }
}

async function breach(result) {
  setPhase('breach');
  document.documentElement.style.setProperty('--tier', '#ecebe4');
  $('breach-answer').textContent = result.answer || 'no answer';
  $('wall-count').textContent = '';
  sound.event('breach');
  await scene.play(result.tier, wallsBefore(result.round));
  showLanding(result);
}

function showLanding(result) {
  setPhase('landed');
  hiddenRound = null;
  landedAt = performance.now();
  const tier = tierFor(result.tier);
  document.documentElement.style.setProperty('--tier', tier.color);
  $('land-icon').hidden = !result.tier;
  if (result.tier) $('land-icon').src = `assets/rank-${result.tier}.svg`;
  $('land-tier').textContent = tier.name.toUpperCase();
  $('land-answer').textContent = result.answer ? `“${result.answer}”` : '—';
  const walls = tier.walls === 1 ? '1 wall' : `${tier.walls} walls`;
  $('land-points').innerHTML = `<b>+${result.score} PTS</b>${result.score ? ' · ' + walls : ''}`;
  $('land-quip').textContent = result.quip || (result.tier ? tier.blurb : result.rawAnswer ? 'that one never got through.' : 'the clock beat you to it.');
  $('next-btn').textContent = game.completed ? 'DEBRIEF ▲' : 'CONTINUE ▶';
  sound.event(result.tier || 'miss');
  updateHud();
  $('next-btn').focus({ preventScroll: true });
}

async function next() {
  if (busy || phase !== 'landed') return;
  busy = true;
  try {
    if (game.completed) {
      sound.event('debrief');
      await showResults();
      return;
    }
    sound.event('begin');
    setGame(engine.next());
    showRound();
  } catch (e) {
    $('land-quip').textContent = e.message;
  } finally {
    busy = false;
  }
}

async function showResults() {
  setPhase('done');
  const score = total(), band = bandFor(score), s = stats();
  review = engine.review();
  document.documentElement.style.setProperty('--tier', tierFor(band.tier).color);
  $('results').innerHTML = `
    <header class="result-header"><span class="result-brand">SIEGE<em>ILLION</em></span><span>${game.label ? escape(game.label) + ' · ' : ''}Op #${game.dayNumber} complete</span></header>
    <div class="result-score">${tierImage(band.tier)}<strong>${score}</strong><span>${band.name} · ${wallsFor(game.results)} walls</span></div>
    <p class="rule">YOUR STATS</p>
    <div class="stats-grid"><div><strong>${s.current}</strong><span>Current streak</span></div><div><strong>${s.played}</strong><span>Daily games</span></div><div><strong>${s.best}</strong><span>Best score</span></div><div><strong>${s.average}</strong><span>Average</span></div></div>
    <p class="rule">BREACH LOG · TALLER = RARER</p>${breachChart(game.results, escape)}
    <div id="ad-inline" class="ad-slot ad-inline" hidden></div>
    <p class="rule">RANKS</p><ul class="band-list">${BANDS.map(b => `<li class="${b === band ? 'current' : ''}">${tierImage(b.tier)}<span class="band-range" style="color:${tierFor(b.tier).color}">${b.min === b.max ? b.min : b.max === 700 ? b.min + '+' : b.min + '–' + b.max}</span><span>${b.name}. ${b.text}</span></li>`).join('')}</ul>
    <div class="share-actions"><button class="quiet" id="copy-result">Copy result</button>${navigator.share ? '<button class="quiet" id="native-share">Share…</button>' : ''}</div>
    <div class="actions"><button class="quiet" data-action="logbook">SERVICE RECORD</button><button class="quiet" data-action="guide">HOW TO PLAY</button></div>
    <p class="rule">DEBRIEF · TAP A ROUND FOR EVERY ANSWER</p>
    <ul class="answer-review">${game.results.map((r, i) => `<li><button class="review-toggle" aria-expanded="false" data-review="${i}" style="--color:${tierFor(r.tier).color}"><span class="review-number">${i + 1}</span><i class="review-dot">${tierImage(r.tier)}</i><span class="review-question">${escape(game.prompts[i].text)}<small>${escape(r.answer || '—')} · ${tierFor(r.tier).name}</small></span><span class="review-points">${r.score}</span><span class="review-sign">+</span></button><div class="review-expanded" hidden></div></li>`).join('')}</ul>
    <p class="reset-countdown" id="reset-countdown"></p>
    <footer class="site-footer"><nav><a href="privacy.html">Privacy</a><a href="about.html">About</a></nav><p>Unofficial fan game. Not affiliated with Ubisoft.</p></footer>`;
  $('results').scrollTop = 0;
  updateHud();
  showResultAds();
  document.dispatchEvent(new CustomEvent('sg:results'));
}

const resultText = () => shareText(game.dayNumber, game.results, { origin: settings.shareLink ? location.origin + folder : '', label: game.label });

async function copyResult(button) {
  try {
    await navigator.clipboard.writeText(resultText());
    button.textContent = 'Copied ✓';
    setTimeout(() => { button.textContent = 'Copy result'; }, 2200);
  } catch {
    button.textContent = 'Select and copy below';
    const box = document.createElement('textarea');
    box.value = resultText();
    box.readOnly = true;
    box.style.width = '100%';
    button.parentElement.after(box);
    box.select();
  }
}

function expandReview(button) {
  const i = Number(button.dataset.review), box = button.nextElementSibling, open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  button.querySelector('.review-sign').textContent = open ? '+' : '−';
  box.hidden = open;
  if (open || !review) return;
  const answers = review[i].answers, own = game.results[i].answer;
  box.innerHTML = `${answers.length > 30 ? `<input class="search-answers" aria-label="Search answers" placeholder="search ${answers.length} answers…">` : ''}<ul class="review-list">${answers.map(a => `<li data-answer="${escape(a.answer.toLowerCase())}" style="--color:${TIERS[a.tier].color}"><span><span class="review-name">${escape(a.answer)}${a.answer === own ? '<b class="you">YOU</b>' : ''}</span><small class="review-tier">${TIERS[a.tier].name}</small>${a.quip ? `<small>${escape(a.quip)}</small>` : ''}</span><span>+${a.score}</span></li>`).join('')}</ul>`;
}

function openLogbook() {
  const s = stats();
  const ranks = s.ranks.filter(([, count]) => count).map(([key, count]) => `<li><span>${tierFor(key === 'unranked' ? null : key).name}</span><span>${count}</span></li>`).join('');
  $('logbook-content').innerHTML = `<div class="stats-grid"><div><strong>${s.current}</strong><span>Current streak</span></div><div><strong>${s.bestStreak}</strong><span>Best streak</span></div><div><strong>${s.played}</strong><span>Daily games</span></div><div><strong>${s.best}</strong><span>Best score</span></div></div>
    ${ranks ? `<h3>Answers by rank</h3><ul class="history-list">${ranks}</ul>` : ''}
    <h3>Recent games</h3><ul class="history-list">${s.recent.map(([day, score]) => `<li><span>Op #${day}</span><span>${score} pts · ${bandFor(score).name}</span></li>`).join('') || '<li>Your next game starts your record.</li>'}</ul>`;
  openDialog('logbook-dialog');
}

function openWardrobe() {
  const best = stats().bestStreak;
  $('buddy-list').innerHTML = buddies.map(b => `<button data-buddy="${b.id}" aria-pressed="${settings.buddy === b.id}" ${best < b.streak ? 'disabled' : ''}><img src="assets/${b.id}.svg" alt=""><span>${b.name}</span><small>${best >= b.streak ? 'Earned' : b.streak + '-day streak'}</small></button>`).join('');
  openDialog('wardrobe-dialog');
}

function pauseGame() {
  if (!engine || !['preview', 'answering'].includes(phase) || paused) return;
  paused = true;
  setGame(engine.pause(true));
}

function resumeGame() {
  if (document.querySelector('dialog[open]') || !paused) return;
  setGame(engine.pause(false));
  paused = false;
  tick();
}

function openDialog(id) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  $(id).showModal();
  pauseGame();
}

function doAction(action) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (action === 'daily') void begin();
  if (action === 'guide') openDialog('guide-dialog');
  if (action === 'settings') openDialog('settings-dialog');
  if (action === 'logbook') openLogbook();
}

function tick() {
  if (game && ['preview', 'answering'].includes(phase) && !paused) {
    const remaining = game.roundStart + ROUND_MS - Date.now();
    if (Date.now() < game.roundStart) {
      const count = Math.max(1, Math.ceil((game.roundStart - Date.now()) / 1000));
      $('preview-label').textContent = `stacking up · clock starts in ${count}`;
      $('timer-number').textContent = count;
      document.documentElement.style.setProperty('--time', 1);
    } else {
      if (phase === 'preview') { setPhase('answering'); $('answer').disabled = false; $('answer').focus({ preventScroll: true }); }
      $('submit-btn').disabled = busy || !$('answer').value.trim();
      const seconds = Math.max(0, Math.ceil(remaining / 1000));
      document.body.classList.toggle('timer-hot', remaining <= 5050);
      $('timer-number').textContent = seconds;
      document.documentElement.style.setProperty('--time', Math.max(0, remaining / ROUND_MS));
      if (seconds > 0 && seconds <= 5 && seconds !== lastTick) { sound.event('tick'); lastTick = seconds; }
      if (remaining <= 0 && !autoSent && !busy) { autoSent = true; void submit(true); }
    }
  }
  if ($('reset-countdown') && game) {
    const d = Math.max(0, (game.resetsAt - Date.now()) / 1000);
    $('reset-countdown').textContent = !d ? 'a new daily is ready: reload the page' : `next daily in ${Math.floor(d / 3600)}:${String(Math.floor((d % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(d % 60)).padStart(2, '0')}`;
  }
}

$('start-btn').addEventListener('click', () => begin());
$('menu-btn').addEventListener('click', () => openDialog('menu-dialog'));
$('settings-btn').addEventListener('click', () => openDialog('settings-dialog'));
$('wardrobe-btn').addEventListener('click', openWardrobe);
$('logbook-btn').addEventListener('click', openLogbook);
$('guide-btn').addEventListener('click', () => openDialog('guide-dialog'));
$('next-btn').addEventListener('click', next);
$('mute-btn').addEventListener('click', async () => { await sound.init(); settings.muted = !settings.muted; saveSettings(); applySettings(); });
$('mascot').addEventListener('click', async () => {
  await sound.init();
  sound.event('beep');
  $('mascot').classList.remove('poked');
  void $('mascot').offsetWidth;
  $('mascot').classList.add('poked');
});
$('answer-form').addEventListener('submit', e => { e.preventDefault(); void submit(false); });
$('answer').addEventListener('input', () => {
  if (correction !== $('answer').value) { correction = null; $('answer-status').textContent = ''; $('answer-status').className = 'answer-status'; }
  tick();
});
document.addEventListener('click', e => {
  const close = e.target.closest('[data-close]'); if (close) close.closest('dialog').close();
  const action = e.target.closest('[data-action]'); if (action) doAction(action.dataset.action);
  const row = e.target.closest('[data-review]'); if (row) expandReview(row);
  const copy = e.target.closest('#copy-result'); if (copy) void copyResult(copy);
  if (e.target.closest('#native-share')) navigator.share?.({ text: resultText() }).catch(() => {});
  const runner = e.target.closest('[data-runner]');
  if (runner) { settings.runner = runner.dataset.runner; saveSettings(); applySettings(); void sound.init().then(() => sound.event(RUNNERS[scene.runner].sound)); }
  const buddy = e.target.closest('[data-buddy]');
  if (buddy) { settings.buddy = buddy.dataset.buddy; saveSettings(); applySettings(); openWardrobe(); }
});
document.addEventListener('change', e => { if (e.target.matches('[data-setting]')) { settings[e.target.dataset.setting] = e.target.checked; saveSettings(); applySettings(); } });
document.addEventListener('input', e => {
  if (!e.target.matches('.search-answers')) return;
  const text = e.target.value.toLowerCase();
  e.target.nextElementSibling.querySelectorAll('li').forEach(li => { li.hidden = !li.dataset.answer.includes(text); });
});
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('close', () => resumeGame());
  d.addEventListener('click', e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
});
$('export-history').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(stats(), null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'siegeillion-history.json';
  a.click();
  URL.revokeObjectURL(url);
});
// Enter continues. A held key, or the press that locked in the answer, must not skip the result.
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || phase !== 'landed' || document.querySelector('dialog[open]')) return;
  if (e.target.closest?.('a, button:not(#next-btn), summary')) return;
  e.preventDefault();
  if (!e.repeat && performance.now() - landedAt > 300) void next();
});
function viewport() { document.documentElement.style.setProperty('--vh', (window.visualViewport?.height || innerHeight) + 'px'); scene.resize(); }
viewport();
window.visualViewport?.addEventListener('resize', viewport);
window.addEventListener('resize', viewport);
applySettings();
setPhase('intro');
setInterval(tick, 80);
$('day-number').textContent = 'OP #' + dayNumber(etDate());
lobbyStats();
// carry on with today's game if one was started on this device
if (dailyGame(store)) {
  engine = dailyGame(store);
  setGame(engine.view());
  if (game.pausedAt) setGame(engine.pause(false));
  void resume();
} else showLobbyAd();

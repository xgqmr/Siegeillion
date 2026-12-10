import { SITE } from './config.mjs';
import { GUIDE } from './content/guide.mjs';
import { guideBody, faqBody } from './content/pages.mjs';
import { RUNNERS } from '../public/runners.mjs';
import { ADS } from '../public/ads-config.mjs';

// The file AdSense looks for at the root of the domain.
export const adsTxt = () => `google.com, ${ADS.client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`;

// For search engines: what may be crawled, and the list of pages.
export const robotsTxt = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}sitemap.xml\n`;
export const sitemapXml = () => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + ['', ...INFO_PAGES].map(page => `  <url><loc>${SITE.url}${page}</loc></url>`).join('\n')
  + '\n</urlset>\n';

// `live` is the published build; any other build only previews where the ads go.
const adTags = live => `<meta name="google-adsense-account" content="${ADS.client}">` + (live
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}" crossorigin="anonymous"></script>`
  : '<meta name="ads-preview" content="1">');

export const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function head(title, page, live) {
  const url = SITE.url + page;
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0d1014"><title>${esc(title)}</title><meta name="description" content="${esc(SITE.description)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(SITE.description)}"><meta property="og:image" content="${SITE.url}assets/og.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="assets/favicon.png" type="image/png"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png"><link rel="preload" href="assets/vt323-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="style.css">${adTags(live)}`;
}

const footer = () => `<footer class="site-footer"><nav aria-label="Site footer"><a href="guide.html">Guide</a><a href="faq.html">FAQ</a><a href="privacy.html">Privacy</a><a href="about.html">About</a></nav><p>Unofficial fan game. Not affiliated with Ubisoft.</p></footer>`;

const guide = () => GUIDE.map(([title, body]) => `<section><h3>${esc(title)}</h3><p>${esc(body)}</p></section>`).join('');

const runnerPicker = () => `<div class="runner-list" role="group" aria-label="Choose who breaches">${Object.entries(RUNNERS).map(([id, { name, move }]) => `<button type="button" data-runner="${id}" aria-pressed="false"><img src="assets/${id}-stand.svg" width="48" height="48" alt=""><span>${name}</span><small>${move}</small></button>`).join('')}</div>`;

const SETTINGS = [
  ['lowPower', 'Low-power mode', 'Skip the breach animation.'],
  ['colorblind', 'Colorblind mode', 'Brighter text and more separated rank colors.'],
  ['corrections', 'Answer corrections', 'Show corrected answers before scoring them.'],
  ['clearRejected', 'Clear rejected entries', 'Empty the answer box after a wrong guess.'],
  ['shareLink', 'Share link', 'Add a link to shared results.'],
];

// `extraScripts` are extra modules the build found on this computer.
export function homePage({ extraScripts = [], live = false } = {}) {
  return `<!doctype html><html lang="en"><head>${head(SITE.title, '', live)}</head><body data-phase="intro">
<main id="game" aria-label="Siegeillion trivia game">
  <canvas id="scene" aria-label="Pixel art of an operator breaking through walls"></canvas>
  <button id="menu-btn" class="square menu-btn" aria-label="Open menu" aria-haspopup="dialog">☰</button>
  <div class="utility"><button class="square" id="mute-btn" aria-label="Turn sound off" aria-pressed="false">🔊</button><button class="square" id="settings-btn" aria-label="Open settings" aria-haspopup="dialog">⚙</button><button class="square" id="wardrobe-btn" aria-label="Choose operator and drone" aria-haspopup="dialog">◈</button></div>
  <header class="hero" id="hero"><h1>SIEGE<em>ILLION</em></h1><p class="tagline">DAILY SIEGE TRIVIA</p><p class="subline">7 prompts · 25 seconds each · rarer answers break more walls</p>${runnerPicker()}</header>
  <section class="hud" aria-label="Progress"><div class="hud-pod"><span>WALLS</span><strong id="walls">0</strong></div><div class="round-progress"><div id="round-dots">${Array.from({ length: 7 }, () => '<i></i>').join('')}</div><span id="round-label">LOBBY</span></div><div class="hud-pod"><span>SCORE</span><strong id="score">0</strong></div></section>
  <button id="mascot" class="mascot" aria-label="Poke your drone"><img src="assets/drone.svg" width="48" height="48" alt="Recon Drone"></button>
  <section id="prompt-card" class="prompt-card" aria-live="polite" hidden><p class="eyebrow"><span id="prompt-number">PROMPT 1 OF 7</span><span id="prompt-category" class="category"></span><span id="prompt-unverified" class="unverified" hidden>unverified</span></p><h2 id="prompt-text"></h2><p id="prompt-hint" class="hint"></p><p id="prompt-asof" class="asof"></p></section>
  <div id="breach-label" class="breach-label" hidden><span id="breach-answer"></span><strong id="wall-count"></strong></div>
  <section id="landing" class="landing" aria-live="polite" hidden><img id="land-icon" class="land-icon" src="assets/rank-copper.svg" alt="" width="72" height="72"><p id="land-tier" class="land-tier"></p><h2 id="land-answer"></h2><p id="land-points"></p><p id="land-quip"></p></section>
  <div class="intro" id="intro"><p id="lobby-stats" class="lobby-stats"></p><button id="start-btn" class="big-btn">▶ BREACH</button><div class="intro-meta"><span id="day-number">OP …</span><nav><button id="logbook-btn">RECORD</button><button id="guide-btn">HOW TO PLAY</button></nav></div><p id="boot-error" class="error" hidden></p><p class="disclaimer">Unofficial fan game · roster through Sept 2026 · <a href="guide.html">Guide</a> · <a href="faq.html">FAQ</a> · <a href="about.html">About</a> · <a href="privacy.html">Privacy</a></p></div>
  <div id="answer-dock" class="answer-dock" hidden><div class="answer-status" role="status" id="answer-status"></div><form id="answer-form" autocomplete="off"><div class="timer" aria-label="Seconds remaining"><span id="timer-number">25</span></div><div class="input-wrap"><label class="sr-only" for="answer">Your answer</label><input id="answer" name="answer" placeholder="type one answer…" maxlength="256" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><div class="time-bar"></div></div><button id="submit-btn" type="submit">LOCK IN</button></form></div>
  <p class="preview-label" id="preview-label" hidden></p>
  <div class="next-wrap" id="next-wrap" hidden><button class="big-btn" id="next-btn">CONTINUE ▶</button></div>
  <section class="results" id="results" aria-label="Results" hidden tabindex="-1"></section>
  <noscript><div class="noscript">Siegeillion needs JavaScript.</div></noscript>
</main>
<dialog id="menu-dialog" class="panel"><button class="close" data-close aria-label="Close menu">×</button><h2>Menu</h2><nav class="menu-nav"><button data-action="daily">▶ Daily game</button><button data-action="logbook">⟲ Service record</button><button data-action="guide">? How to play</button><button data-action="settings">⚙ Settings</button><a href="guide.html">Guide</a><a href="faq.html">FAQ</a><a href="about.html">About</a><a href="privacy.html">Privacy</a></nav></dialog>
<dialog id="guide-dialog" class="panel"><button class="close" data-close aria-label="Close guide">×</button><h2>How to play</h2>${guide()}<p><a href="guide.html">Full guide</a> · <a href="faq.html">FAQ</a></p></dialog>
<dialog id="settings-dialog" class="panel"><button class="close" data-close aria-label="Close settings">×</button><h2>Settings</h2>${SETTINGS.map(([key, title, help]) => `<label class="setting"><span><strong>${title}</strong><small>${help}</small></span><input type="checkbox" data-setting="${key}"></label>`).join('')}<p class="muted">Saved in a cookie on this device. No account needed.</p></dialog>
<dialog id="wardrobe-dialog" class="panel"><button class="close" data-close aria-label="Close operator list">×</button><h2>Your operator</h2>${runnerPicker()}<h2>Your drone</h2><div id="buddy-list" class="buddy-list"></div><p class="muted">Earn drone skins with your best daily streak.</p></dialog>
<dialog id="logbook-dialog" class="panel"><button class="close" data-close aria-label="Close record">×</button><h2>Service record</h2><div id="logbook-content"></div><button id="export-history" class="quiet">Export my history ↓</button><p class="muted">Saved in a cookie on this device.</p></dialog>
<script type="module" src="app.mjs"></script>${extraScripts.map(src => `<script type="module" src="${src}"></script>`).join('')}
</body></html>`;
}

const PRIVACY = `<h1>Privacy</h1><p>There are no accounts and we keep no database about you. The site shows ads from Google.</p>
<h2>The game’s cookie</h2><p>The game saves one cookie called sg on your device. It holds your stats (games played, streaks, scores), today’s progress and your settings, so they are there when you come back. We never receive it. Delete the cookie to erase everything.</p>
<h2>Advertising</h2><p>We use Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this and other websites. Google’s advertising cookies let Google and its partners serve ads to you based on your visits here and elsewhere on the internet.</p>
<p>You can turn off personalised advertising in <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google’s ad settings</a>, and read <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">how Google uses data from sites that use its services</a>. Other vendors’ cookies can be managed at <a href="https://www.aboutads.info/choices" rel="noopener noreferrer" target="_blank">aboutads.info</a>.</p>
<p><button type="button" class="quiet" onclick="window.googlefc=window.googlefc||{};googlefc.callbackQueue=googlefc.callbackQueue||[];googlefc.callbackQueue.push(function(){googlefc.showRevocationMessage()})">Privacy choices</button></p>
<h2>Hosting</h2><p>The site is a set of files served by GitHub Pages. GitHub may keep ordinary server logs, such as IP addresses, under its own privacy statement.</p>
<h2>What we don’t do</h2><p>We don’t sell player records and we collect no payment details.</p>
<h2>Contact</h2><p>Questions about privacy: <a href="mailto:${SITE.email}">${SITE.email}</a>. If you email us, we use your address only to reply.</p>`;

const about = () => `<h1>About Siegeillion</h1><p>A fan-made daily trivia game about Rainbow Six Siege. It is not affiliated with or endorsed by Ubisoft. Rainbow Six Siege and operator, weapon and map names belong to their owners; the pixel art here is original.</p>
<h2>Credit</h2><p>The rarity-scoring idea comes from Krillion, and the game began as a fork of OpenKrillion, an independent MIT-licensed implementation.</p>
<h2>Accuracy</h2><p>The questions are fan-written. Weapon stats are unverified estimates, bomb sites and room names come from fan guides, and many loadout and history answers have not been checked. The roster runs through September 2026; weapons and gadgets through June 2026.</p>
<h2>How to play</h2>${guide()}
<h2>Contact</h2><p>Found a wrong answer, or have an idea for a question? Email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>`;

const PAGES = {
  'guide.html': ['How to play', guideBody],
  'faq.html': ['FAQ', faqBody],
  'about.html': ['About', about],
  'privacy.html': ['Privacy', () => PRIVACY],
};
export const INFO_PAGES = Object.keys(PAGES);

export function infoPage(page, { live = false } = {}) {
  const [title, body] = PAGES[page];
  return `<!doctype html><html lang="en"><head>${head(`${title} · Siegeillion`, page, live)}</head><body class="info-page"><main><a class="back-link" href="./">← BACK TO THE GAME</a>${body()}${footer()}</main></body></html>`;
}

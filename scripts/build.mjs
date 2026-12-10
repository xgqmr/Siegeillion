// Draws every image the site uses, then assembles the finished static site in dist/.
import { mkdir, writeFile, copyFile, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { figure, RUNNER_NAMES, POSE_NAMES, badge, drone } from './pixel-art.mjs';
import { TIERS } from '../public/rules.mjs';
import { homePage, infoPage, adsTxt, robotsTxt, sitemapXml, INFO_PAGES } from '../src/html.mjs';

await mkdir('public/assets', { recursive: true });
const art = {
  ...Object.fromEntries(RUNNER_NAMES.flatMap(runner => POSE_NAMES.map(pose => [`${runner}-${pose}`, figure(runner, pose)]))),
  ...Object.fromEntries(Object.entries(TIERS).map(([key, tier]) => [`rank-${key}`, badge(key, tier.color)])),
  'drone': drone(), 'drone-emerald': drone('#35d399'), 'drone-champion': drone('#b184ff'), 'drone-legend': drone('#ff4d4d'), 'drone-gold': drone('#ffd166'),
};
for (const [name, svg] of Object.entries(art)) await writeFile(`public/assets/${name}.svg`, svg);
await copyFile('node_modules/@fontsource/vt323/files/vt323-latin-400-normal.woff2', 'public/assets/vt323-latin-400-normal.woff2');
await copyFile('node_modules/@fontsource/vt323/LICENSE', 'public/assets/VT323-LICENSE.txt');

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size, { kernel: 'nearest' }).png().toBuffer();
for (const [size, name] of [[32, 'favicon.png'], [180, 'apple-touch-icon.png'], [256, 'icon.png']]) {
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size / 6}" fill="#171b22"/></svg>`);
  await sharp(bg).composite([{ input: await png(figure('oryx', 'flex'), Math.floor(size * 0.9)), gravity: 'centre' }]).png().toFile(`public/assets/${name}`);
}
const bricks = x => Array.from({ length: 16 }, (_, row) => `<rect x="${x}" y="${row * 40}" width="70" height="36" fill="${row % 2 ? '#8a5a36' : '#7a4d2e'}"/>`).join('');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0d1014"/>${bricks(60)}${bricks(1070)}<rect y="520" width="1200" height="110" fill="#1b1f27"/><text x="600" y="200" text-anchor="middle" font-family="monospace" font-size="112" font-weight="bold" letter-spacing="6" fill="#ecebe4">SIEGE<tspan fill="#ff8a1f">ILLION</tspan></text><text x="600" y="270" text-anchor="middle" font-family="monospace" font-size="30" letter-spacing="6" fill="#8d97a5">DAILY RAINBOW SIX SIEGE TRIVIA</text><text x="600" y="590" text-anchor="middle" font-family="monospace" font-size="22" fill="#8d97a5">unofficial fan game · 7 prompts · rarer answers break more walls</text></svg>`;
await sharp(Buffer.from(og)).composite([{ input: await png(figure('oryx', 'run0'), 256), left: 472, top: 290 }]).png().toFile('public/assets/og.png');
await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
// local/ is git-ignored: whatever is there is built on this computer only, never by GitHub.
const extraScripts = [];
if (existsSync('local/practice.mjs') && !process.env.CI) {
  await mkdir('dist/local', { recursive: true });
  await copyFile('local/practice.mjs', 'dist/local/practice.mjs');
  extraScripts.push('local/practice.mjs');
}
// Only GitHub's build loads real ads.
const live = !!process.env.CI;
await writeFile('dist/index.html', homePage({ extraScripts, live }));
for (const page of INFO_PAGES) await writeFile(`dist/${page}`, infoPage(page, { live }));
await writeFile('dist/ads.txt', adsTxt());
await writeFile('dist/robots.txt', robotsTxt());
await writeFile('dist/sitemap.xml', sitemapXml());
console.log(`Drew ${Object.keys(art).length} sprites and built dist/${extraScripts.length ? ' with local extras' : ''}.`);

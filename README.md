# Siegeillion

A daily Rainbow Six Siege trivia game: name one thing that fits, and the rarer it is, the more walls you break.
Unofficial fan project that began as a fork of [OpenKrillion](https://github.com/VulcanEon/openkrillion.com-service) (MIT).

## Play

https://siegeillion.com/

It is a static site: no server, database or account. Stats, today's progress and settings are kept in one cookie (`sg`) on the player's device.

## Run it on your computer

Needs Node 24 or newer. With Homebrew: `brew install node@24`, then add `/opt/homebrew/opt/node@24/bin` to your `PATH`.

```sh
npm ci
npm run dev    # builds dist/ and serves http://localhost:3051/
```

Checks: `npm test`, `npm run build && npm run check`, and `npm run test:browser` (needs Google Chrome and `npm run dev` running).

## Publish

Every push to `main` is tested, built and published by GitHub Actions. One-time setup: make the repository public, then in **Settings → Pages** set **Source** to **GitHub Actions**.

## Ads

Google AdSense settings are in `public/ads-config.mjs`. Ads show on the results screen only, never on the start screen or during a round. The side ads must keep scrolling with the page, because AdSense does not allow two ads that stay put. Only the published build loads real ads; local builds show dashed boxes. In AdSense, keep **Auto ads off**, or Google will place ads during play.

## Rules

- 7 prompts, one of each type in random order: operator, weapon, gadget, ability, history, bomb site, map room. 25 seconds each.
- One daily game, the same for everyone (New York midnight reset).

| Rank | Points | Walls |
| --- | --- | --- |
| Unranked | 0 | bonk |
| Copper | 10 | 1 |
| Balright | 15 | 1 |
| Bronze | 20 | 2 |
| Silver | 30 | 3 |
| Gold | 40 | 4 |
| Platinum | 50 | 5 |
| Emerald | 60 | 6 |
| Diamond | 70 | 7 |
| Champion | 80 | 8 |
| Legend Division | 100 | 10 |

Pick who breaches (`public/runners.mjs`): **Oryx** charges through walls, **Sledge** swings his hammer, **Buck** blasts them with the Skeleton Key, **Aruni** punches them, **Ram** sends the BU-GI breacher, **Blackbeard** shield bashes and **Ash** fires a breaching round.

A game is one continuous breach: each round starts in the room where the last one stopped. `public/maps.mjs` holds the route, 27 maps with two or three rooms each (71 rooms, enough for the 70-wall maximum), unranked maps first and then the ranked pool (orange signs). There is always another wall ahead, so the count stays secret until the run stops.

The written guide and FAQ are in `src/content/pages.mjs`.

## Editing questions

| What | Where |
| --- | --- |
| Operator, gadget, ability, history questions | `public/bank/questions/*.mjs` (every answer listed by rank) |
| Weapon questions (rules over the stats table) | `public/bank/questions/weapon.mjs` |
| Weapon stats | `public/bank/weapons.mjs` |
| Bomb sites and room names (**unverified**, from fan guides) | `public/bank/map-data.mjs` |
| Balright answers | `public/bank/balright.mjs` |
| Roster and nicknames | `public/bank/operators.mjs` |

Run `npm test` after editing: it enforces at least 5 questions per type (questions with 4 or fewer answers are skipped), 1 Legend answer per question (2 only with 50+ answers), at most 1 Balright, and known names.

Edits appear when the push finishes publishing. A game already started keeps its seven questions.

**Weapon stats are unverified estimates.** Replace the rows in `public/bank/weapons.mjs` with accurate ones and set `STATS_VERIFIED = true`.

## Limits

Without a server, the answers are readable in the site's files, and clearing cookies resets a player's stats. Safari removes cookies set by a page after 7 days without a visit.

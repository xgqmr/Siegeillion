// The long written guide and FAQ. Numbers and lists come from the game's own data.
import { TIERS, BANDS, ROUND_MS, PREVIEW_MS, ROUNDS } from '../../public/rules.mjs';
import { RUNNERS } from '../../public/runners.mjs';
import { MAPS, ROOMS } from '../../public/maps.mjs';
import { PROMPTS, CATEGORIES } from '../../public/bank/index.mjs';
import { SITE } from '../config.mjs';

const seconds = ROUND_MS / 1000;
const ladder = Object.values(TIERS).sort((a, b) => a.score - b.score);
const count = key => PROMPTS.filter(p => p.category === key).length;
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const TYPES = {
  operator: ['About the operators themselves: speed and armor, which side they play, what kinds of weapon they can carry, and sometimes plain puzzles about their names.',
    ['Name a 3-speed operator', 'Name a defender with a shotgun primary', 'Name an operator whose name starts with M'],
    'The first operator you think of is probably the one everyone thinks of. Scan the side you play less: attackers if you main defence, and the other way round.'],
  weapon: ['The only type where you type a weapon name. Questions cover fire rate, damage, magazine size, reload time, weapon class and who can carry what.',
    ['Name a weapon with a magazine of 50 or more', 'Name a DMR', 'Name a weapon only one operator can use'],
    'Sidearms are worth remembering. A pistol or machine pistol often scores far higher than the obvious primary. The stats behind these questions are fan estimates and are marked unverified.'],
  gadget: ['Secondary gadgets such as breach charges, claymores, barbed wire and nitro cells. Most ask for an operator who can bring one; a few ask you to name the gadget.',
    ['Name an operator who can bring a Claymore', 'Name a defender who can bring Barbed Wire', 'Name a secondary gadget defenders can bring'],
    'Newer operators are easy to forget and usually rank higher than the launch roster.'],
  ability: ['Unique abilities, including ones that have been changed over the years. Questions group operators by what their ability does.',
    ['Name an operator whose ability can disable or destroy gadgets', 'Name an operator whose ability uses a launcher', 'Name an operator with a throwable unique ability, past or present'],
    'When a question says "past or present", think about reworks. An ability that no longer exists can be the rarest answer of all.'],
  history: ['When operators joined the game, which unit they belong to and where they were born.',
    ['Name an operator released in Year 1', 'Name an operator from the GIGN', 'Name an operator born in the Americas'],
    'Anchor on seasons you remember playing. Region questions are usually wide open, so reach past the famous names.'],
  bombsite: ['Bomb sites on the ranked maps. A question names a floor or a map, not usually both. Either room of a two-room site counts.',
    ['Name a basement bomb site room on any ranked map', 'Name a bomb site room on Bank', 'Name a 2nd floor bomb site room on any ranked map'],
    'On questions covering every map, a room from a map people rarely call is worth more than "Kitchen".'],
  room: ['Any room or callout on one ranked map.',
    ['Name a room on Clubhouse', 'Name a room on Oregon', 'Name a room on Kafe Dostoyevsky'],
    'Skip the bomb sites. Corners, side rooms and odd callouts are where the big points are.'],
};

export const guideBody = () => `<h1>How to play Siegeillion</h1>
<p>Siegeillion is a daily quiz for Rainbow Six Siege players. Each question has many right answers. Anyone can name one; the points go to whoever names one that most people would not think of. It rewards the things you picked up over hundreds of rounds: an old loadout, a forgotten sidearm, the room nobody calls.</p>

<h2>A game, start to finish</h2>
<ol>
<li>Pick who will breach for you on the start screen, then press <strong>BREACH</strong>.</li>
<li>You get ${ROUNDS} questions, one of each of the ${Object.keys(CATEGORIES).length} types, in a random order. Everyone gets the same seven on the same day.</li>
<li>After a ${PREVIEW_MS / 1000}-second countdown you have ${seconds} seconds to type one answer and lock it in.</li>
<li>A wrong guess costs nothing but time. Try again until the clock runs out.</li>
<li>Your answer is ranked, and your operator breaks through walls to match. Press <strong>Continue</strong> or Enter when you are ready.</li>
<li>After the seventh question you see your score, your stats and every answer that would have counted.</li>
</ol>

<h2>The seven question types</h2>
${Object.entries(CATEGORIES).map(([key, { label }]) => {
  const [about, examples, tip] = TYPES[key];
  return `<h3>${label}</h3><p>${about} There are ${count(key)} questions of this type.</p><ul>${examples.map(e => `<li>${e}</li>`).join('')}</ul><p><em>Tip:</em> ${tip}</p>`;
}).join('')}

<h2>Typing your answer</h2>
<p>You do not need exact spelling or accents: "jager" counts as Jäger. Common nicknames such as "valk" or "monty" work too. When the game has to change what you typed, it shows you the correction, puts the full name in the box and waits. Press lock in again to accept it, or edit it first. A real name that simply does not fit the question is never "corrected" into one that does.</p>

<h2>Ranks and points</h2>
<p>Every accepted answer has a rank, named after the ranked ladder. The rank sets your points and how many walls you break.</p>
${table(['Rank', 'Points', 'Walls'], [['Unranked (no answer)', 0, 'none: you bounce off'], ...ladder.map(t => [t.name, t.score, t.walls])])}
<p><strong>Legend Division</strong> answers come with a short note on why they count, often a bit of game history. <strong>Balright</strong> is rare: it is for answers that are right on a technicality but clearly not what the question was after.</p>
<p>The best possible score is ${ROUNDS * TIERS.legend.score}. Your total for the day earns a rank too:</p>
${table(['Final score', 'Rank'], BANDS.map(b => [b.min === b.max ? b.min : b.max === 700 ? `${b.min} and up` : `${b.min} to ${b.max}`, b.name]))}

<h2>How to score higher</h2>
<ul>
<li><strong>Pause before the obvious answer.</strong> You have ${seconds} seconds. Spend a few of them looking past your first thought.</li>
<li><strong>Keep a safe answer in mind.</strong> If nothing clever comes, a Copper answer still beats nothing.</li>
<li><strong>Think about newer seasons and old reworks.</strong> Both ends of the game's history are full of answers people skip.</li>
<li><strong>Read the question twice.</strong> "Attacker", "primary" and "past or present" change what counts.</li>
<li><strong>Study the debrief.</strong> Open each round on the results screen to see the whole list and what each answer was worth.</li>
</ul>

<h2>The breach</h2>
<p>Your points are shown as walls. The run is one long line of rooms: each question starts where the last one ended, and there is always another wall ahead, so you do not know how far you will get until you stop. You can choose any of these:</p>
${table(['Operator', 'How they get through'], Object.values(RUNNERS).map(r => [r.name, r.move]))}
<p>The route has ${ROOMS.length} rooms across ${MAPS.length} maps, enough for a perfect game. It runs through ${MAPS.filter(m => !m.ranked).map(m => m.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())).join(', ')}, and then into the ranked map pool. The rooms are our own pixel impressions, not the real layouts.</p>

<h2>Streaks and your record</h2>
<p>Play on consecutive days to build a streak. The service record keeps your games played, current and best streak, best and average score, how often you have landed each rank, and your last 30 results. Longer streaks unlock new colours for your recon drone. All of it is stored in a cookie on your device, so there is no account to create.</p>
<p><a href="./">Play today's game</a> · <a href="faq.html">Read the FAQ</a></p>`;

export const FAQ = [
  ['The game', [
    ['What is Siegeillion?', 'A free daily trivia game about Rainbow Six Siege, made by fans. You get seven questions and score more for rarer answers.'],
    ['When does a new game start?', 'At midnight New York time. The results screen counts down to it.'],
    ['Can I replay today’s game?', 'No. There is one game a day, and opening the site again shows the result you already have.'],
    ['Does everyone get the same questions?', 'Yes. The seven questions are chosen from the date, so friends can compare scores for the same day.'],
    ['Is it free?', 'Yes. There is nothing to buy. The results screen carries advertisements.'],
  ]],
  ['Answering', [
    ['Why was my answer rejected?', 'Either it does not fit the question or the game did not recognise it. Check for words such as "attacker", "primary" or a floor number, then try another before the clock runs out.'],
    ['Why did the game change what I typed?', 'It corrects small typos and nicknames. Nothing is scored until you confirm the corrected name.'],
    ['What if I run out of time?', 'That question scores nothing and you move on to the next one when you press Continue.'],
    ['Does the clock ever pause?', 'Opening the menu, settings or the how-to-play panel during a question pauses it. Reloading the page does not: the clock carries on.'],
    ['What counts for a bomb site question?', 'Either room of a bomb site. If a site is two rooms, naming one of them is enough.'],
  ]],
  ['Accuracy', [
    ['How do I report a wrong answer?', `Email ${SITE.email} with the question, the answer and what you think it should be. A link or a season number helps.`],
    ['How up to date are the answers?', 'The operator roster runs through September 2026 (Year 11 Season 3). Weapons and gadgets run through June 2026. Bomb sites and room names were gathered in December 2026.'],
    ['Are the answers always right?', 'Not necessarily. The questions are written by fans. Weapon stats are estimates, and bomb sites and room names come from community guides that sometimes disagree. Those questions are marked unverified.'],
    ['Why is one answer worth more than another?', 'The ranks are judged by hand on how likely most players are to think of it. They are not measured from other people’s games, so you may disagree with some.'],
    ['What is a Balright answer?', 'One that is technically correct but misses the point of the question. There are only a few.'],
  ]],
  ['Your stats', [
    ['Do I need an account?', 'No. Your stats, today’s progress and your settings are kept in one cookie in your browser.'],
    ['Why have my stats disappeared?', 'The cookie lives in one browser on one device. Clearing cookies, using a private window or switching device starts a new record. Safari also removes this kind of cookie if you do not visit for 7 days.'],
    ['Why did my streak reset?', 'A streak ends if you miss a day. Days are counted on New York time.'],
    ['Can I share my result without spoiling answers?', 'Yes. "Copy result" gives your score, walls broken and one coloured symbol per round, with no answers.'],
  ]],
  ['Settings and devices', [
    ['Can I play on a phone?', 'Yes. The game works in current phone and desktop browsers.'],
    ['How do I turn off sound?', 'Use the speaker button at the side of the screen.'],
    ['Can I skip the breach animation?', 'Turn on low-power mode in settings.'],
    ['Is there a colorblind option?', 'Yes, in settings. Ranks are also always written out by name.'],
  ]],
  ['About', [
    ['Is this an official Ubisoft game?', 'No. Siegeillion is an unofficial fan project and is not affiliated with or endorsed by Ubisoft.'],
    ['How do I contact you?', `Email ${SITE.email}.`],
    ['What do you do with my data?', 'We keep no database about you. The privacy page explains the game’s cookie and the cookies used for advertising.'],
  ]],
];

export const faqBody = () => `<h1>Frequently asked questions</h1>
${FAQ.map(([section, items]) => `<h2>${section}</h2>${items.map(([q, a]) => `<h3>${q}</h3><p>${a.replace(SITE.email, `<a href="mailto:${SITE.email}">${SITE.email}</a>`)}</p>`).join('')}`).join('')}
<p><a href="./">Play today's game</a> · <a href="guide.html">Read the full guide</a></p>`;

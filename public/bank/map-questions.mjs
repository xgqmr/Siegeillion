// Bomb site and map room questions, built from map-data.mjs. Answers are single room names:
// either half of a bomb site counts.
import { RANKED_MAPS, FLOORS, MAP_DATA_VERIFIED, MAP_DATA_DATE } from './map-data.mjs';
import { normalize } from '../rules.mjs';

const RANKS = ['copper', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'champion'];
// Names people usually shorten.
const SHORT = {
  'CCTV Room': ['cctv', 'cams'], 'CEO Office': ['ceo'], 'Executive Lounge': ['exec', 'executive'], "Tellers' Office": ['tellers', 'teller'],
  'Snowmobile Garage': ['snowmobile'], 'Wine Cellar': ['wine'], 'Customs Inspection': ['customs'], 'Ventilation Room': ['vent room', 'ventilation'],
  'Meeting Room': ['meeting'], 'Master Bedroom': ['master bed'], 'Coast Guard Meeting Room': ['coast guard', 'coast guard meeting'],
  'Commander’s Office': ['commanders', 'commander office'], 'Kitchen Cooking': ['cooking'], 'Kitchen Service': ['service'],
  'Cocktail Lounge': ['cocktail'], 'Dorms Main Hall': ['dorms', 'dorms main'], 'Kids Dorms': ['kids'], 'Command Center': ['command'],
  'Weapon Maintenance': ['maintenance'], 'Vault Checkpoint': ['checkpoint'], 'Hookah Lounge': ['hookah'], 'Billiards Room': ['billiards'],
};

function aliasesFor(name, siblings) {
  const aliases = [...(SHORT[name] || [])];
  const bare = name.replace(/ (Room|Office)$/, '');
  // "Trophy Room" can be typed as "trophy", unless the map also has a room called just that.
  if (bare !== name && !siblings.some(other => normalize(other) === normalize(bare))) aliases.push(bare);
  return aliases;
}

// siteRooms: [{ map, floor, name }]
const siteRooms = RANKED_MAPS.flatMap(map => map.sites.flatMap(site => {
  const [floor, rest] = [site.slice(0, site.indexOf(':')), site.slice(site.indexOf(':') + 1)];
  return rest.split(' + ').map(part => {
    const split = part.match(/^(B|\dF):(.+)$/);
    return { map: map.name, floor: split ? split[1] : floor, name: split ? split[2] : part };
  });
}));
const unique = list => [...new Set(list)];
const roomsOn = map => unique([
  ...siteRooms.filter(r => r.map === map.name).map(r => r.name),
  ...Object.values(map.rooms).flatMap(text => text.split(', ')),
]);

// Every room name a map question knows, by map. Used so a real but wrong room is never "corrected".
export const ROOM_NAMES = Object.fromEntries(RANKED_MAPS.map(map => [map.name, roomsOn(map)]));
export const ALL_ROOMS = unique(Object.values(ROOM_NAMES).flat());

// `names` is ordered best known first. `rare` becomes the 100-point answer.
function prompt(id, category, text, names, rare, quip, siblings, map) {
  const rest = names.filter(n => n !== rare);
  const answers = [...rest.map((name, i) => ({ answer: name, tier: RANKS[Math.floor((i * RANKS.length) / rest.length)] })), { answer: rare, tier: 'legend', quip }]
    .map(a => { const aliases = aliasesFor(a.answer, siblings); return aliases.length ? { ...a, aliases } : a; });
  return { id, category, text, answerType: 'room', ...(map ? { map } : {}), asOf: MAP_DATA_DATE, ...(MAP_DATA_VERIFIED ? {} : { unverified: true }), answers };
}

const ordinalFloor = floor => (floor === 'B' ? 'basement' : FLOORS[floor]);
const HISTORY = {
  'Villa|B': 'Part of the basement site added when Villa was updated in Y11S3.',
  'Chalet|1F': 'Dining took over as a site where Trophy used to be.',
};

export function bombSitePrompts() {
  const perMap = RANKED_MAPS.flatMap(map => Object.keys(FLOORS).flatMap(floor => {
    const names = unique(siteRooms.filter(r => r.map === map.name && r.floor === floor).map(r => r.name));
    if (!names.length) return [];
    const history = HISTORY[`${map.name}|${floor}`];
    const rare = history && floor === '1F' ? 'Dining' : names.at(-1);
    return [{ text: `Name a ${ordinalFloor(floor)} bomb site room on ${map.name}`, names, rare, quip: history || 'The half of the site people forget to say.', map: map.name }];
  }));

  // Across every map: names used by many sites are the obvious ones.
  const spread = name => unique(siteRooms.filter(r => r.name === name).map(r => r.map)).length;
  const byFame = names => unique(names).sort((a, b) => spread(b) - spread(a));
  const anywhere = [
    ...['B', '1F', '2F'].map(floor => ({ text: `Name a ${ordinalFloor(floor)} bomb site room on any ranked map`, names: byFame(siteRooms.filter(r => r.floor === floor).map(r => r.name)) })),
    { text: 'Name a bomb site room that appears on two or more ranked maps', names: byFame(siteRooms.map(r => r.name).filter(name => spread(name) >= 2)) },
  ].map(q => ({ ...q, rare: q.names.at(-1), quip: 'About as deep a bomb site cut as there is.' }));

  // One map, any floor.
  const perMapAnyFloor = RANKED_MAPS.map(map => {
    const names = unique(siteRooms.filter(r => r.map === map.name).map(r => r.name));
    const [rare, history] = map.name === 'Villa' ? ['Art Storage', HISTORY['Villa|B']] : map.name === 'Chalet' ? ['Dining', HISTORY['Chalet|1F']] : [names.at(-1), null];
    return { text: `Name a bomb site room on ${map.name}`, names, rare, quip: history || 'The half of the site people forget to say.', map: map.name };
  });

  // New questions go last, so existing question ids stay put.
  return [...perMap, ...anywhere, ...perMapAnyFloor].map((q, i) => prompt(`bombsite-${i + 1}`, 'bombsite', q.text, q.names, q.rare, q.quip, q.map ? ROOM_NAMES[q.map] : ALL_ROOMS, q.map));
}

// Site rooms are the best known, then ordinary rooms, then stairs, halls and doorways.
function familiarity(name, map) {
  if (siteRooms.some(r => r.map === map && r.name === name)) return 0;
  if (/^(Lobby|Kitchen|Bathroom|Garage|Bar|Office|Vault|Lockers)$/.test(name)) return 1;
  return /Stair|Hall|Corridor|Entrance|Connector|Ramp/.test(name) ? 3 : 2;
}

export function roomPrompts() {
  return RANKED_MAPS.map((map, i) => {
    const names = [...ROOM_NAMES[map.name]].sort((a, b) => familiarity(a, map.name) - familiarity(b, map.name));
    return prompt(`room-${i + 1}`, 'room', `Name a room on ${map.name}`, names, map.rare, 'A callout very few players ever use.', ROOM_NAMES[map.name], map.name);
  });
}

// The route Oryx and friends breach through: every Siege map, two or three rooms each, always in this order.
// Unranked maps come first, then the ranked pool (as of December 2026). 71 rooms = the start plus 70 walls,
// the most one game can break. The art is original pixel impressions, not copies of game art or layouts.
//
// Props are drawn with box(x, up, width, height, color) and circle(x, up, radius, color):
// x from the room's left edge (the wall covers the first 12), `up` counting upward from the floor.

const DARK = '#14110e';
const LIGHT = '#e8e2d0';
const WOOD = '#6a4a2c';
const WOOD_DARK = '#4a331f';
const METAL = '#8d97a5';
const GOLD = '#c9a74a';

const PROPS = {
  window(box, circle, x, glass = '#9fc6d8', w = 32, h = 30) {
    box(x - 2, 92, w + 4, h + 4, DARK); box(x, 90, w, h, glass); box(x + w / 2 - 1, 90, 2, h, LIGHT); box(x, 90 - h / 2, w, 2, LIGHT);
  },
  sofa(box, circle, x, color = '#a4503c') { box(x, 40, 50, 24, color); box(x + 3, 28, 44, 16, color); box(x - 4, 32, 9, 32, color); box(x + 45, 32, 9, 32, color); box(x + 3, 28, 44, 2, '#0004'); },
  table(box, circle, x, color = WOOD) { box(x, 24, 40, 5, color); box(x + 3, 19, 4, 19, WOOD_DARK); box(x + 33, 19, 4, 19, WOOD_DARK); box(x + 8, 32, 6, 8, LIGHT); box(x + 24, 28, 9, 4, '#b8341f'); },
  desk(box, circle, x, color = WOOD) { box(x, 24, 44, 5, color); box(x + 3, 19, 5, 19, color); box(x + 36, 19, 5, 19, color); box(x + 10, 46, 24, 18, '#20242c'); box(x + 12, 44, 20, 13, '#3fd6ff'); box(x + 20, 28, 4, 4, '#20242c'); },
  shelf(box, circle, x, color = '#5f8f55') { box(x, 74, 40, 74, WOOD_DARK); for (const up of [66, 46, 26]) { for (let i = 3; i < 36; i += 7) box(x + i, up, 4, 11 + (i % 3), i % 2 ? color : LIGHT); box(x, up - 13, 40, 3, WOOD); } },
  crates(box, circle, x, color = '#c9a24a') { for (const [dx, up] of [[0, 20], [24, 20], [12, 41]]) { box(x + dx, up, 22, 20, color); box(x + dx, up, 22, 2, '#0003'); box(x + dx + 2, up - 9, 18, 2, '#0004'); } },
  barrels(box, circle, x, color = '#4d6a58') { for (const dx of [0, 18]) { box(x + dx, 30, 16, 30, color); for (const up of [30, 20, 8]) box(x + dx - 1, up, 18, 3, '#2a2e36'); } },
  bed(box, circle, x, color = '#34539a') { box(x, 40, 6, 40, WOOD_DARK); box(x + 6, 20, 52, 12, color); box(x + 8, 28, 15, 8, LIGHT); box(x + 6, 8, 52, 4, WOOD); box(x + 54, 8, 4, 8, WOOD_DARK); },
  counter(box, circle, x, color = WOOD) { box(x, 32, 62, 4, LIGHT); box(x + 2, 28, 58, 28, color); for (let i = 8; i < 58; i += 16) box(x + i, 24, 2, 20, '#0004'); for (const dx of [8, 30]) { box(x + dx, 46, 4, 14, '#5f8f55'); box(x + dx + 1, 50, 2, 4, '#5f8f55'); } },
  bike(box, circle, x, color = '#b8341f') { circle(x + 8, 11, 11, '#101014'); circle(x + 42, 11, 11, '#101014'); circle(x + 8, 11, 4, METAL); circle(x + 42, 11, 4, METAL); box(x + 8, 26, 34, 9, color); box(x + 16, 32, 20, 7, color); box(x + 38, 36, 4, 18, METAL); box(x + 32, 38, 14, 3, METAL); },
  car(box, circle, x, color = '#34539a') { box(x, 28, 62, 16, color); box(x + 12, 42, 32, 15, color); box(x + 16, 39, 11, 10, '#9fc6d8'); box(x + 30, 39, 11, 10, '#9fc6d8'); circle(x + 14, 10, 9, '#101014'); circle(x + 48, 10, 9, '#101014'); circle(x + 14, 10, 3, METAL); circle(x + 48, 10, 3, METAL); box(x + 57, 24, 4, 4, '#ffd166'); },
  plant(box, circle, x, color = '#39924f') { box(x + 4, 14, 14, 14, '#b0603f'); circle(x + 11, 30, 12, color); circle(x + 5, 40, 8, color); circle(x + 16, 44, 9, color); },
  lockers(box, circle, x, color = '#5a7488') { for (let i = 0; i < 3; i++) { box(x + i * 16, 68, 15, 68, color); for (const up of [60, 54]) box(x + i * 16 + 3, up, 9, 2, DARK); box(x + i * 16 + 11, 34, 2, 7, LIGHT); } },
  rack(box, circle, x, color = '#35d399') { box(x, 74, 34, 74, '#20242c'); for (let up = 68; up > 8; up -= 9) { box(x + 3, up, 28, 6, '#333a46'); box(x + 5, up - 2, 3, 2, color); box(x + 10, up - 2, 3, 2, up % 2 ? '#ff4d4d' : color); } },
  guns(box, circle, x) { box(x, 76, 52, 42, WOOD_DARK); for (const up of [68, 56, 44]) { box(x + 6, up, 36, 4, '#20242c'); box(x + 6, up - 4, 7, 6, '#20242c'); box(x + 22, up - 4, 4, 5, '#20242c'); } },
  neon(box, circle, x, color = '#ff4fa0') { box(x, 90, 54, 24, '#150f18'); box(x + 5, 86, 44, 3, color); box(x + 5, 71, 44, 3, '#3fd6ff'); box(x + 13, 81, 28, 6, '#ffb23f'); },
  flag(box, circle, x, a = '#34539a', b = LIGHT) { box(x, 100, 3, 100, GOLD); box(x + 3, 98, 30, 22, a); box(x + 3, 90, 30, 7, b); },
  hearth(box, circle, x) { box(x, 50, 56, 50, '#7d7a76'); box(x + 5, 38, 46, 3, '#5d5a57'); box(x + 13, 34, 30, 34, DARK); box(x + 19, 18, 18, 18, '#e8641f'); box(x + 23, 26, 10, 14, '#ffb23f'); box(x + 27, 30, 4, 8, '#ffe08a'); box(x - 4, 56, 64, 6, WOOD); },
  vault(box, circle, x) { circle(x + 36, 46, 36, '#4a4f58'); circle(x + 36, 46, 30, '#8c939e'); circle(x + 36, 46, 20, '#737a86'); circle(x + 36, 46, 6, GOLD); box(x + 35, 62, 3, 32, '#d9dde4'); box(x + 20, 47, 32, 3, '#d9dde4'); },
  boxes(box, circle, x) { for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) { box(x + i * 14, 72 - row * 16, 12, 14, METAL); box(x + i * 14 + 5, 66 - row * 16, 2, 3, DARK); } },
  screens(box, circle, x) { for (const [dx, up] of [[0, 90], [25, 90], [0, 68], [25, 68]]) { box(x + dx, up, 23, 19, '#20242c'); box(x + dx + 2, up - 2, 19, 13, dx === 25 && up === 68 ? '#35d399' : '#3fd6ff'); } box(x, 30, 48, 6, '#333a46'); box(x + 6, 24, 4, 24, '#20242c'); box(x + 38, 24, 4, 24, '#20242c'); },
  arch(box, circle, x, sky = '#8fb8d0') { circle(x + 24, 66, 24, '#f2dfb8'); box(x, 66, 48, 66, '#f2dfb8'); circle(x + 24, 64, 19, sky); box(x + 5, 64, 38, 64, sky); box(x + 5, 24, 38, 24, '#6d8a4a'); box(x + 20, 54, 8, 32, '#2f5a38'); },
  lamps(box, circle, x, color = '#d9a441') { for (const dx of [0, 70]) { box(x + dx, 118, 1, 28, DARK); box(x + dx - 8, 90, 17, 8, color); box(x + dx - 5, 82, 11, 3, '#ffe0a0'); } },
  portholes(box, circle, x, glass = '#8fc4ee') { for (const dx of [10, 46, 82]) { circle(x + dx, 70, 11, METAL); circle(x + dx, 70, 8, glass); } },
  pooltable(box, circle, x) { box(x, 26, 58, 8, WOOD); box(x + 3, 28, 52, 3, '#2f7a44'); box(x + 5, 18, 5, 18, WOOD_DARK); box(x + 48, 18, 5, 18, WOOD_DARK); circle(x + 22, 31, 2, LIGHT); circle(x + 34, 31, 2, '#d8312b'); },
  water(box, circle, x, color = '#2fb4d8') { box(x, 12, 70, 12, '#e8e2d0'); box(x + 4, 9, 62, 8, color); for (let i = 8; i < 60; i += 14) box(x + i, 7, 7, 1, LIGHT); box(x + 60, 28, 2, 18, METAL); box(x + 66, 28, 2, 18, METAL); box(x + 60, 28, 8, 2, METAL); },
  column(box, circle, x, color = '#cfc9ba') { box(x, 118, 16, 118, color); box(x - 3, 118, 22, 6, color); box(x - 3, 8, 22, 8, color); box(x + 4, 110, 2, 100, '#0002'); box(x + 10, 110, 2, 100, '#0002'); },
  frame(box, circle, x, color = '#7a9a62') { box(x, 88, 30, 24, GOLD); box(x + 3, 85, 24, 18, color); box(x + 8, 76, 14, 9, '#0003'); },
  tank(box, circle, x, color = '#35d399') { box(x, 8, 26, 8, '#333a46'); box(x + 2, 70, 22, 62, '#9fc6d855'); box(x + 3, 54, 20, 46, color); circle(x + 9, 30, 2, LIGHT); circle(x + 17, 44, 3, LIGHT); box(x, 76, 26, 6, '#333a46'); },
  ferris(box, circle, x, wall = '#4a3a63') { circle(x + 32, 48, 32, '#d9dde4'); circle(x + 32, 48, 28, wall); box(x + 31, 78, 2, 60, '#d9dde4'); box(x + 2, 49, 60, 2, '#d9dde4'); for (const [dx, up] of [[32, 78], [32, 18], [4, 52], [60, 52]]) circle(x + dx, up, 5, '#e8641f'); },
  booth(box, circle, x, color = '#b8341f') { box(x, 44, 46, 44, color); for (let i = 0; i < 46; i += 11) box(x + i, 56, 6, 12, LIGHT); box(x + 10, 30, 26, 16, DARK); },
  slots(box, circle, x, color = '#b8341f') { for (const dx of [0, 24]) { box(x + dx, 58, 20, 58, color); box(x + dx + 3, 50, 14, 12, LIGHT); for (let i = 4; i < 16; i += 4) box(x + dx + i, 46, 3, 5, '#d8312b'); box(x + dx + 3, 32, 14, 4, GOLD); circle(x + dx + 10, 62, 4, '#ffd166'); } },
  stove(box, circle, x) { box(x, 30, 56, 30, '#cfd3d6'); box(x + 4, 24, 22, 18, '#333a46'); circle(x + 40, 33, 4, DARK); box(x + 34, 40, 14, 8, METAL); box(x, 92, 56, 22, WOOD); box(x + 27, 90, 2, 18, WOOD_DARK); },
  seats(box, circle, x, color = '#3a4d7c') { for (const dx of [0, 34, 68]) { box(x + dx, 46, 13, 46, color); box(x + dx, 22, 28, 9, color); box(x + dx + 2, 52, 9, 8, LIGHT); } },
  skyline(box, circle, x) { box(x - 2, 100, 70, 70, DARK); box(x, 98, 66, 66, '#1c2348'); for (const [dx, h] of [[2, 30], [16, 46], [30, 24], [42, 52], [56, 34]]) { box(x + dx, 32 + h, 9, h, '#0d1126'); for (let up = 36; up < 28 + h; up += 7) box(x + dx + 3, up, 3, 2, '#ffd166'); } },
  shoji(box, circle, x) { for (let i = 0; i <= 56; i += 14) box(x + i, 100, 2, 100, WOOD); for (let up = 18; up <= 100; up += 20) box(x, up, 58, 2, WOOD); },
  tree(box, circle, x, color = '#2f7a44') { box(x + 10, 40, 7, 40, WOOD); circle(x + 13, 52, 18, color); circle(x + 4, 42, 10, color); circle(x + 24, 44, 11, color); },
  palms(box, circle, x) { box(x + 14, 62, 4, 62, WOOD); box(x, 66, 17, 4, '#2f7a44'); box(x + 15, 66, 17, 4, '#2f7a44'); box(x + 6, 72, 20, 4, '#39924f'); circle(x + 14, 60, 3, WOOD_DARK); },
  laundry(box, circle, x) { box(x, 92, 74, 1, DARK); box(x + 8, 91, 14, 18, '#f2c14e'); box(x + 28, 91, 12, 14, LIGHT); box(x + 46, 91, 16, 20, '#3fd6ff'); },
  statue(box, circle, x, color = '#cfc9ba') { box(x, 20, 28, 20, '#8c939e'); box(x + 8, 52, 12, 32, color); circle(x + 14, 60, 8, color); box(x + 2, 50, 8, 4, color); box(x + 18, 58, 8, 4, color); },
  targets(box, circle, x) { for (const dx of [12, 52]) { box(x + dx - 1, 40, 3, 40, WOOD); circle(x + dx, 52, 15, LIGHT); circle(x + dx, 52, 10, '#d8312b'); circle(x + dx, 52, 5, LIGHT); circle(x + dx, 52, 2, DARK); } },
  pipes(box, circle, x, color = '#8a8f99') { for (const [up, h] of [[96, 8], [82, 5]]) box(x, up, 80, h, color); box(x + 16, 96, 8, 96, color); box(x + 14, 48, 12, 6, '#d8312b'); circle(x + 20, 62, 7, '#d8312b'); circle(x + 20, 62, 3, color); },
  board(box, circle, x, color = '#2f5f46') { box(x, 92, 56, 30, DARK); box(x + 2, 90, 52, 26, color); for (const up of [84, 76, 70]) box(x + 8, up, 30 + (up % 7) * 2, 2, LIGHT); },
  hay(box, circle, x) { for (const [dx, up] of [[0, 18], [26, 18], [13, 35]]) { box(x + dx, up, 25, 16, '#c9a24a'); box(x + dx, up - 5, 25, 2, '#9a7a30'); } },
  stairs(box, circle, x, color = WOOD) { for (let i = 0; i < 7; i++) { box(x + i * 9, 10 + i * 10, 10, 10 + i * 10, color); box(x + i * 9, 10 + i * 10, 10, 2, '#fff3'); } },
  tent(box, circle, x, color = '#4d6a3a') { for (let up = 4; up <= 52; up += 4) box(x + up * 0.6, up, 64 - up * 1.2, 4, color); box(x + 26, 26, 12, 26, DARK); },
  anchor(box, circle, x) { circle(x + 20, 80, 8, METAL); circle(x + 20, 80, 4, DARK); box(x + 18, 72, 4, 40, METAL); box(x + 8, 64, 24, 4, METAL); box(x + 4, 40, 32, 4, METAL); box(x + 4, 50, 4, 14, METAL); box(x + 32, 50, 4, 14, METAL); },
};

const room = (name, ...props) => ({ name, props });
const map = (name, style, wall, trim, floor, line, rooms) => ({ name, style, wall, trim, floor, line, rooms });
const ranked = entry => ({ ...entry, ranked: true });

export const MAPS = [
  // ------------------------------------------------------------ unranked
  map('HOUSE', 'stripes', '#6d7f74', '#647569', '#6b4a30', '#523722', [
    room('LIVING ROOM', ['sofa', 90], ['window', 26], ['frame', 104]),
    room('KITCHEN', ['stove', 24], ['table', 104], ['window', 108]),
    room('BEDROOM', ['bed', 30, '#a4503c'], ['window', 108], ['plant', 128]),
  ]),
  map('HEREFORD BASE', 'panels', '#7c8466', '#69705a', '#55503f', '#3f3b2f', [
    room('SHOOTING RANGE', ['targets', 56], ['crates', 14, '#7d6a44']),
    room('ARMORY', ['guns', 26], ['lockers', 94, '#586a4a']),
  ]),
  map('FAVELA', 'bricks', '#b0603f', '#8a4730', '#5d574e', '#48433c', [
    room('ALLEY', ['laundry', 66], ['barrels', 24, '#2f9a8a'], ['window', 28, '#2a2620']),
    room('ROOFTOP', ['skyline', 28], ['pipes', 74]),
  ]),
  map('YACHT', 'planks', '#d8d2c2', '#b9b09a', '#8a5c38', '#6a4630', [
    room('BRIDGE', ['window', 24, '#6fb4d8', 56, 34], ['screens', 96]),
    room('CARGO HOLD', ['anchor', 22], ['crates', 80, '#9a7a4a'], ['portholes', 40]),
  ]),
  map('SKYSCRAPER', 'plain', '#d8ccb0', '#c4b597', '#5a4a34', '#43372a', [
    room('TEA ROOM', ['shoji', 88], ['table', 30, '#8a2f24'], ['lamps', 36, '#d8402f']),
    room('LOUNGE', ['skyline', 24], ['sofa', 100, '#6a1f2a']),
    room('BONSAI GARDEN', ['tree', 28], ['water', 72], ['lamps', 40, '#d8402f']),
  ]),
  map('THEME PARK', 'stripes', '#4a3a63', '#5c4478', '#3f3648', '#2e2735', [
    room('FERRIS WHEEL', ['ferris', 26], ['booth', 104]),
    room('HAUNTED HALL', ['frame', 28, '#2a1a12'], ['statue', 70, '#8a7fb0'], ['lamps', 40, '#7fd08a']),
  ]),
  map('TOWER', 'panels', '#3c4a5c', '#33404f', '#4a3b34', '#382c27', [
    room('GIFT SHOP', ['shelf', 24, '#ff4fa0'], ['counter', 84]),
    room('OBSERVATION DECK', ['window', 22, '#1c2348', 118, 52], ['plant', 126]),
  ]),
  map('PRESIDENTIAL PLANE', 'plain', '#cdd3da', '#aab2bd', '#2f3f66', '#233054', [
    room('CABIN', ['portholes', 28], ['seats', 42]),
    room('PRESS OFFICE', ['portholes', 28], ['desk', 40], ['flag', 112]),
  ]),
  map('EMERALD PLAINS', 'panels', '#2f5c44', '#274d39', '#5a3d26', '#43301d', [
    room('LIBRARY', ['shelf', 24, '#c9a74a'], ['shelf', 108, '#b8341f'], ['sofa', 62, '#6a4a2c']),
    room('DINING HALL', ['table', 36], ['table', 84], ['frame', 66]),
  ]),
  map('CLOSE QUARTER', 'plain', '#9aa3ad', '#858e98', '#5b6068', '#464a51', [
    room('KILL HOUSE', ['targets', 48], ['crates', 16, '#69705a']),
    room('CONTAINER YARD', ['barrels', 24, '#d8312b'], ['crates', 70, '#34539a'], ['barrels', 124]),
  ]),
  map('STADIUM ALPHA', 'plain', '#2c3350', '#242a44', '#2f7a44', '#256037', [
    room('GREENHOUSE', ['plant', 24], ['plant', 52], ['tree', 96], ['window', 62, '#bfe8d0']),
    room('SCOREBOARD', ['board', 54, '#1c2348'], ['seats', 40, '#d8312b']),
  ]),
  map('STADIUM BRAVO', 'plain', '#50342c', '#442c25', '#2f7a44', '#256037', [
    room('PRESS BOX', ['screens', 28], ['desk', 94]),
    room('LOCKER ROOM', ['lockers', 24, '#34539a'], ['lockers', 102, '#34539a']),
  ]),
  // ------------------------------------------------------------ ranked
  ranked(map('OREGON', 'stripes', '#7c4436', '#6a382c', '#5a4128', '#43301d', [
    room('BARN', ['hay', 40], ['window', 104, '#d99a5a']),
    room('DORMS', ['bed', 24, '#586a4a'], ['bed', 90, '#586a4a'], ['window', 64]),
    room('BASEMENT', ['pipes', 22], ['barrels', 80], ['crates', 108]),
  ])),
  ranked(map('CLUBHOUSE', 'planks', '#2a2430', '#201b25', '#33282a', '#241c1e', [
    room('BAR', ['neon', 30], ['counter', 76]),
    room('GARAGE', ['bike', 28], ['bike', 92, '#34539a'], ['neon', 58, '#ffd166']),
    room('GAME ROOM', ['pooltable', 50], ['frame', 24, '#b8341f'], ['lamps', 44]),
  ])),
  ranked(map('CONSULATE', 'plain', '#8b8f99', '#777b85', '#4a2f33', '#382226', [
    room('LOBBY', ['flag', 26], ['column', 80], ['column', 130]),
    room('OFFICE', ['window', 24, '#bcd4e0'], ['desk', 78], ['plant', 128]),
    room('GARAGE', ['car', 40], ['barrels', 112, '#34539a']),
  ])),
  ranked(map('KAFE DOSTOYEVSKY', 'stripes', '#5c2f36', '#6c3a42', '#4b3526', '#372619', [
    room('DINING ROOM', ['table', 24, '#c9b08a'], ['table', 100, '#c9b08a'], ['lamps', 44]),
    room('COCKTAIL LOUNGE', ['shelf', 24], ['counter', 80]),
    room('KITCHEN', ['stove', 28], ['stove', 94], ['lamps', 56]),
  ])),
  ranked(map('BANK', 'stripes', '#b9b2a2', '#cfc9ba', '#6e6a62', '#57544e', [
    room('LOBBY', ['column', 24], ['counter', 56, '#4d6a58'], ['column', 134]),
    room('CCTV ROOM', ['screens', 30], ['rack', 104]),
    room('VAULT', ['vault', 28], ['boxes', 102]),
  ])),
  ranked(map('BORDER', 'plain', '#a99873', '#867757', '#6c6455', '#524b40', [
    room('CUSTOMS', ['board', 90], ['desk', 28], ['window', 32, '#e9b872']),
    room('INSPECTION BAY', ['car', 34, '#d9c9a0'], ['crates', 108, '#6d5a36']),
    room('ARMORY LOCKERS', ['lockers', 28, '#867757'], ['guns', 94]),
  ])),
  ranked(map('CHALET', 'logs', '#8a5c38', '#6f4829', '#6a4630', '#4d3222', [
    room('GREAT ROOM', ['hearth', 84], ['window', 28, '#a9c8e6']),
    room('MASTER BEDROOM', ['bed', 36, '#b8341f'], ['window', 110, '#a9c8e6']),
    room('WINE CELLAR', ['shelf', 24, '#6a1f2a'], ['barrels', 80, '#6a4a2c'], ['shelf', 116, '#6a1f2a']),
  ])),
  ranked(map('COASTLINE', 'plain', '#e6ded0', '#2e8f96', '#b9875a', '#96693f', [
    room('SUNRISE BAR', ['counter', 76, '#2e8f96'], ['palms', 30], ['neon', 82]),
    room('POOL', ['water', 46], ['palms', 20], ['palms', 118]),
    room('VIP LOUNGE', ['sofa', 34, '#7a3fb0'], ['neon', 96, '#a3e635']),
  ])),
  ranked(map('VILLA', 'plain', '#c98d5c', '#b57b4c', '#8f4f36', '#703a27', [
    room('COURTYARD', ['arch', 24], ['arch', 96]),
    room('STUDY', ['shelf', 24, '#34539a'], ['desk', 78], ['statue', 126]),
    room('TROPHY ROOM', ['statue', 32, '#c9a74a'], ['frame', 72], ['guns', 100]),
  ])),
  ranked(map('FORTRESS', 'bricks', '#c2955f', '#a37a49', '#8a6a44', '#6c5234', [
    room('COURTYARD', ['arch', 28, '#7fb8e8'], ['palms', 102]),
    room('HAMMAM', ['water', 54, '#4fd1d9'], ['arch', 20, '#4fd1d9'], ['lamps', 74]),
    room('SHISHA LOUNGE', ['sofa', 28, '#2e8f96'], ['table', 94, '#a4503c'], ['lamps', 50]),
  ])),
  ranked(map('KANAL', 'panels', '#4f6a72', '#445b62', '#4a4c52', '#383a3f', [
    room('COAST GUARD', ['screens', 28], ['flag', 100, '#d8312b']),
    room('BOAT HOUSE', ['anchor', 26], ['water', 70, '#2f7aa8'], ['portholes', 52]),
    room('SERVER ROOM', ['rack', 22], ['rack', 62], ['rack', 102]),
  ])),
  ranked(map('OUTBACK', 'stripes', '#a8763f', '#8f6232', '#9a5a34', '#7a4428', [
    room('MOTEL ROOM', ['bed', 34, '#2e8f96'], ['window', 108, '#f0a860']),
    room('GAS STATION', ['car', 30, '#d8a13a'], ['neon', 94, '#ff8a1f']),
    room('PIANO BAR', ['counter', 28], ['shelf', 108], ['lamps', 60]),
  ])),
  ranked(map('NIGHTHAVEN LABS', 'panels', '#d4dde4', '#b6c2cc', '#39485a', '#2b3745', [
    room('LABORATORY', ['tank', 28], ['tank', 62, '#3fd6ff'], ['desk', 102]),
    room('CONTROL ROOM', ['screens', 34], ['screens', 96]),
    room('STORAGE', ['crates', 24, '#34539a'], ['rack', 80], ['barrels', 124, '#d8a13a']),
  ])),
  ranked(map('LAIR', 'bricks', '#4a4650', '#37343d', '#3a3438', '#29252a', [
    room('R6 GYM', ['targets', 52], ['lockers', 104, '#4a4f59']),
    room('LABS', ['tank', 28, '#ff4d4d'], ['pipes', 66]),
    room('BUNKER', ['bed', 26, '#4d6a3a'], ['guns', 96]),
  ])),
  ranked(map('CALYPSO CASINO', 'stripes', '#6a1f3a', '#7c2846', '#2f4a3c', '#233a2e', [
    room('SLOT HALL', ['slots', 28], ['slots', 92, '#34539a']),
    room('POKER ROOM', ['pooltable', 54], ['neon', 56, '#ffd166'], ['plant', 20]),
    room('CASINO VAULT', ['vault', 30], ['boxes', 104]),
  ])),
];

// Every room in order. Index = how many walls have been broken to get there.
export const ROOMS = MAPS.flatMap(entry => entry.rooms.map(r => ({ ...r, map: entry })));

export function drawRoomArt(room, box, circle) {
  const { style, wall, trim } = room.map;
  box(0, 118, 160, 118, wall);
  if (style === 'stripes') for (let x = 4; x < 160; x += 18) box(x, 118, 3, 118, trim);
  if (style === 'planks') for (let up = 12; up < 118; up += 12) box(0, up, 160, 1, trim);
  if (style === 'logs') for (let up = 11; up < 118; up += 11) box(0, up, 160, 3, trim);
  if (style === 'panels') { box(0, 34, 160, 34, trim); for (let x = 24; x < 160; x += 40) box(x, 118, 3, 118, trim); }
  if (style === 'bricks') for (let up = 8, row = 0; up < 118; up += 8, row++) { box(0, up, 160, 1, trim); for (let x = (row % 2) * 9; x < 160; x += 18) box(x, up + 8, 1, 8, trim); }
  if (style === 'plain') box(0, 26, 160, 26, trim);
  // Wall hangings first, so furniture stands in front of them.
  const back = ['window', 'skyline', 'shoji', 'lamps', 'portholes', 'neon', 'board', 'column', 'arch', 'ferris', 'pipes'];
  const order = [...room.props].sort((a, b) => back.includes(b[0]) - back.includes(a[0]));
  for (const [prop, x, ...args] of order) {
    if (prop === 'ferris') PROPS.ferris(box, circle, x, wall);
    else PROPS[prop](box, circle, x, ...args);
  }
}

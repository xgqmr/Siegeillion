// 40 weapon questions. Answers are computed from ../weapons.mjs, so fixing a stat there fixes the question.
// `removed: true` also allows weapons that have left the game. `legend` names the 100-point pick and its blurb.
import { OPERATOR_INFO } from '../operators.mjs';

const SECONDARY = ['Handgun', 'Revolver', 'Machine Pistol', 'Shotgun Secondary'];
const primary = (w) => !SECONDARY.includes(w.class) && w.class !== 'Shield';
const secondary = (w) => SECONDARY.includes(w.class);
const cls = (...names) => (w) => names.includes(w.class);
const has = (key, test) => (w) => w[key] !== null && test(w[key]);
const sides = (w) => new Set(w.users.map((u) => OPERATOR_INFO[u].side));
const org = (name) => (w) => w.users.some((u) => OPERATOR_INFO[u].org === name);
const both = (a, b) => (w) => a(w) && b(w);

const q = (text, rule, pick, note, extra = {}) => ({ text, rule, legend: { [pick]: note }, ...extra });

export default [
  q('Name a weapon with a fire rate of 900 RPM or more', has('rpm', (v) => v >= 900), 'Reaper MK2', 'A recent machine pistol that is easy to forget.'),
  q('Name a weapon with a fire rate of 1,000 RPM or more', has('rpm', (v) => v >= 1000), 'Bearing 9', 'The Japanese machine pistol from Y1S4 Red Crow.'),
  q('Name a primary with a fire rate of 800 RPM or more', both(primary, has('rpm', (v) => v >= 800)), 'ALDA 5.56', "Maestro's LMG is quicker than most rifles."),
  q('Name a primary with a fire rate of 600 RPM or less', both(primary, has('rpm', (v) => v <= 600)), 'Mk17 CQB', "Blackbeard's rifle is slow for an assault rifle."),
  q('Name an automatic primary (rifle, SMG or LMG) at 700 RPM or less', both(cls('Assault Rifle', 'SMG', 'LMG'), has('rpm', (v) => v <= 700)), 'PARA-308', 'A BOPE rifle dating to Skull Rain.'),
  q('Name a weapon with a fire rate of 100 RPM or less', has('rpm', (v) => v <= 100), 'CSRX 300', "Kali's bolt-action, from Y4S4."),
  q('Name a weapon that does 60 damage or more', has('damage', (v) => v >= 60), 'AR-15.50', "Maverick's DMR, often skipped for the M4."),
  q('Name an assault rifle that does 45 damage or more', both(cls('Assault Rifle'), has('damage', (v) => v >= 45)), 'ARX200', 'A hard-hitting rifle shared by Nomad and Iana.'),
  q('Name an SMG that does 34 damage or more', both(cls('SMG'), has('damage', (v) => v >= 34)), 'UZK50Gi', "Thorn's Uzi-style SMG from Y6S4."),
  q('Name a primary that does 30 damage or less', both(primary, has('damage', (v) => v <= 30)), 'P10 RONI', 'A pistol conversion kit used as a primary.'),
  q('Name a pistol or revolver that does 55 damage or more', both(cls('Handgun', 'Revolver'), has('damage', (v) => v >= 55)), '1911 TACOPS', 'A rarely picked sidearm.'),
  q('Name a weapon with a magazine of 50 or more', has('mag', (v) => v >= 50), 'POF-9', "Sens's rifle from Y7S2."),
  q('Name a weapon with a magazine of 60 or more', has('mag', (v) => v >= 60), 'M249 SAW', "Gridlock's version of the M249 holds less than Capitão's."),
  q('Name a weapon with a magazine of 10 or fewer', has('mag', (v) => v <= 10), 'AR-15.50', "A DMR with a tiny magazine."),
  q('Name a primary with a magazine of 20 or fewer', both(primary, has('mag', (v) => v <= 20)), 'Type-89', "Hibana's rifle has a short magazine."),
  q('Name a weapon with exactly a 30-round magazine', has('mag', (v) => v === 30), 'ACS12', 'A shotgun with a rifle-sized magazine.'),
  q('Name a weapon with exactly a 25-round magazine', has('mag', (v) => v === 25), 'Commando 9', 'A newer SMG with a 25-round magazine.'),
  q('Name a secondary with a magazine of 15 or more', both(secondary, has('mag', (v) => v >= 15)), 'SDP 9mm', 'A sidearm few players ever see.'),
  q('Name a weapon with a reload of 4 seconds or longer', has('reload', (v) => v >= 4), 'SPAS-12', 'Shell-by-shell reloading takes a while.'),
  q('Name a weapon with a reload of 2 seconds or less', has('reload', (v) => v <= 2), 'P-10C', "Warden's quick little pistol."),
  q('Name a primary with a reload of 2.4 seconds or less', both(primary, has('reload', (v) => v <= 2.4)), 'P10 RONI', 'The RONI kit reloads like the pistol inside it.'),
  q('Name an LMG, past or present', cls('LMG'), 'Mounted LMG', "Tachanka's turret, removed in Y5S3.", { removed: true }),
  q('Name an assault rifle', cls('Assault Rifle'), 'PCX-33', "Skopós's rifle, from Y9S3."),
  q('Name an SMG', cls('SMG'), 'PDW9', 'The high-capacity SMG shared by Jackal and Osa.'),
  q('Name a shotgun', cls('Shotgun', 'Shotgun Secondary'), 'ITA12S', 'The sidearm version of the ITA12L.'),
  q('Name a DMR', cls('DMR'), 'AR-15.50', "Maverick's marksman option from Y3S3."),
  q('Name a handgun (no revolvers or machine pistols)', cls('Handgun'), 'SDP 9mm', 'A sidearm few players ever see.'),
  q('Name a revolver or hand cannon', cls('Revolver'), '.44 Vendetta', "Deimos's revolver, from Y9S1."),
  q('Name a machine pistol', cls('Machine Pistol'), 'Reaper MK2', 'A recent machine pistol that is easy to forget.'),
  q('Name a shield, past or present', cls('Shield'), 'Ballistic Shield', "The Recruit's shield, gone since the Recruit was replaced.", { removed: true }),
  q('Name a weapon only one operator can use', (w) => w.users.length === 1, 'PRB92', "Capitão's sidearm."),
  q('Name a weapon that 3 or more operators can use', (w) => w.users.length >= 3, 'Commando 9', 'Shared by some of the newest defenders.'),
  q('Name a weapon used by both attackers and defenders', (w) => sides(w).size === 2, 'Spear .308', 'Finka attacks with it and Thunderbird defends with it.'),
  q('Name a primary only attackers can use', both(primary, (w) => sides(w).size === 1 && sides(w).has('A')), 'PDW9', 'Shared by Jackal and Osa.'),
  q('Name a primary only defenders can use', both(primary, (w) => sides(w).size === 1 && sides(w).has('D')), 'PCX-33', "Skopós's rifle."),
  q('Name a weapon a GIGN operator can use', org('GIGN'), 'V308', "Lion's rifle, which no other GIGN operator carries."),
  q('Name a weapon an SAS operator can use', org('SAS'), 'FMG-9', "Smoke's folding SMG."),
  q('Name a weapon a Spetsnaz operator can use', org('Spetsnaz'), 'Spear .308', "Finka's second rifle."),
  q('Name a weapon a GSG9 operator can use', org('GSG9'), 'AUG A2', "IQ's rifle option since launch."),
  q('Name a weapon an FBI SWAT operator can use', org('SWAT'), '5.7 USG', "The other SWAT sidearm besides the M45."),
];

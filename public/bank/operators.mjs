// Roster through Y11S3 Split Fire (Noor). 78 operators.
// To add an operator: add a name here, then add it to the relevant lists in questions/.
export const OPERATORS = [
  // Attackers
  'Sledge', 'Thatcher', 'Ash', 'Thermite', 'Twitch', 'Montagne', 'Glaz', 'Fuze', 'Blitz', 'IQ',
  'Buck', 'Blackbeard', 'Capitão', 'Hibana', 'Jackal', 'Ying', 'Zofia', 'Dokkaebi', 'Lion', 'Finka',
  'Maverick', 'Nomad', 'Gridlock', 'Nøkk', 'Amaru', 'Kali', 'Iana', 'Ace', 'Zero', 'Flores',
  'Osa', 'Sens', 'Grim', 'Brava', 'Ram', 'Deimos', 'Striker', 'Rauora', 'Solid Snake',
  // Defenders
  'Smoke', 'Mute', 'Castle', 'Pulse', 'Doc', 'Rook', 'Kapkan', 'Tachanka', 'Jäger', 'Bandit',
  'Frost', 'Valkyrie', 'Caveira', 'Echo', 'Mira', 'Lesion', 'Ela', 'Vigil', 'Alibi', 'Maestro',
  'Clash', 'Kaid', 'Mozzie', 'Warden', 'Goyo', 'Wamai', 'Oryx', 'Melusi', 'Aruni', 'Thunderbird',
  'Thorn', 'Azami', 'Solis', 'Fenrir', 'Tubarão', 'Sentry', 'Skopós', 'Denari', 'Noor',
];

// Nicknames and alternate spellings. Accents are already ignored (jager = Jäger).
export const ALIASES = {
  'lord tachanka': 'Tachanka',
  'chanka': 'Tachanka',
  'jaeger': 'Jäger',
  'cap': 'Capitão',
  'cav': 'Caveira',
  'mav': 'Maverick',
  'monty': 'Montagne',
  'valk': 'Valkyrie',
  'dok': 'Dokkaebi',
  'bb': 'Blackbeard',
  'tbird': 'Thunderbird',
  'snake': 'Solid Snake',
  'mozzy': 'Mozzie',
  'thermit': 'Thermite',
};

// Generated metadata: side (A = attack, D = defense) and organisation.
export const OPERATOR_INFO = {"Sledge": {"side": "A", "org": "SAS"}, "Thatcher": {"side": "A", "org": "SAS"}, "Ash": {"side": "A", "org": "SWAT"}, "Thermite": {"side": "A", "org": "SWAT"}, "Twitch": {"side": "A", "org": "GIGN"}, "Montagne": {"side": "A", "org": "GIGN"}, "Glaz": {"side": "A", "org": "Spetsnaz"}, "Fuze": {"side": "A", "org": "Spetsnaz"}, "Blitz": {"side": "A", "org": "GSG9"}, "IQ": {"side": "A", "org": "GSG9"}, "Buck": {"side": "A", "org": "JTF2"}, "Blackbeard": {"side": "A", "org": "Navy SEAL"}, "Capitão": {"side": "A", "org": "BOPE"}, "Hibana": {"side": "A", "org": "SAT"}, "Jackal": {"side": "A", "org": "GEO"}, "Ying": {"side": "A", "org": "SDU"}, "Zofia": {"side": "A", "org": "GROM"}, "Dokkaebi": {"side": "A", "org": "707th"}, "Lion": {"side": "A", "org": "GIGN"}, "Finka": {"side": "A", "org": "Spetsnaz"}, "Maverick": {"side": "A", "org": "The Unit"}, "Nomad": {"side": "A", "org": "GIGR"}, "Gridlock": {"side": "A", "org": "SASR"}, "Nøkk": {"side": "A", "org": "Jaeger Corps"}, "Amaru": {"side": "A", "org": "APCA"}, "Kali": {"side": "A", "org": "Nighthaven"}, "Iana": {"side": "A", "org": "REU"}, "Ace": {"side": "A", "org": "Nighthaven"}, "Zero": {"side": "A", "org": "ROS"}, "Flores": {"side": "A", "org": "-"}, "Osa": {"side": "A", "org": "Nighthaven"}, "Sens": {"side": "A", "org": "Belgian SF"}, "Grim": {"side": "A", "org": "Singapore AF"}, "Brava": {"side": "A", "org": "COT"}, "Ram": {"side": "A", "org": "-"}, "Deimos": {"side": "A", "org": "Keres"}, "Striker": {"side": "A", "org": "-"}, "Rauora": {"side": "A", "org": "-"}, "Solid Snake": {"side": "A", "org": "-"}, "Smoke": {"side": "D", "org": "SAS"}, "Mute": {"side": "D", "org": "SAS"}, "Castle": {"side": "D", "org": "SWAT"}, "Pulse": {"side": "D", "org": "SWAT"}, "Doc": {"side": "D", "org": "GIGN"}, "Rook": {"side": "D", "org": "GIGN"}, "Kapkan": {"side": "D", "org": "Spetsnaz"}, "Tachanka": {"side": "D", "org": "Spetsnaz"}, "Jäger": {"side": "D", "org": "GSG9"}, "Bandit": {"side": "D", "org": "GSG9"}, "Frost": {"side": "D", "org": "JTF2"}, "Valkyrie": {"side": "D", "org": "Navy SEAL"}, "Caveira": {"side": "D", "org": "BOPE"}, "Echo": {"side": "D", "org": "SAT"}, "Mira": {"side": "D", "org": "GEO"}, "Lesion": {"side": "D", "org": "SDU"}, "Ela": {"side": "D", "org": "GROM"}, "Vigil": {"side": "D", "org": "707th"}, "Alibi": {"side": "D", "org": "GIS"}, "Maestro": {"side": "D", "org": "GIS"}, "Clash": {"side": "D", "org": "MPS"}, "Kaid": {"side": "D", "org": "GIGR"}, "Mozzie": {"side": "D", "org": "SASR"}, "Warden": {"side": "D", "org": "Secret Service"}, "Goyo": {"side": "D", "org": "FES"}, "Wamai": {"side": "D", "org": "Nighthaven"}, "Oryx": {"side": "D", "org": "-"}, "Melusi": {"side": "D", "org": "ITF"}, "Aruni": {"side": "D", "org": "Nighthaven"}, "Thunderbird": {"side": "D", "org": "-"}, "Thorn": {"side": "D", "org": "Garda"}, "Azami": {"side": "D", "org": "-"}, "Solis": {"side": "D", "org": "AFEAU"}, "Fenrir": {"side": "D", "org": "-"}, "Tubarão": {"side": "D", "org": "-"}, "Sentry": {"side": "D", "org": "-"}, "Skopós": {"side": "D", "org": "-"}, "Denari": {"side": "D", "org": "-"}, "Noor": {"side": "D", "org": "-"}};

// Most recognisable first. Breaks ties when autocorrect could mean two operators.
export const FAME_ORDER = ["Ash", "Sledge", "Thermite", "Jäger", "Rook", "Doc", "Bandit", "Pulse", "Mute", "Smoke", "Montagne", "Fuze", "Thatcher", "Caveira", "Hibana", "Twitch", "Tachanka", "Castle", "Kapkan", "IQ", "Glaz", "Blitz", "Buck", "Valkyrie", "Frost", "Echo", "Mira", "Ela", "Dokkaebi", "Capitão", "Blackbeard", "Vigil", "Lion", "Maverick", "Jackal", "Ying", "Zofia", "Finka", "Lesion", "Maestro", "Alibi", "Zero", "Ace", "Mozzie", "Kaid", "Clash", "Nomad", "Warden", "Wamai", "Gridlock", "Nøkk", "Amaru", "Kali", "Iana", "Goyo", "Oryx", "Melusi", "Aruni", "Osa", "Flores", "Thunderbird", "Thorn", "Azami", "Sens", "Grim", "Solis", "Brava", "Fenrir", "Solid Snake", "Deimos", "Ram", "Tubarão", "Skopós", "Striker", "Sentry", "Denari", "Rauora", "Noor"];

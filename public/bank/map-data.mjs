// Bomb sites and room names for the 15 ranked maps, gathered from fan guides in December 2026.
// UNVERIFIED: the guides disagree in places and room names vary between players. Fix a line here and
// every bomb site and map room question updates.
//   sites:  'floor:Room + Room'   (a split-level site gives each room its own floor: 'B:Servers + 1F:Tellers')
//   rooms:  comma-separated names per floor (site rooms are added automatically)
//   rare:   the room worth 100 on "name a room on this map"
export const MAP_DATA_VERIFIED = false;
export const MAP_DATA_DATE = 'December 2026';
export const FLOORS = { B: 'basement', '1F': '1st floor', '2F': '2nd floor', '3F': '3rd floor' };

export const RANKED_MAPS = [
  { name: 'Bank', rare: 'ATMs',
    sites: ['B:Lockers + CCTV Room', "1F:Tellers' Office + Archives", '1F:Staff Room + Open Area', '2F:CEO Office + Executive Lounge'],
    rooms: { B: 'Server Room, Vault, Blue Stairs, Main Stairs, Garage', '1F': 'Lobby, ATMs, Square, Garage Ramp, Electrical, Printer', '2F': 'Stock Trading, Conference Room, Top Main, Top Square, Banana, Janitor' } },
  { name: 'Border', rare: 'Passport Check',
    sites: ['2F:Armory Lockers + Archives', '1F:Workshop + Ventilation Room', '1F:Customs Inspection + Supply Room', '1F:Tellers + Bathroom'],
    rooms: { '1F': 'Customs Desk, Passport Check, Waiting Room, Main Lobby', '2F': 'Offices, Security Room, Break Room, East Stairs' } },
  { name: 'Chalet', rare: 'Solarium',
    sites: ['B:Wine Cellar + Snowmobile Garage', '1F:Kitchen + Dining', '1F:Bar + Gaming Room', '2F:Master Bedroom + Office'],
    rooms: { '1F': 'Trophy', '2F': 'Solarium, Bathroom, Mezzanine, Office Balcony' } },
  { name: 'Clubhouse', rare: 'Rafters',
    sites: ['B:Church + Arsenal', '1F:Bar + Stage', '2F:CCTV Room + Cash Room', '2F:Gym + Bedroom'],
    rooms: { B: 'Blue, Dirt, Bunker', '1F': 'Kitchen, Strip, Garage, Main Stairs', '2F': 'Rafters, Construction, Logistics' } },
  { name: 'Consulate', rare: 'Dispatch',
    sites: ['B:Cafeteria + Garage', 'B:Servers + 1F:Tellers', '1F:Piano + Exposition', '2F:Meeting Room + Consulate Office'],
    rooms: { B: 'Basement Hall, Yellow Stairs, Spiral Stairs', '1F': 'Lobby, Press, Visa Office, Garage Stairs', '2F': 'Admin, Projector Room, Balcony, Dispatch' } },
  { name: 'Kafe Dostoyevsky', rare: 'Cash Register',
    sites: ['1F:Kitchen Service + Kitchen Cooking', '2F:Reading Room + Fireplace Hall', '2F:Mining Room + Fireplace Hall', '3F:Bar + Cocktail Lounge'],
    rooms: { B: 'Laundry', '1F': 'Cash Register, Lobby, Freezer, Main Stairs', '2F': 'Stock Room, Mezzanine, White Stairs, East Staircase, Staff Corridor', '3F': 'Server Room, Dining Hall, Red Stairs' } },
  { name: 'Oregon', rare: 'Small Tower',
    sites: ['B:Laundry + Supply', '1F:Kitchen + Dining', '1F:Meeting + Kitchen', '2F:Kids Dorms + Dorms Main Hall'],
    rooms: { B: 'Freezer, Bunker, Pillar, Laundry Stairs, Electric', '1F': 'Small Tower, Stage, Big Tower, Lobby, Showers', '2F': 'Bunks, Attic, Trophy, Master, Big Window, White Stairs' } },
  { name: 'Villa', rare: 'Crypt',
    sites: ['B:Art Storage + Old Office', '1F:Kitchen + Dining', '2F:Aviator Room + Games Room', '2F:Trophy Room + Statuary Room'],
    rooms: { B: 'Wine Cellar, Crypt, Garage', '1F': 'Pantry, Red Hall, Living Room, Library, Piano Room, Gallery, Main Entrance', '2F': 'Study, Vault, Classical Hall, Red Stairs, Astronomy Room, Master Bedroom, Bathroom' } },
  { name: 'Coastline', rare: 'Takeaway Bar',
    sites: ['1F:Blue Bar + Sunrise Bar', '1F:Kitchen + Service Entrance', '2F:Hookah Lounge + Billiards Room', '2F:Penthouse + Theater'],
    rooms: { '1F': 'Courtyard, Lobby, Main Bar, Offices, Pool Entrance, Private Bar, Restrooms, Security Room, Cliff Balcony', '2F': 'Backstage Lounge, Bathroom, Deck Entrance, Private Bedroom, Private Lounge, Takeaway Bar' } },
  { name: 'Fortress', rare: 'Museum Stair',
    sites: ['1F:Hammam + Sitting Room', '1F:Waiting Room + Cafeteria', '2F:Bathroom + Commander’s Office', '2F:Dormitory + Games Room'],
    rooms: { '1F': 'Courtyard, Infirmary, Kitchen, Laundry, Lobby, Main Hall, Museum Stair, Music Room, Private Dining, Reception Office, Shower, Old Tower', '2F': 'Bedroom, Briefing Room, Central Stair, Museum, Office, Tower Hall' } },
  { name: 'Kanal', rare: 'Model Room',
    sites: ['B:Kayaks + Supply Room', '1F:Coast Guard Meeting Room + Lounge', '1F:Security Room + Map Room', '2F:Radar Room + Server Room'],
    rooms: { B: 'Bathroom, Diving Room, Lockers, Pipes, Showers, Red Stairs, White Stairs', '1F': 'Archives Room, Kitchen, Model Room, Museum, Radio Room, Reception, Projector, Green Stairs', '2F': 'Control Room, Printer, Renovation, Upper Bridge' } },
  { name: 'Outback', rare: 'Mechanical Bull',
    sites: ['1F:Green Bedroom + Red Bedroom', '1F:Mechanic Shop + Kitchen', '2F:Laundry + Piano Room', '2F:Party Room + Office'],
    rooms: { '1F': 'Back Entrance, Bathroom, Bike Garage, Cowboy Room, Garage, Native Room, Reception, Restaurant, Waiting Room', '2F': 'Dormitory, Games Room, Garage Lounge, Mechanical Bull, Office Supplies, Party Hall, Showers, Covered Terrace' } },
  { name: 'Nighthaven Labs', rare: 'Animus',
    sites: ['B:Tank + Assembly', '1F:Storage + Control Room', '1F:Kitchen + Cafeteria', '2F:Command Center + Servers'],
    rooms: { B: 'Animus, Cargo, Exosuit, Nanotech', '1F': 'Lobby, Lounge, Pantry, Vending, Warehouse', '2F': 'Connector, Electrical, IT, Meeting Room' } },
  { name: 'Lair', rare: 'Rocket Room',
    sites: ['B:Lab + Lab Support', '1F:Armory + Weapon Maintenance', '1F:Briefing + Bunks', '2F:Master Office + R6 Room'],
    rooms: { B: 'Barrels, Electrical, Filtration, Lockers, Rocket Room, Stock Room, Toxin, Warehouse', '1F': 'Medical, Security, Range Booth, Main Entrance, Main Stairs', '2F': 'Bathroom, Display, Mask Room, Mezzanine, Servers, Sky Bridge, Storage' } },
  { name: 'Calypso Casino', rare: 'Humidor',
    sites: ['B:CCTV + Vault Checkpoint', '1F:Bar + Betting', '1F:Blackjack + Poker', '2F:Cigar Room + Pool'],
    rooms: { B: 'Break Room, Cash Counting, Inner Vault, Vault, Lockers, Office, Servers, Weapon Cache', '1F': 'Bathroom, Cashier, Janitor, Lounge, Roulette, Stock Room, Open Lobby', '2F': 'Aquarium, Barista, Bridge, Coat Check, Humidor, Kitchen' } },
];

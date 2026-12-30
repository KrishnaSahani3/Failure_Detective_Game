/**
 * Daily Mini-Case — 14 technically accurate 2-minute failure-analysis puzzles.
 * Picked deterministically from the player's local calendar date (repeats every 14 days).
 */

export const DAILY_CASES = [
  {
    id: 'dc-01',
    title: 'The Snapped Bicycle Crank',
    location: 'City Repair Shop',
    clues: [
      'A sharp scratch sits right at the bend of the pedal arm, with smooth wavy rings spreading halfway across.',
      'The rider used the bicycle daily for two years on smooth roads — no big crash happened.',
    ],
    options: [
      { id: 'a', label: 'Slow crack growth (fatigue) starting from the sharp scratch', ok: true },
      { id: 'b', label: 'One massive jump broke it in half instantly', ok: false },
      { id: 'c', label: 'Sunlight softened the metal arm', ok: false },
    ],
    explanation: 'Repeated daily pedaling bends the crank thousands of times. A sharp scratch acts like a tear notch and slowly grows a fatigue crack until the arm snaps.',
  },
  {
    id: 'dc-02',
    title: 'The Burst Ceiling Fan Bearing',
    location: 'School Classroom',
    clues: [
      'Inside the steel bearing, the grease dried into hard brown flakes and tiny blue heat marks cover the balls.',
      'The voltage stayed steady at 230 V with no power surge all month.',
    ],
    options: [
      { id: 'a', label: 'Electrical voltage spike', ok: false },
      { id: 'b', label: 'Lack of lubrication causing overheating and wear', ok: true },
      { id: 'c', label: 'The ceiling paint was too thick', ok: false },
    ],
    explanation: 'When grease dries out, metal rubs directly on metal. Friction generates heat (blue temper marks), causing rapid seizure and wear.',
  },
  {
    id: 'dc-03',
    title: 'The Cracked Glass Baking Dish',
    location: 'Home Kitchen',
    clues: [
      'A hot glass tray came straight out of the 200°C oven and was placed on a cold wet granite counter.',
      'A clean zig-zag crack split the tray seconds later with a loud pop.',
    ],
    options: [
      { id: 'a', label: 'Thermal shock from sudden cooling on one side', ok: true },
      { id: 'b', label: 'Gradual rusting of the glass', ok: false },
      { id: 'c', label: 'Fatigue from holding light bread', ok: false },
    ],
    explanation: 'The bottom glass shrank rapidly on the cold wet counter while the top stayed hot and expanded. That sudden mismatch creates internal stress strong enough to crack brittle glass.',
  },
  {
    id: 'dc-04',
    title: 'The Leaking Copper Roof Joint',
    location: 'Coastal Warehouse',
    clues: [
      'Bare copper pipes were clamped directly to galvanized steel brackets in salty sea air.',
      'The steel bracket rusted away rapidly while the copper pipe stayed almost untouched.',
    ],
    options: [
      { id: 'a', label: 'Wind speed blew away the steel bracket', ok: false },
      { id: 'b', label: 'Galvanic corrosion between two different metals in salty moisture', ok: true },
      { id: 'c', label: 'High temperature creep from mild sunlight', ok: false },
    ],
    explanation: 'When two dissimilar metals touch in salty water, the less noble metal (zinc/steel) sacrifices itself quickly to protect copper. A plastic insulator stops this.',
  },
  {
    id: 'dc-05',
    title: 'The Shattered Cold-Weather Pin',
    location: 'Mountain Rope Way',
    clues: [
      'A plain carbon-steel lock pin snapped like glass during a −25°C winter morning.',
      'The broken face is bright, flat, and sparkly with zero bending or stretching.',
    ],
    options: [
      { id: 'a', label: 'Cold-temperature brittle fracture (ductile-to-brittle drop)', ok: true },
      { id: 'b', label: 'Hot steam creep stretching', ok: false },
      { id: 'c', label: 'Acid rust eating holes inside', ok: false },
    ],
    explanation: 'Many plain carbon steels turn brittle below a transition temperature. Instead of bending safely, they snap suddenly with flat shiny grains.',
  },
  {
    id: 'dc-06',
    title: 'The Stretched Boiler Support Rod',
    location: 'Textile Mill',
    clues: [
      'A steel hanger rod inside the hot furnace stayed 200°C over its design temperature for a full year.',
      'It measured 12 mm longer than a brand-new rod and thinned slightly before breaking.',
    ],
    options: [
      { id: 'a', label: 'Impact from a dropped wrench', ok: false },
      { id: 'b', label: 'Thermal creep — slow stretching under heat and steady load', ok: true },
      { id: 'c', label: 'Galvanic corrosion from copper wires', ok: false },
    ],
    explanation: 'Under high heat and steady pulling force, metals slowly stretch permanently over months (creep) until they deform too much or rupture.',
  },
  {
    id: 'dc-07',
    title: 'The Split Brass Water Valve',
    location: 'Apartment Terrace',
    clues: [
      'A tightly threaded brass fitting cracked lengthwise after exposure to strong ammonia-based cleaning spray.',
      'The water pressure stayed normal at 3 bar.',
    ],
    options: [
      { id: 'a', label: 'Stress corrosion cracking (pulling stress + ammonia)', ok: true },
      { id: 'b', label: 'Normal water pressure burst', ok: false },
      { id: 'c', label: 'Low-temperature brittle snap', ok: false },
    ],
    explanation: 'Brass under tight thread stress cracks quickly when exposed to ammonia fumes. It takes BOTH steady tensile stress AND a specific aggressive chemical.',
  },
  {
    id: 'dc-08',
    title: 'The Broken Drill Bit',
    location: 'Carpentry Workshop',
    clues: [
      'A freshly quenched high-carbon drill bit was skipped at the tempering oven to rush an order.',
      'It snapped into three sharp pieces the moment it touched hardwood.',
    ],
    options: [
      { id: 'a', label: 'The wood was stronger than tool steel', ok: false },
      { id: 'b', label: 'Untempered brittle steel shattered under light load', ok: true },
      { id: 'c', label: 'Rust holes formed in five seconds', ok: false },
    ],
    explanation: 'Quenching makes steel very hard but glass-brittle. Skipping tempering leaves high internal stress so even a light twist shatters it.',
  },
  {
    id: 'dc-09',
    title: 'The Bent Car Steering Tie-Rod',
    location: 'Highway Service Center',
    clues: [
      'The solid rod is visibly bowed in the middle, NOT cracked in half.',
      'The driver remembers hitting a deep curb hard while turning right.',
    ],
    options: [
      { id: 'a', label: 'One-time plastic overload (bending past yield strength)', ok: true },
      { id: 'b', label: 'Long-term rust pitting', ok: false },
      { id: 'c', label: 'Slow creep from engine heat', ok: false },
    ],
    explanation: 'A ductile steel rod that bends permanently without breaking experienced a single overload above its yield strength — a good warning sign before snap!',
  },
  {
    id: 'dc-10',
    title: 'The Cracked Motorcycle Chain Link',
    location: 'Garage Bay',
    clues: [
      'The rider washed the chain with salty seawater and never oiled it again.',
      'Rust pits formed at the link pins, and a crack grew rapidly after 4 months of riding.',
    ],
    options: [
      { id: 'a', label: 'Thermal shock from warm tires', ok: false },
      { id: 'b', label: 'Corrosion fatigue (rust pits + repeat pulling)', ok: true },
      { id: 'c', label: 'Sudden one-time hammer strike', ok: false },
    ],
    explanation: 'Saltwater rust pits act like tiny stress-concentrating notches. Combined with repeated pulling every wheel turn, cracks grow much faster than rust or bending alone.',
  },
  {
    id: 'dc-11',
    title: 'The Eroded Pump Impeller',
    location: 'Farm Irrigation Pump',
    clues: [
      'The metal blades look chewed with tiny sharp craters near the low-pressure water inlet.',
      'The pump made a loud crackling sound like gravel inside, even though the water was clean.',
    ],
    options: [
      { id: 'a', label: 'Cavitation erosion from collapsing vapor bubbles', ok: true },
      { id: 'b', label: 'Thermal creep from boiling steam', ok: false },
      { id: 'c', label: 'Wrong paint color on the outer casing', ok: false },
    ],
    explanation: 'Low inlet pressure makes water form tiny vapor bubbles that violently collapse against the blades like micro-hammers, pitting the metal surface.',
  },
  {
    id: 'dc-12',
    title: 'The Snapped Suspension Spring',
    location: 'Auto Yard',
    clues: [
      'A tiny stone chip scraped off the protective coating on one coil, letting orange rust form.',
      'Months of daily bumps cracked the spring cleanly right through that rusted chip.',
    ],
    options: [
      { id: 'a', label: 'Engine oil dissolved the spring', ok: false },
      { id: 'b', label: 'Surface corrosion pit launched a fatigue crack', ok: true },
      { id: 'c', label: 'Sudden thermal shock in summer shade', ok: false },
    ],
    explanation: 'Springs live under nonstop cyclic bending. Once coating chips off, a rust pit focuses stress right at the surface and starts a fatigue crack.',
  },
  {
    id: 'dc-13',
    title: 'The Loose Steel Flange Bolts',
    location: 'Generator Room',
    clues: [
      'The diesel engine vibrated strongly every shift, and no lock-washers were installed on the flange bolts.',
      'The bolt threads are completely intact and unbroken — they simply backed out.',
    ],
    options: [
      { id: 'a', label: 'Vibration self-loosening (missing locking mechanism)', ok: true },
      { id: 'b', label: 'Hydrogen embrittlement fracture', ok: false },
      { id: 'c', label: 'High-temperature creep melt', ok: false },
    ],
    explanation: 'Side-to-side vibration lets nuts gradually rotate loose if there is no lock-washer, prevailing-torque nut, or proper preload.',
  },
  {
    id: 'dc-14',
    title: 'The Cracked Welded Water Tank',
    location: 'Community Tank',
    clues: [
      'A brand-new welded seam split right beside the weld line before the tank was even filled halfway.',
      'The welder did NOT pre-heat thick high-carbon steel plates, leaving a hard brittle zone beside the weld.',
    ],
    options: [
      { id: 'a', label: 'Heavy rainwater on the roof', ok: false },
      { id: 'b', label: 'Brittle heat-affected zone crack from rapid cooling after welding', ok: true },
      { id: 'c', label: 'Normal gentle settling over 50 years', ok: false },
    ],
    explanation: 'Welding thick carbon steel without pre-heat causes fast cooling right next to the weld, forming brittle martensite that cracks easily under shrinkage stress.',
  },
];

/** Returns local YYYY-MM-DD key so day rollovers match player's local time. */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()) {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

/** Deterministic 14-day rotation index from local calendar date. */
export function getDailyCaseForDate(date = new Date()) {
  const localMidnightMs = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayNum = Math.floor(localMidnightMs / 86400000);
  const idx = ((dayNum % DAILY_CASES.length) + DAILY_CASES.length) % DAILY_CASES.length;
  return { dateKey: getLocalDateKey(date), caseData: DAILY_CASES[idx], dayNumber: idx + 1 };
}

/** Effective streak shown to player (resets to 0 if last completed day was before yesterday). */
export function getEffectiveStreak(dailyState, date = new Date()) {
  if (!dailyState || !dailyState.lastDate) return 0;
  const today = getLocalDateKey(date);
  const yesterday = getYesterdayDateKey(date);
  if (dailyState.lastDate === today || dailyState.lastDate === yesterday) {
    return dailyState.streak || 0;
  }
  return 0;
}

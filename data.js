/**
 * Failure Detective — Multi-Level Story Edition
 * Simple everyday explanations (no scary formulas!) + 5 levels + Rewards + Leaderboard + Team Up.
 */

export const CASE_CONFIG = {
  id: 'CASE-001',
  title: 'The Sugar Mill Shaft',
  client: 'Sahyadri Sugar Works, Kolhapur',
  labName: 'Varma Testing Lab',
  date: '14 March, morning',
  budgetTotal: 10000,
  timeTotal: 10,
  shaftSpecs: {
    material: 'EN19 / AISI 4140 steel',
    diameterMm: 120,
    specFilletMm: 6.0,
    actualFilletMm: 0.3,
    rpm: 60,
    daysInService: 14,
    cyclesToFailure: 1209600,
    nominalStressMPa: 115,
    yieldStrengthMPa: 720,
    tensileStrengthMPa: 950,
    enduranceLimitMPa: 210,
  },
};

export function computeKt(filletRadiusMm) {
  const r = Math.max(0.25, Math.min(8.0, filletRadiusMm));
  const kt = 1.0 + 1.3430 * Math.pow(r, -0.6102);
  return Math.min(4.2, Math.max(1.25, Number(kt.toFixed(2))));
}

export function computeFatigueStress(filletRadiusMm) {
  const r = Math.max(0.25, Math.min(8.0, filletRadiusMm));
  const kt = computeKt(r);
  const sqrtA = 0.5;
  const q = 1 / (1 + sqrtA / Math.sqrt(r));
  const kf = Number((1 + q * (kt - 1)).toFixed(2));
  const sigmaNom = CASE_CONFIG.shaftSpecs.nominalStressMPa;
  return {
    kt,
    q: Number(q.toFixed(2)),
    kf,
    sigmaMax: Math.round(kt * sigmaNom),
    sigmaFatigue: Math.round(kf * sigmaNom),
  };
}

export function estimateFatigueLifeCycles(sigmaFatigueMPa) {
  const Se = CASE_CONFIG.shaftSpecs.enduranceLimitMPa;
  if (sigmaFatigueMPa <= Se) return Infinity;
  const Sf1k = 855;
  const b = Math.log10(Se / Sf1k) / 4;
  return Math.max(100, Math.round(Math.pow(10, 3 + Math.log10(sigmaFatigueMPa / Sf1k) / b)));
}

/* ============ SIMPLE, EASY-TO-UNDERSTAND GUIDE (NO SCARY MATH!) ============ */
export const SIMPLE_GUIDE_NOTES = [
  {
    title: '1. Biscuit Wrapper Rule (Why sharp corners break)',
    body: 'Think of opening a biscuit or chips packet. If you pull straight, it’s tough. But if there’s one tiny sharp cut on the edge, it rips right open! Steel works the same way: a smooth rounded corner spreads the force out, while a sharp square corner traps all the force in one tiny spot — almost 4× stronger!',
  },
  {
    title: '2. Paperclip Rule (Why it broke after 14 days)',
    body: 'Take a metal paperclip. You can’t snap it in one gentle bend. But bend it back and forth again and again, and it snaps easily. The sugar mill rod spun nonstop — 60 times every minute for 14 days = about 12 lakh turns! That slow repeat bending made a tiny crack grow day by day.',
  },
  {
    title: '3. How we know the operator was innocent',
    body: 'Two simple proofs: (a) The wall power meter stayed calm around 145 (danger red line was 180). (b) On the broken steel face, 80% was smooth with wavy rings (slow crack) and only 20% at the end was rough (final snap). If someone jammed it hard, the whole face would look rough!',
  },
  {
    title: '4. What was the workshop’s mistake?',
    body: 'The blueprint clearly asked for a nice rounded corner inside the slot (6 mm curve). At 11 PM in a hurry, the workshop’s round cutting bit broke — so they used a flat square cutter instead and left a razor-sharp corner (0.3 mm). Nobody checked it before putting it inside the machine.',
  },
  {
    title: '5. How do you fix it for good?',
    body: 'Buying pricier, harder steel won’t help if the sharp corner is still there! The real fix is simple: cut the corner rounded like the plan asked, and quickly check every new part with a gauge before starting the machine.',
  },
];

/* Keep legacy export name pointing to the simple guide so nothing breaks */
export const CALLISTER_NOTES = SIMPLE_GUIDE_NOTES;

/* ============ RANKS, BADGES & TEAM ROLES ============ */
export const RANKS = [
  { minXp: 0, title: 'Trainee', icon: '🪪' },
  { minXp: 250, title: 'Junior Detective', icon: '🔍' },
  { minXp: 600, title: 'Lab Solver', icon: '🧪' },
  { minXp: 1050, title: 'Chief Investigator', icon: '⭐' },
  { minXp: 1500, title: 'Town Legend', icon: '🏆' },
];

export function getRankForXp(xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

export const BADGES = {
  'badge-l1': { id: 'badge-l1', icon: '🔩', title: 'First Crack', desc: 'Solved the Workshop Bolt' },
  'badge-l2': { id: 'badge-l2', icon: '⚙️', title: 'Mill Hero', desc: 'Saved Suresh & solved Sugar Mill' },
  'badge-saver': { id: 'badge-saver', icon: '💰', title: 'Smart Saver', desc: 'Finished Sugar Mill with ₹4,000+ left' },
  'badge-l3': { id: 'badge-l3', icon: '🧪', title: 'Rust Buster', desc: 'Solved the Chemical Plant Pipe' },
  'badge-l4': { id: 'badge-l4', icon: '🔥', title: 'Heat Tracker', desc: 'Solved the Power Station Blade' },
  'badge-l5': { id: 'badge-l5', icon: '🌉', title: 'Bridge Guardian', desc: 'Solved the Town Bridge Finale' },
  'badge-l6': { id: 'badge-l6', icon: '🪝', title: 'Hook Inspector', desc: 'Solved the Steel Yard Crane Hook' },
  'badge-team': { id: 'badge-team', icon: '🤝', title: 'Dream Team', desc: 'Solved a level in Team Up mode' },
};

export const TEAM_ROLES = [
  { id: 'inspector', label: 'Clue Finder', icon: '🔍', perk: '+1 free Hint token per level' },
  { id: 'lab', label: 'Lab Saver', icon: '🧪', perk: '20% discount on lab checks' },
  { id: 'people', label: 'People Person', icon: '💬', perk: '+25 bonus Fairness / XP' },
];

/* ============ DEFAULT MULTIPLAYER LEADERBOARDS ============ */
export const DEFAULT_SOLO_BOARD = [
  { name: 'Priya M.', xp: 1280, coins: 2450, levelsCleared: 4, stars: 11, badgeCount: 5, isDemo: true },
  { name: 'Rohan K.', xp: 940, coins: 1850, levelsCleared: 3, stars: 8, badgeCount: 4, isDemo: true },
  { name: 'Sneha P.', xp: 610, coins: 1200, levelsCleared: 2, stars: 5, badgeCount: 3, isDemo: true },
  { name: 'Aarav S.', xp: 320, coins: 650, levelsCleared: 1, stars: 3, badgeCount: 1, isDemo: true },
];

export const DEFAULT_TEAM_BOARD = [
  { team: 'Kolhapur Solvers', members: 'Priya + Dev', code: 'SOLV-214', score: 1520, levelsCleared: 4, isDemo: true },
  { team: 'Chai & Clues', members: 'Rohan + Meera', code: 'CHAI-883', score: 1140, levelsCleared: 3, isDemo: true },
  { team: 'Lab Buddies', members: 'Aniket + Kabir', code: 'LABB-509', score: 780, levelsCleared: 2, isDemo: true },
];

/* ============ 5 GAME LEVELS ============ */
export const LEVELS = [
  {
    id: 1,
    slug: 'workshop-bolt',
    tag: 'Level 1 · Warm-up',
    title: 'The Snapped Truck Bolt',
    location: 'Local Garage',
    type: 'quick',
    difficulty: 'Easy',
    blurb: 'A truck wheel bolt snapped in the yard. Did the mechanic over-tighten it, or did it slowly crack? Great 2-minute intro!',
    rewardCoins: 300,
    rewardXp: 250,
    rewardHints: 1,
    badgeId: 'badge-l1',
    unlockDefault: true,
    story: 'Mechanic Raju is getting yelled at because a front wheel bolt broke off a delivery truck. Before blaming him, check the 3 simple clues below!',
    clues: [
      { id: 'c1', icon: '🔍', title: 'Look at the broken end', text: 'One side is stretched thin and rough like taffy. The other side is smooth with tiny rings.' },
      { id: 'c2', icon: '🔧', title: 'Check the wrench note', text: 'Raju’s helper used a 3-foot pipe extension on the wrench to tighten the bolts “extra hard”.' },
      { id: 'c3', icon: '📅', title: 'Check the service card', text: 'The bolt was replaced just 3 days ago with a used rusted bolt from the scrap box.' },
    ],
    puzzlePrompt: 'Quick Clue Match: What does a smooth face with tiny rings usually mean?',
    puzzleOptions: [
      { id: 'p-wrong1', label: 'Someone hit it once with a hammer', ok: false, feedback: 'A single hammer hit leaves a rough, jagged break — not smooth rings.' },
      { id: 'p-right', label: 'A tiny crack slowly grew over time', ok: true, feedback: 'Yes! Smooth face with rings = slow repeat stress, just like bending a paperclip.' },
      { id: 'p-wrong2', label: 'The bolt melted in the sun', ok: false, feedback: 'Sunlight cannot melt steel!' },
    ],
    hintText: 'Think of the paperclip rule: bending back and forth slowly wears metal down and leaves smooth rings.',
    question: 'What actually broke the truck bolt?',
    choices: [
      { id: 'a', label: 'Over-tightened old rusted bolt slowly cracked under driving bumps', desc: 'Both the scrap-box rust and the extra wrench force weakened it.', correct: true },
      { id: 'b', label: 'The truck driver drove through rainwater once', desc: 'One puddle caused an instant snap.', correct: false },
      { id: 'c', label: 'The truck tires had too much air', desc: 'High tire pressure melted the steel bolt.', correct: false },
    ],
    winSummary: 'Nice detective work! You stopped Raju from getting wrongly fired, and the garage promised to stop using scrap-box bolts.',
    loseTip: 'Re-read clue #2 and #3: an old rusted bolt plus extra wrench force weakened it before the bumps finished it off.',
  },
  {
    id: 2,
    slug: 'sugar-mill',
    tag: 'Level 2 · Main Case',
    title: 'The Sugar Mill Shaft',
    location: 'Sahyadri Sugar Works',
    type: 'full',
    difficulty: 'Easy–Medium',
    blurb: 'Full interactive case! Visit the crusher room, talk to Suresh, budget ₹10,000 for lab checks, slide the blueprint, and save an honest worker.',
    rewardCoins: 600,
    rewardXp: 400,
    rewardHints: 2,
    badgeId: 'badge-l2',
    unlockDefault: false,
  },
  {
    id: 3,
    slug: 'chemical-pipe',
    tag: 'Level 3 · Rust Mystery',
    title: 'The Leaking Plant Pipe',
    location: 'Riverbank Chemical Plant',
    type: 'quick',
    difficulty: 'Medium',
    blurb: 'A brand-new water-and-acid pipe burst in 3 weeks. Did the workers turn the pressure up, or did the wrong steel get used?',
    rewardCoins: 750,
    rewardXp: 450,
    rewardHints: 1,
    badgeId: 'badge-l3',
    unlockDefault: false,
    story: 'A pipe carrying salty chemical water sprung a nasty crack right beside the weld seam. The manager wants to blame the pump operator for running it too fast.',
    clues: [
      { id: 'c1', icon: '📊', title: 'Pump pressure log', text: 'Pressure stayed steady at 4 bar all month — way below the 10 bar danger mark.' },
      { id: 'c2', icon: '🧪', title: 'Rust test inside pipe', text: 'Deep green-orange pits have eaten straight into the metal near the weld.' },
      { id: 'c3', icon: '🧾', title: 'Steel purchase bill', text: 'Ordered stainless steel 316, but the supplier (Bharat Alloy Traders!) delivered cheaper mild steel painted silver.' },
    ],
    puzzlePrompt: 'Spot the Red Flag: Which clue proves the supplier cheated the plant?',
    puzzleOptions: [
      { id: 'p-wrong1', label: 'The pump pressure stayed at 4 bar', ok: false, feedback: 'That clears the pump operator — keep looking at the bill!' },
      { id: 'p-right', label: 'Bill shows cheap mild steel instead of stainless 316', ok: true, feedback: 'Busted! Regular steel rusts fast in salty chemical water. Notice that supplier name again: Bharat Alloy Traders!' },
      { id: 'p-wrong2', label: 'The pipe sits near a sunny window', ok: false, feedback: 'Sunlight didn’t eat holes into the inside of the pipe.' },
    ],
    hintText: 'Read the steel purchase bill (#3). Cheap metal + salty water = fast rust holes!',
    question: 'What really caused the chemical pipe burst?',
    choices: [
      { id: 'a', label: 'The pump operator ran it way too fast', desc: 'Over-pressure popped the pipe.', correct: false },
      { id: 'b', label: 'Wrong cheap steel rusted away in salty chemical water', desc: 'Supplier Bharat Alloy Traders swapped in cheap steel.', correct: true },
      { id: 'c', label: 'Someone forgot to paint the outside blue', desc: 'Outer paint caused an inside leak.', correct: false },
    ],
    winSummary: 'You caught Bharat Alloy Traders cutting corners for the FIRST big time! The pump operator keeps his job, and the plant swaps in real stainless steel.',
    loseTip: 'Pressure stayed safe at 4 bar, so the operator is innocent. Look at what metal was actually delivered!',
  },
  {
    id: 4,
    slug: 'power-blade',
    tag: 'Level 4 · Heat Puzzle',
    title: 'The Power Station Blade',
    location: 'Thermal Power Plant',
    type: 'quick',
    difficulty: 'Hard',
    blurb: 'A spinning turbine blade stretched and cracked after months in scorching steam. Find out why the metal slowly lost its grip.',
    rewardCoins: 900,
    rewardXp: 500,
    rewardHints: 2,
    badgeId: 'badge-l4',
    unlockDefault: false,
    story: 'A giant power fan blade bent slightly and threw sparks at 4 AM. Engineers want to know if a bird flew in or if the heat slowly stretched it.',
    clues: [
      { id: 'c1', icon: '🌡️', title: 'Temperature chart', text: 'For 4 straight months, the steam ran 70°C hotter than the safe limit because a cooling valve got stuck.' },
      { id: 'c2', icon: '📏', title: 'Length measurement', text: 'The broken blade is 4 mm longer than the brand-new spare blade — it literally stretched like warm plastic!' },
      { id: 'c3', icon: '🛡️', title: 'Air intake screen', text: 'The steel mesh screen is clean and untouched — nothing flew inside.' },
    ],
    puzzlePrompt: 'Think Simple: What happens when you pull hard on metal while it’s way too hot for months?',
    puzzleOptions: [
      { id: 'p-right', label: 'It slowly stretches longer and cracks', ok: true, feedback: 'Exactly right! When hot metal slowly stretches over time under load, engineers call it “creep.”' },
      { id: 'p-wrong1', label: 'It shrinks shorter and freezes', ok: false, feedback: 'Clue #2 shows it got 4 mm LONGER, not shorter.' },
      { id: 'p-wrong2', label: 'It turns into copper', ok: false, feedback: 'Heat cannot turn one metal into another!' },
    ],
    hintText: 'Check Clue #1 (70°C too hot) + Clue #2 (4 mm longer). Hot metal stretches slowly!',
    question: 'What is the real fix for the power station?',
    choices: [
      { id: 'a', label: 'Fix the stuck cooling valve and replace stretched blades', desc: 'Bring steam back to safe temperature.', correct: true },
      { id: 'b', label: 'Install a bigger bird net at the entrance', desc: 'Blocks objects from flying in.', correct: false },
      { id: 'c', label: 'Run the fan twice as fast to blow cool air', desc: 'Increases pull on already stretched blades.', correct: false },
    ],
    winSummary: 'Brilliant! Fixing the stuck cooling valve saved the entire generator from blowing up — and earned you a huge promotion bonus.',
    loseTip: 'The intake screen was clean (no birds!). Look at the stuck cooling valve and the 4 mm stretched blade.',
  },
  {
    id: 5,
    slug: 'town-bridge',
    tag: 'Level 5 · Grand Finale',
    title: 'The Town Bridge Collapse',
    location: 'Old River Bridge',
    type: 'quick',
    difficulty: 'Finale',
    blurb: 'A steel girder cracked on the main town bridge. Multiple clues point straight to Bharat Alloy Traders — the company that employs half the town!',
    rewardCoins: 1500,
    rewardXp: 750,
    rewardHints: 0,
    badgeId: 'badge-l5',
    unlockDefault: false,
    story: 'Thankfully nobody was hurt, but one steel support beam on the town bridge cracked right open. You put every clue from Levels 1–4 together — and uncover the whole truth.',
    clues: [
      { id: 'c1', icon: '🔍', title: 'Beam crack face', text: 'A sharp weld notch + rainwater rust + years of heavy bus traffic caused a slow crack to grow across the beam.' },
      { id: 'c2', icon: '🧾', title: 'Steel lot stamp', text: 'Stamped #BAT-991 — Bharat Alloy Traders! Lab test confirms weak, dirty steel filled with tiny hidden bubbles.' },
      { id: 'c3', icon: '💔', title: 'The hard town choice', text: 'If you expose Bharat Alloy Traders publicly, the factory shuts down and 200 town families might lose jobs. Keeping it quiet risks the next bridge falling!' },
    ],
    puzzlePrompt: 'Final Check: What caused the bridge beam to fail?',
    puzzleOptions: [
      { id: 'p-wrong1', label: 'Only one heavy truck crossed it', ok: false, feedback: 'Look at Clue #1 and #2 — it took years of rust, a sharp notch, AND bad steel.' },
      { id: 'p-right', label: 'A combo: sharp notch + rust + traffic + dirty cheap steel', ok: true, feedback: 'Spot on! Real big disasters are almost always a chain of mistakes happening together.' },
      { id: 'p-wrong2', label: 'Strong river wind blew it away', ok: false, feedback: 'The steel beam itself cracked right at the weld.' },
    ],
    hintText: 'Big failures rarely have just 1 cause — combine shape, rust, repeated traffic, AND bad steel!',
    question: 'Your final call as Chief Investigator:',
    choices: [
      { id: 'a', label: 'Expose the fake steel report publicly & demand safe repairs + worker retraining fund', desc: 'Saves lives AND forces fair accountability without abandoning workers.', correct: true },
      { id: 'b', label: 'Keep quiet so the factory stays open', desc: 'Avoids anger today, but risks a deadly collapse later.', correct: false },
      { id: 'c', label: 'Blame the town bus drivers and lower the speed limit', desc: 'Leaves weak cracked steel holding the bridge.', correct: false },
    ],
    winSummary: 'You did the right thing! The bad steel got recalled, the bridge was reinforced safely, and the city council set up a safety inspection program keeping local workers employed honestly. You are a Town Legend!',
    loseTip: 'Blaming drivers or staying silent leaves cracked, weak steel holding up the town bridge. Choose safety + truth!',
  },
  {
    id: 6,
    slug: 'crane-hook',
    tag: 'Level 6 · Bonus Finale',
    title: 'The Snapped Crane Hook',
    location: 'Deccan Steel Yard, Nashik',
    type: 'quick',
    difficulty: 'Expert',
    blurb: 'A steel crane hook snapped suddenly like glass under a normal lift. Did the operator overload it, or was tempering skipped?',
    rewardCoins: 1800,
    rewardXp: 850,
    rewardHints: 2,
    badgeId: 'badge-l6',
    unlockDefault: false,
  },
];

/* ============ CASE 001 (LEVEL 2: SUGAR MILL) DATA ============ */
export const BRIEFING = {
  speaker: 'Rajesh Deshmukh',
  role: 'Mill Owner',
  portrait: 'assets/owner_portrait.jpg',
  opening: [
    '“Our big crusher rod snapped right in half at 2:47 in the morning. Crushing season is at its peak, and every dead hour is burning my money.”',
    '“Honestly, I don’t need a long lecture. Suresh, my night guy, jammed the rollers with wet cane. Just write ‘operator overload’ on paper so I can fire him and claim insurance.”',
  ],
  questions: [
    {
      id: 'q-age',
      prompt: '“Was this the original factory part?”',
      answer: '“Er… no. The old one cracked last month. Waiting three days for a new one wasn’t possible, so a local workshop made us a fast replacement overnight. Same steel though, shouldn’t matter.”',
      hint: 'They used a rush local replacement 2 weeks ago. Check the register and the blueprint!',
    },
    {
      id: 'q-relay',
      prompt: '“Did the overload alarm go off?”',
      answer: '“Didn’t look at the chart myself, I was home asleep. Watchman just heard a huge bang at 2:47. A thick steel rod doesn’t just snap by itself, right?”',
      hint: 'He never checked the power meter. Look at the wall control box in the crusher room.',
    },
    {
      id: 'q-budget',
      prompt: '“How much can we spend on lab checks?”',
      answer: '“Ten thousand rupees and ten hours. No fancy experiments if you don’t need them—just prove what broke it.”',
      hint: 'You have ₹10,000 and 10 hours. You can’t buy all 4 tests—choose smartly.',
    },
  ],
};

export const OPERATOR_INTERVIEW = {
  speaker: 'Suresh Pawar',
  role: 'Night Operator · 11 years here',
  portrait: 'assets/operator_portrait.jpg',
  opening: [
    '“Sir, please check properly. I’ve fed this mill for eleven seasons. The cane was totally normal all night—needle stayed around 145, nowhere near the 180 red mark.”',
    '“Three nights ago I started hearing a small ‘tik… tik…’ once every round, like something clicking open. I even noted it down. Then at 2:47 AM, normal load—bang.”',
  ],
  questions: [
    {
      id: 'op-sound',
      prompt: '“Did it only tick when the load was heavy?”',
      answer: '“No, even when the chute was half empty! Once every single turn, same beat. That’s why I thought something was loose.”',
      clue: 'A small ‘tik’ every turn for 3 days usually means a tiny crack slowly opening and closing—not a sudden jam.',
      tone: 'respect',
      trustDelta: 20,
    },
    {
      id: 'op-replacement',
      prompt: '“Did anyone check the new rod before fitting it?”',
      answer: '“No sir. It arrived from Ganesh Workshop around midnight. Boss shouted to fit it fast before sunrise. Nobody measured the slot or corners.”',
      clue: 'The new rod went straight into the machine without a single check.',
      tone: 'respect',
      trustDelta: 20,
    },
    {
      id: 'op-blame',
      prompt: '“Be honest — did you doze off and jam wet cane in the rollers?”',
      answer: '“I knew you’d just take the boss’s side… check the power meter paper yourself if you don’t believe me.”',
      clue: 'Blaming Suresh lowered his trust — you can still solve the case using the physical clues!',
      tone: 'blame',
      trustDelta: -25,
    },
  ],
  bonusClue: {
    id: 'ev-suresh-diary',
    title: 'Suresh’s Shift Diary (Bonus)',
    source: 'Suresh (High Trust)',
    category: 'Bonus',
    icon: 'book',
    summary: 'Handwritten log showing the soft “tik… tik…” sound began 3 nights earlier at normal 144 A load.',
    detail: 'Because you listened respectfully, Suresh trusted you with his pocket diary — dated 11 March: “Small click every turn near gear slot. Told daytime foreman; he said wait till Sunday.”',
    boardSlot: 'failure',
    isBonus: true,
  },
};

export const EVIDENCE = {
  'ev-fracture-sample': {
    id: 'ev-fracture-sample',
    title: 'Broken Steel Rod',
    source: 'From the mill',
    category: 'Part',
    icon: 'shaft',
    summary: 'Heavy steel rod snapped clean across the slot where the gear locks in.',
    detail: 'Most of the broken face looks surprisingly smooth and flat. Only a small strip along the bottom edge looks rough and jagged.',
    boardSlot: 'mechanism',
  },
  'ev-logbook': {
    id: 'ev-logbook',
    title: 'Repair Register',
    source: 'On the table',
    category: 'Book',
    icon: 'book',
    summary: 'Replaced 14 days ago by Ganesh Workshop in a rush. Zero check done before fitting.',
    detail: 'Page 42, two weeks ago: “Factory part delayed 3 days. Installed overnight shaft from Ganesh Workshop. Start crushing at 6 AM. Quality check: skipped.”',
    boardSlot: 'root',
  },
  'ev-drawing': {
    id: 'ev-drawing',
    title: 'Original Blueprint',
    source: 'On the table',
    category: 'Plan',
    icon: 'blueprint',
    summary: 'The plan clearly asks for smooth, rounded inside corners on the slot.',
    detail: 'Big boxed note on the blue sheet: “IMPORTANT: Inside corners of the slot MUST be nicely rounded (6 mm curve). Do NOT leave sharp square corners.”',
    boardSlot: 'root',
  },
  'ev-ammeter': {
    id: 'ev-ammeter',
    title: 'Power Meter Paper',
    source: 'Wall control box',
    category: 'Meter',
    icon: 'chart',
    summary: 'Needle stayed around 145 A all night—well below the 180 A danger line.',
    detail: 'The ink line runs calm and steady from 10 PM until 2:47 AM, then drops straight to zero the instant the rod broke. No power spike, no jam.',
    boardSlot: 'failure',
    chartType: 'ammeter',
  },
  'ev-operator': {
    id: 'ev-operator',
    title: 'Suresh’s Story',
    source: 'Night operator',
    category: 'Person',
    icon: 'person',
    summary: 'Heard a faint ‘tik’ once every turn for 3 nights. Load was normal when it broke.',
    detail: 'Suresh has worked 11 seasons cleanly. He noticed a quiet clicking noise on every rotation starting 3 nights before the snap, and confirms the machine never jammed.',
    boardSlot: 'failure',
  },
  'ev-jobcard': {
    id: 'ev-jobcard',
    title: 'Workshop Slip',
    source: 'Pinned by gear',
    category: 'Slip',
    icon: 'receipt',
    summary: 'Scribbled note: “Round cutting bit broke at 11 PM—used normal flat bit to finish on time.”',
    detail: 'Bill from Ganesh Workshop (₹14,500) for a rushed 18-hour job. In the corner, written in pencil: “Round bit chipped at 11 PM, finished slot with regular square cutter so mill gets it by dawn.”',
    boardSlot: 'root',
  },
  'ev-visual': {
    id: 'ev-visual',
    title: 'Magnifying Glass Check',
    source: 'Lab test',
    category: 'Look',
    icon: 'magnifier',
    summary: 'Wavy rings grow from a sharp slot corner; only a tiny strip snapped at the end.',
    detail: 'Under the big lens, the flat face has curved wavy rings starting right at a sharp, nicked corner on the slot—NOT rounded like the blueprint. Because only ~20% broke suddenly at the end, the push on the machine was actually mild.',
    boardSlot: 'mechanism',
  },
  'ev-sem': {
    id: 'ev-sem',
    title: 'Super-Zoom Photo',
    source: 'Lab test',
    category: 'Zoom',
    icon: 'sem',
    summary: 'Tiny step lines prove the crack crept forward slowly, turn by turn—not all at once.',
    detail: 'Zoomed way in (2,500×), the smooth steel shows neat parallel ridges—each tiny line marks the crack creeping slightly further each time the rod spun.',
    boardSlot: 'mechanism',
  },
  'ev-hardness': {
    id: 'ev-hardness',
    title: 'Steel Strength Poke',
    source: 'Lab test',
    category: 'Steel',
    icon: 'hardness',
    summary: 'The metal itself is normal strength from edge to center. Not cheap or ruined steel.',
    detail: 'Three small poke tests from edge to middle all landed right inside the safe green zone. (Tiny desk note: minor dirt from Bharat Alloy Traders—keep an eye on them in later levels!)',
    boardSlot: 'red-herring',
    isRedHerring: true,
    redHerringWhy: 'It’s easy to suspect cheap weak steel when a rod snaps. Here, all 3 poke tests landed in the safe green zone — the steel was fine; the sharp corner shape caused the snap.',
  },
  'ev-wet-cane': {
    id: 'ev-wet-cane',
    title: 'Damp Cane Delivery Slip',
    source: 'Chute clipboard',
    category: 'Slip',
    icon: 'receipt',
    summary: 'Morning rain left the last cane cart slightly damp before crushing.',
    detail: 'The slip says “1 cart damp cane at 1:30 AM.” The boss assumed wet cane jammed the rollers — yet the power meter never rose past 145 A.',
    boardSlot: 'red-herring',
    isRedHerring: true,
    redHerringWhy: 'Damp cane sounds like a classic jam excuse, which fooled the boss. The power meter paper proved load stayed calm (~145 A vs 180 A red line) the whole night.',
  },
  'ev-suresh-diary': {
    id: 'ev-suresh-diary',
    title: 'Suresh’s Shift Diary (Bonus)',
    source: 'Suresh (High Trust)',
    category: 'Bonus',
    icon: 'book',
    summary: 'Handwritten log showing the soft “tik… tik…” sound began 3 nights earlier at normal 144 A load.',
    detail: 'Because you listened respectfully, Suresh trusted you with his pocket diary — dated 11 March: “Small click every turn near gear slot. Told daytime foreman; he said wait till Sunday.”',
    boardSlot: 'failure',
    isBonus: true,
  },
  'ev-stress': {
    id: 'ev-stress',
    title: 'Corner Bend Check',
    source: 'Lab test',
    category: 'Force',
    icon: 'stress',
    summary: 'A sharp corner acts like a tear notch on a snack packet—it multiplies the push nearly 4×.',
    detail: 'With the proper rounded corner from the blueprint, the push on the rod is safe forever. With the workshop’s sharp square corner, all that spinning force piles into one razor line.',
    boardSlot: 'mechanism',
  },
};

export const HOTSPOTS = [
  { id: 'hs-shaft', evidenceId: 'ev-fracture-sample', label: 'Broken Rod', shortTag: 'Part', x: 45, y: 74 },
  { id: 'hs-logbook', evidenceId: 'ev-logbook', label: 'Repair Book', shortTag: 'Book', x: 64, y: 80 },
  { id: 'hs-drawing', evidenceId: 'ev-drawing', label: 'Blueprint', shortTag: 'Plan', x: 71, y: 71 },
  { id: 'hs-ammeter', evidenceId: 'ev-ammeter', label: 'Power Meter', shortTag: 'Meter', x: 90, y: 47, isMeterPuzzle: true },
  { id: 'hs-operator', evidenceId: 'ev-operator', label: 'Talk to Suresh', shortTag: 'Suresh', x: 65, y: 53, isInterview: true, avatar: 'assets/operator_portrait.jpg' },
  { id: 'hs-jobcard', evidenceId: 'ev-jobcard', label: 'Workshop Slip', shortTag: 'Slip', x: 26, y: 51 },
  { id: 'hs-wetcane', evidenceId: 'ev-wet-cane', label: 'Damp Cane Slip', shortTag: 'Slip', x: 16, y: 76 },
];

export const LAB_TESTS = [
  { id: 'test-visual', name: 'Magnifying Glass', subtitle: 'Look close & compare corners', cost: 2000, hours: 2, evidenceId: 'ev-visual', blurb: 'Spot 3 clues on the broken face and slide the blue plan over the real metal corner.', tip: 'Good first pick' },
  { id: 'test-stress', name: 'Corner Bend Check', subtitle: 'See why sharp corners snap', cost: 2500, hours: 2, evidenceId: 'ev-stress', blurb: 'Compare sharp vs. rounded corners—just like tearing a biscuit packet at the little notch.', tip: 'Interactive test' },
  { id: 'test-hardness', name: 'Steel Strength Poke', subtitle: 'Check if the steel is weak', cost: 2500, hours: 2, evidenceId: 'ev-hardness', blurb: 'Poke the steel in 3 spots to rule out soft or cheaply made metal.', tip: 'Rule-out test' },
  { id: 'test-sem', name: 'Super-Zoom Camera', subtitle: 'See tiny crack lines', cost: 5000, hours: 5, evidenceId: 'ev-sem', blurb: 'Pricey close-up that confirms step-by-step cracking inside the metal.', tip: 'Expensive backup' },
];

export const BOARD_HINTS = [
  '1. Why did it start? Look for clues explaining why the slot corner was left sharp instead of rounded (Blueprint, Workshop Slip, or Repair Register).',
  '2. How did it grow? Pick the clues showing a slow crack growing turn by turn (Magnifying Glass Check, Corner Bend Check, or Super-Zoom Photo).',
  '3. Night-shift truth: Pick the clues showing Suresh did NOT overload the mill (Power Meter Paper or Suresh’s Story).',
];

export const REPORT_OPTIONS = {
  cause: [
    { value: 'fatigue-stress-conc', label: 'Slow cracking started at a sharp corner left by mistake', desc: 'Like ripping a wrapper at a tiny cut—normal spinning grew a crack for 2 weeks.' },
    { value: 'operator-overload', label: 'One huge jam / overload broke it all at once', desc: 'Too much wet cane was shoved into the rollers on the night shift.' },
    { value: 'bad-heat-treatment', label: 'Cheap or weak steel broke under normal use', desc: 'The rod metal itself was soft, brittle, or badly made.' },
    { value: 'lubrication-wear', label: 'Dry gears got stuck and twisted the rod off', desc: 'Someone forgot grease on the bearings.' },
  ],
  party: [
    { value: 'workshop-and-owner', label: 'Ganesh Workshop (cut a sharp corner) & mill boss (skipped checking it)', desc: 'Rush job broke the round bit, and nobody measured the part before fitting.' },
    { value: 'night-operator', label: 'Suresh Pawar (night operator)', desc: 'He ran the machine carelessly and overloaded it.' },
    { value: 'steel-supplier', label: 'Steel supplier (Bharat Alloy Traders)', desc: 'They delivered bad metal.' },
    { value: 'oem-designer', label: 'Original machine maker', desc: 'The original blueprint design was too thin.' },
  ],
  fix: [
    { value: 'refillet-and-qc', label: 'Make the slot corners nicely rounded like the plan, and check every new part first', desc: 'Removes the weak notch so normal spinning can’t start a crack.' },
    { value: 'fire-operator-limiter', label: 'Fire Suresh and lower the power trip alarm', desc: 'Keep fitting the exact same workshop rod.' },
    { value: 'harder-steel', label: 'Buy pricier, harder steel—same square corner cut', desc: 'Spend extra on tougher metal without changing the shape.' },
    { value: 'thicker-grease', label: 'Use thicker grease and oil the gears more often', desc: 'Leave the sharp corner as it is.' },
  ],
};

export const OUTCOMES = {
  correct: {
    stamp: 'CASE SOLVED',
    tone: 'success',
    headline: 'Six weeks later — everything is running smooth.',
    summary: 'Because of your clear report, Deshmukh didn’t fire Suresh. Ganesh Workshop remade the rod with proper rounded corners, and this time someone checked it with a gauge before bolting it on.',
    epilogue: [
      'Six weeks in, the crusher hasn’t missed a single shift—no clicking, no shaking.',
      'Suresh kept his job and even got trusted to log the daily sound checks.',
      'Deshmukh grumbled about the rework bill, then asked your lab to check his next batch of spare parts.',
    ],
    paperNote: 'Next Level Unlocked: Another factory down the road sent a cracked pipe today — same steel seller’s name on the bill: “Bharat Alloy Traders”!',
  },
  overload: {
    stamp: 'WRONG CALL · BROKE AGAIN',
    tone: 'danger',
    headline: 'Six weeks later — the next rod snapped too.',
    summary: 'Believing your “overload” note, Deshmukh fired Suresh the very next morning and ordered an exact copy of the same rushed rod from Ganesh Workshop.',
    epilogue: [
      'Sixteen days later, during the day shift under a brand-new operator, the second rod snapped in the exact same spot.',
      'The mill sat dead for four days. Insurance refused to pay once they saw the sharp corner didn’t match the blueprint.',
      'An honest worker lost his job for a mistake he didn’t make.',
    ],
    paperNote: 'What the clues tried to tell you: The power meter never went near 180 A, and only a tiny strip broke at the end. That means the push was mild—it just cracked slowly.',
  },
  material: {
    stamp: 'WRONG FIX · BROKE AGAIN',
    tone: 'warning',
    headline: 'Six weeks later — pricier steel still snapped.',
    summary: 'The mill spent double on harder steel, but Ganesh Workshop cut it with the same broken square bit.',
    epilogue: [
      'Harder steel actually hates sharp corners even more—nineteen days later, the expensive rod snapped faster than the first one.',
      'The steel seller showed proof the metal was fine, leaving the mill owner stuck with the bill.',
    ],
    paperNote: 'Simple rule: Stronger metal won’t save a sharp notch. Fix the shape first!',
  },
  other: {
    stamp: 'MISSED THE REAL CAUSE',
    tone: 'warning',
    headline: 'Six weeks later — same trouble came back.',
    summary: 'Without rounding that sharp corner inside the slot, normal daily spinning kept pushing into the same weak notch.',
    epilogue: [
      'Three weeks later, the crusher stopped mid-shift again. A second check pointed straight at the un-rounded corner.',
    ],
    paperNote: 'Tip: Try the Magnifying Glass and Corner Bend Check, then match the blueprint to the real slot.',
  },
};

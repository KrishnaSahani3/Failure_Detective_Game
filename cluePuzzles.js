/**
 * Engaging Clue-Unlock Mini-Puzzles for EVERY clue across all 5 levels!
 * Players earn each clue by solving a fun, short detective check
 * (spot the mismatch, read the needle, quick riddle, etc.) with a Hint button.
 */

export const CLUE_PUZZLES = {
  // ===== LEVEL 1: TRUCK BOLT =====
  'g-ev-bolt': {
    prompt: '🔍 Magnify the broken bolt end: Half is smooth and shiny, half is rough and torn. What does that tell you?',
    hint: 'Smooth shiny patches mean a crack rubbed back and forth slowly before snapping.',
    options: [
      { id: 'a', label: 'A crack grew slowly, then the last bit tore', ok: true, msg: 'Sharp eyes! Slow cracking always leaves a smooth patch first.' },
      { id: 'b', label: 'It got chopped cleanly in one hit', ok: false, msg: 'A single chop wouldn’t leave two totally different surfaces.' },
      { id: 'c', label: 'The bolt simply unscrewed itself', ok: false, msg: 'It’s snapped in half, not unscrewed!' },
    ],
  },
  'g-ev-pipe': {
    prompt: '🔧 Tool Check: Why would a mechanic slide a 3-foot iron pipe over a wrench?',
    hint: 'Think of a seesaw — a longer handle gives way more turning push.',
    options: [
      { id: 'a', label: 'To keep the wrench clean from grease', ok: false, msg: 'Nope — a pipe makes the handle longer, not cleaner!' },
      { id: 'b', label: 'To multiply force (way too tight!)', ok: true, msg: 'Bingo! A 3-ft pipe adds ~3× force and stretches the bolt.' },
      { id: 'c', label: 'To measure the wheel size', ok: false, msg: 'That’s a lever extension, not a ruler.' },
    ],
  },
  'g-ev-scrap': {
    prompt: '🪣 Spot the Problem: One bolt inside the tin has brown rust flakes in its threads. Is it safe for a truck wheel?',
    hint: 'Wheel bolts carry tons of weight — hidden rust acts like tiny invisible cracks.',
    options: [
      { id: 'a', label: 'Yes — rust makes bolts stick tighter', ok: false, msg: 'Actually rust weakens steel and hides tiny cracks!' },
      { id: 'b', label: 'No — used rusty bolts are risky on wheels', ok: true, msg: 'Correct! Never reuse a rusted scrap-box bolt on a wheel.' },
    ],
  },
  'g-ev-card': {
    prompt: '📅 Date Detective: Bolt fitted 3 days ago, zero crash, zero heavy cargo. Was it a wild accident?',
    hint: 'Normal highway bumps shouldn’t break a healthy steel bolt in 3 days.',
    options: [
      { id: 'a', label: 'No — it was a normal everyday trip', ok: true, msg: 'Unlocked! That means something was already wrong with the bolt before the trip.' },
      { id: 'b', label: 'Yes — the driver must have jumped a bridge', ok: false, msg: 'The card shows zero accident or damage!' },
    ],
  },
  'g-ev-rh-mud': {
    prompt: '💧 Mud Check: Dry mud splashes cover the outside of the rim. Could a muddy puddle snap a thick steel wheel bolt?',
    hint: 'Think carefully — mud looks messy, not mechanically destructive!',
    options: [
      { id: 'a', label: 'No — mud alone can’t snap healthy steel', ok: true, msg: 'Smart filter! Keep this clue noted, but watch out for distractions.' },
      { id: 'b', label: 'Yes — mud softens bolts in minutes', ok: false, msg: 'Wet mud doesn’t soften solid steel bolts!' },
    ],
  },

  // ===== LEVEL 2: SUGAR MILL SHAFT =====
  'ev-fracture-sample': {
    prompt: '🔍 First Glance: Feel the broken steel end. Most of it is smooth, only a small bottom strip is rough. Normal smash or slow crack?',
    hint: 'If a giant jam broke it in 1 second, the whole end would look rough and torn.',
    options: [
      { id: 'a', label: 'Slow crack over time (not one smash)', ok: true, msg: 'Nice instinct! Let’s bag it for the lab to prove it.' },
      { id: 'b', label: 'Instant massive smash', ok: false, msg: 'Look again — a huge smash leaves the whole face rough, not 80% smooth.' },
    ],
  },
  'ev-logbook': {
    prompt: '📒 Logbook Check: The entry says “Incoming check: ______”. What sneaky shortcut did the mill take 14 days ago?',
    hint: 'They rushed to start crushing before 6 AM sunrise.',
    options: [
      { id: 'a', label: 'They skipped checking the new part', ok: true, msg: 'Busted! Nobody checked the workshop rod before bolting it in.' },
      { id: 'b', label: 'They painted the rod gold', ok: false, msg: 'No gold paint here — they skipped the safety measurement!' },
    ],
  },
  'ev-drawing': {
    prompt: '📐 Blueprint Riddle: The boxed note says “Sharp inside corners STRICTLY ______.” Fill the blank!',
    hint: 'Sharp corners act like the tear notch on a biscuit wrapper.',
    options: [
      { id: 'a', label: 'REQUIRED', ok: false, msg: 'No! Sharp corners trap force and crack steel.' },
      { id: 'b', label: 'FORBIDDEN (must be rounded!)', ok: true, msg: 'Yes! The plan demanded a smooth 6 mm round curve.' },
    ],
  },
  'ev-ammeter': {
    prompt: '📈 Meter Puzzle: Red danger line is 180. Blue ink line stayed around 145 all night until 2:47 AM. Did Suresh overload it?',
    hint: 'Compare 145 against 180 — is 145 bigger than 180?',
    options: [
      { id: 'a', label: 'Yes — 145 is way too high', ok: false, msg: '145 is safely BELOW the 180 danger mark.' },
      { id: 'b', label: 'No — the load stayed calm and safe', ok: true, msg: 'Suresh is cleared by the meter paper!' },
    ],
  },
  'ev-jobcard': {
    prompt: '🧾 Secret Scribble: A tiny pencil note is hidden in the corner of the workshop bill. What happens when a round bit breaks at 11 PM?',
    hint: 'The workshop promised delivery before morning.',
    options: [
      { id: 'a', label: 'They cut it with a square flat bit instead', ok: true, msg: 'Huge catch! That square bit left the razor-sharp corner that cracked the rod!' },
      { id: 'b', label: 'They stopped work for 3 days', ok: false, msg: 'No, they delivered it the very next morning at 6 AM!' },
    ],
  },
  'ev-wet-cane': {
    prompt: '🌧️ Damp Cane Slip: One cart arrived damp at 1:30 AM. Does a damp slip alone prove the rollers jammed?',
    hint: 'Always double-check claims against the real power meter paper!',
    options: [
      { id: 'a', label: 'No — you must check the power meter too', ok: true, msg: 'Good detective habit! Never blame someone from a single paper slip.' },
      { id: 'b', label: 'Yes — damp cane always snaps steel', ok: false, msg: 'Check the meter: power stayed calm at ~145 A!' },
    ],
  },

  // ===== LEVEL 3: CHEMICAL PLANT PIPE =====
  'c-ev-leak': {
    prompt: '🧪 Look at the leak: The metal around the hole is orange-green and pitted like a sponge. What attacked it?',
    hint: 'High pressure bursts pipes cleanly like a balloon; salty chemicals eat holes.',
    options: [
      { id: 'a', label: 'Rust / chemical eating through the steel', ok: true, msg: 'Right! Those deep pits are classic rust eating from inside out.' },
      { id: 'b', label: 'A hammer dent from outside', ok: false, msg: 'The damage is eaten right through the inside seam.' },
    ],
  },
  'c-ev-gauge': {
    prompt: '⏱️ Gauge Check: Danger mark = 10 bar. Wall needle reads = 4 bar. Is the pump operator guilty?',
    hint: '4 is less than half of 10!',
    options: [
      { id: 'a', label: 'No — 4 bar is totally safe', ok: true, msg: 'Imran kept the pump gentle and safe all month!' },
      { id: 'b', label: 'Yes — it burst from high pressure', ok: false, msg: 'Check the number: 4 bar is far below 10 bar.' },
    ],
  },
  'c-ev-bill': {
    prompt: '🧾 Code Decoder: Order says “SS-316” (rust-proof). Delivered stamp says “#BAT-MS” (Mild Steel). Did they match?',
    hint: 'MS = cheap Mild Steel, NOT Stainless 316!',
    options: [
      { id: 'a', label: 'No! Wrong cheap steel was delivered', ok: true, msg: 'Caught red-handed! Bharat Alloy Traders swapped the steel grade.' },
      { id: 'b', label: 'Yes, both mean the same thing', ok: false, msg: 'Big difference — mild steel rusts fast in salty water.' },
    ],
  },
  'c-ev-water': {
    prompt: '💧 Quick Science: What happens when warm salty chemical water sits inside plain steel?',
    hint: 'Think of a bicycle left in salty sea air.',
    options: [
      { id: 'a', label: 'It rusts fast and eats holes', ok: true, msg: 'Exactly — salty water demands real stainless steel 316.' },
      { id: 'b', label: 'It polishes the metal stronger', ok: false, msg: 'Salt speeds up rusting, never polishing.' },
    ],
  },
  'c-ev-rh-paint': {
    prompt: '🎨 Paint Check: Silver paint is flaking off the OUTSIDE of the pipe. Did outside paint cause an INSIDE chemical hole?',
    hint: 'Real rust-proof stainless steel doesn’t even need silver paint to look shiny!',
    options: [
      { id: 'a', label: 'No — peeling paint hides cheap mild steel underneath', ok: true, msg: 'Good catch! The real damage came from inside.' },
      { id: 'b', label: 'Yes — missing paint makes inside water boil', ok: false, msg: 'Paint on the outside can’t make inside holes appear.' },
    ],
  },

  // ===== LEVEL 4: POWER STATION BLADE =====
  'p-ev-blade': {
    prompt: '⚙️ Blade Clue: The tip is smoothly rubbed flat with zero dents. What caused that?',
    hint: 'A bird/rock leaves a dent; growing longer makes the tip rub the outer wall.',
    options: [
      { id: 'a', label: 'It got longer and scraped the wall', ok: true, msg: 'Great catch! Now find out why the metal stretched!' },
      { id: 'b', label: 'A rock smashed into it', ok: false, msg: 'A rock would leave a jagged dent, not a smooth rub.' },
    ],
  },
  'p-ev-screen': {
    prompt: '🛡️ Check the mesh: Zero holes, zero feathers, zero scratches. Did anything fly inside?',
    hint: 'A bird couldn’t magically pass through an unbroken steel mesh.',
    options: [
      { id: 'a', label: 'No — intake path was spotless', ok: true, msg: 'Flying-object theory ruled out!' },
      { id: 'b', label: 'Yes — maybe an invisible pebble', ok: false, msg: 'Not likely — the mesh caught nothing!' },
    ],
  },
  'p-ev-valve': {
    prompt: '🔴 Valve Mystery: This red cooling valve is stuck halfway shut. What happens to the steam temperature?',
    hint: 'Less cool water flowing in means hotter steam staying inside.',
    options: [
      { id: 'a', label: 'Steam gets dangerously hotter', ok: true, msg: 'Unlocked! That stuck valve cooked the blades for 4 months.' },
      { id: 'b', label: 'Steam freezes into ice', ok: false, msg: 'Less cooling water = hotter, not colder!' },
    ],
  },
  'p-ev-dial': {
    prompt: '🌡️ Dial Check: The amber needle stayed +70°C above safe limit for 4 straight months. What does nonstop heat do to spinning metal?',
    hint: 'Think of warm plastic pulled tight — it slowly stretches.',
    options: [
      { id: 'a', label: 'Makes it softer so it stretches slowly', ok: true, msg: 'Spot on! Engineers call this slow hot-stretch “creep.”' },
      { id: 'b', label: 'Shrinks the blade shorter', ok: false, msg: 'Wait till you check the caliper length!' },
    ],
  },
  'p-ev-caliper': {
    prompt: '📏 Measure Puzzle: Brand-new blade = 400 mm. Used blade = 404 mm. What changed?',
    hint: '404 − 400 = +4 mm!',
    options: [
      { id: 'a', label: 'It stretched 4 mm longer!', ok: true, msg: 'Proof locked! +4 mm stretch pushed the tip right into the outer wall.' },
      { id: 'b', label: 'It stayed the exact same size', ok: false, msg: 'Look closer: 404 mm is longer than 400 mm.' },
    ],
  },
  'p-ev-rh-feather': {
    prompt: '🪶 Feather Check: A feather sits on the floor by the open door. Does that prove a bird hit the turbine blade?',
    hint: 'Remember to check the steel intake mesh screen before blaming a bird!',
    options: [
      { id: 'a', label: 'No — check the intake screen first', ok: true, msg: 'Smart! A stray feather near a door isn’t proof.' },
      { id: 'b', label: 'Yes — feathers always mean turbine smash', ok: false, msg: 'The intake screen was clean and unbroken!' },
    ],
  },

  // ===== LEVEL 5: OLD RIVER BRIDGE =====
  'b-ev-crack': {
    prompt: '🌉 Girder Check: Where did the giant crack start?',
    hint: 'Remember the Sugar Mill Biscuit Wrapper Rule!',
    options: [
      { id: 'a', label: 'Right at the sharp weld notch', ok: true, msg: 'Yes! That sharp notch trapped every bus’s bending pull.' },
      { id: 'b', label: 'In the flat painted middle', ok: false, msg: 'Cracks almost always start at sharp notches.' },
    ],
  },
  'b-ev-rust': {
    prompt: '🌧️ Rainwater Riddle: Trapped water sits inside a sharp steel notch for years. Help or harm?',
    hint: 'Water + steel + time = rust!',
    options: [
      { id: 'a', label: 'Harm — rust makes the crack grow faster', ok: true, msg: 'Unlocked! Rust and sharp corners team up to wreck steel.' },
      { id: 'b', label: 'Help — washes the steel stronger', ok: false, msg: 'Standing water weakens steel through rust.' },
    ],
  },
  'b-ev-bus': {
    prompt: '🚌 Load Check: Weight log shows only normal city passenger buses crossed. Are bus drivers guilty?',
    hint: 'A town bridge is designed for normal daily buses!',
    options: [
      { id: 'a', label: 'No — traffic was completely normal', ok: true, msg: 'Drivers cleared! The real fault lies in the steel itself.' },
      { id: 'b', label: 'Yes — buses are illegal on bridges', ok: false, msg: 'City bridges are literally built for city buses!' },
    ],
  },
  'b-ev-stamp': {
    prompt: '🏷️ Familiar Name: Stamp reads “#BAT-991”. Where did we see “BAT” before?',
    hint: 'Remember the fake stainless pipe in Level 3 and the desk note in Level 2!',
    options: [
      { id: 'a', label: 'Bharat Alloy Traders — repeat shortcut supplier!', ok: true, msg: 'Everything connects! All 3 cases lead back to Bharat Alloy Traders.' },
      { id: 'b', label: 'A random cricket bat shop', ok: false, msg: 'No — BAT stands for Bharat Alloy Traders!' },
    ],
  },
  'b-ev-rh-rumor': {
    prompt: '📄 Rumor Check: A flyer blames “loud night trucks.” Should you trust an angry flyer over official weighbridge logs?',
    hint: 'Always check measured numbers, not rumors.',
    options: [
      { id: 'a', label: 'No — verify with real load records', ok: true, msg: 'Good call! Rumors are classic red herrings.' },
      { id: 'b', label: 'Yes — loud exhaust noise cracks bridges', ok: false, msg: 'Noise doesn’t crack steel girders.' },
    ],
  },

  // ===== LEVEL 6: CRANE HOOK (STEEL YARD) =====
  'h-ev-hook': {
    prompt: '🪝 Hook Face Check: Bright, flat, sparkly broken surface with zero bending. Does that match a sudden brittle snap?',
    hint: 'Tough hooks bend slowly; glass-hard brittle steel snaps flat and sparkly.',
    options: [
      { id: 'a', label: 'Yes — classic brittle fracture with zero warning', ok: true, msg: 'Sharp eyes! Now find out why the steel was so brittle.' },
      { id: 'b', label: 'No — it slowly stretched open like rubber', ok: false, msg: 'Zero bending or stretching happened here!' },
    ],
  },
  'h-ev-log': {
    prompt: '📊 Load Log Check: Safe limit = 10 tonnes. Lifted bundle = 4.2 tonnes. Was Harish overloading?',
    hint: 'Compare 4.2 against 10.',
    options: [
      { id: 'a', label: 'No — 4.2 t is less than half the limit', ok: true, msg: 'Harish cleared by the digital crane log!' },
      { id: 'b', label: 'Yes — 4.2 t is way over 10 t', ok: false, msg: '4.2 is safely below 10 tonnes.' },
    ],
  },
  'h-ev-invoice': {
    prompt: '🔥 Heat-Treat Riddle: What happens when you dunk red-hot steel into cold water (quench) and SKIP re-heating (temper)?',
    hint: 'Think of glass — very hard, yet shatters with one bump!',
    options: [
      { id: 'a', label: 'It becomes glass-brittle and snaps easily', ok: true, msg: 'Huge catch! Skipping tempering ruined the hook’s toughness.' },
      { id: 'b', label: 'It becomes soft like clay', ok: false, msg: 'Quenching makes steel VERY hard, not soft.' },
    ],
  },
  'h-ev-rigging': {
    prompt: '🪢 Sling Check: All wire strands are smooth and intact. Does that suggest a huge sudden overload yank?',
    hint: 'Overloads fray or stretch wire ropes first!',
    options: [
      { id: 'a', label: 'No — load stayed gentle and normal', ok: true, msg: 'Double proof that Harish didn’t overload the crane.' },
      { id: 'b', label: 'Yes — clean ropes always mean overload', ok: false, msg: 'Overloads damage wire ropes.' },
    ],
  },
  'h-ev-shackle': {
    prompt: '🎨 Paint Check: A small scratch sits on the yellow outer paint. Did that scratch snap the thick steel hook?',
    hint: 'Cosmetic paint wear vs. brittle steel inside!',
    options: [
      { id: 'a', label: 'No — just normal paint wear (red herring!)', ok: true, msg: 'Great filter! Don’t get distracted by surface scrapes.' },
      { id: 'b', label: 'Yes — missing yellow paint weakens steel', ok: false, msg: 'Surface paint scratches don’t cause brittle fracture inside steel.' },
    ],
  },
};

export function getCluePuzzle(evId) {
  return CLUE_PUZZLES[evId] || null;
}

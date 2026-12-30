# Failure Detective — 6-Level Mystery Game

An interactive 2D detective game set across Indian industrial towns where machines break, honest workers get blamed, and **you** uncover what really happened. Built as a warm, tactile paper-folder web app — playable by anyone with **no engineering degree required**, while staying grounded in real failure-analysis principles.

---

## Table of Contents
1. [Quick Start (How to Run)](#quick-start-how-to-run)
2. [Game Overview & Core Loop](#game-overview--core-loop)
3. [All 5 Levels & Difficulty Progression](#all-5-levels--difficulty-progression)
4. [Interactive Lab Checks & Mini-Puzzles](#interactive-lab-checks--mini-puzzles)
5. [Hints & Plain-English Learning](#hints--plain-english-learning)
6. [Rewards, Ranks & Badges](#rewards-ranks--badges)
7. [Multiplayer Leaderboard (Solo & Team)](#multiplayer-leaderboard-solo--team)
8. [Team Up Co-op Mode](#team-up-co-op-mode)
9. [Project Structure & Assets](#project-structure--assets)
10. [Real Engineering Behind the Stories](#real-engineering-behind-the-stories)
11. [Tech Stack & Saving Data](#tech-stack--saving-data)
12. [Troubleshooting & Resetting Progress](#troubleshooting--resetting-progress)

---

## Quick Start (How to Run)

No build step or package installs needed. You only need Python (or any static HTTP server) because the app uses ES modules (`type="module"`).

```powershell
# From the game folder:
cd "c:\Users\mrkri\OneDrive\Desktop\game"
python -m http.server 8765
```

Then open **`http://localhost:8765`** in any modern browser (Chrome, Edge, Firefox, Safari).

> **Tip:** Do not double-click `index.html` directly (`file://...`), because browsers block ES module imports from local files. Always run it through a local server.

---

## Game Overview & Core Loop

Every level follows the same 5-step investigation loop so players investigate clues with their own eyes instead of reading walls of text:

1. **Talk (Briefing & Witness)** — Listen to the owner/manager pushing a quick blame story, ask follow-up questions to uncover scribbled notebook hints, and hear the accused worker's side.
2. **Scene Visit (2D Hotspot Exploration)** — Inspect a custom-illustrated 2D industrial bay, click glowing markers to collect parts, logs, gauges, blueprints, and bills.
3. **Lab Checks (Budgeted Puzzles)** — Spend a limited budget (`₹`) and time (`hrs`) to run diagnostic checks featuring hands-on **choice** and **slider** puzzles. You cannot always afford every check, so prioritize wisely.
4. **Story Board (Causal Reconstruction)** — Pin collected clues into three columns:
   - `1. Why it started` → `2. How it broke` → `3. What was innocent / normal`
   Includes instant gentle feedback (`✓ Nice fit!`) and progressive **💡 Hint** buttons.
5. **Final Report & Consequence** — Name the real cause, responsible party (where applicable), and corrective fix, backed by at least **2 collected clues**. Advance weeks later to see whether your fix stopped another failure — and claim your rewards.

---

## All 5 Levels & Difficulty Progression

The game ramps smoothly from **Beginner** to **Expert**, connected by a recurring supplier mystery (**Bharat Alloy Traders**):

| Level | Title & Location | Difficulty | Budget / Time | Hotspots & Checks | Real Cause |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **The Snapped Truck Bolt**<br>*Shree Ram Transport Garage, Pune* | Beginner | ₹4,000 · 4 hrs | 4 hotspots · 2 checks *(Magnifier Look, Wrench Pull Test)* | Rusted scrap-box bolt over-tightened with a 3-ft pipe extension cracked under normal bumps. |
| **2** | **The Sugar Mill Shaft**<br>*Sahyadri Sugar Works, Kolhapur* | Easy–Medium *(Flagship Case)* | ₹10,000 · 10 hrs | 6 hotspots · 4 checks *(Magnifying Glass, Corner Bend Check, Steel Strength Poke, Super-Zoom Camera)* | Local workshop cut a sharp `0.3 mm` corner instead of the drawing's rounded `6.0 mm` curve; incoming check was skipped. Night operator Suresh is innocent. |
| **3** | **The Leaking Plant Pipe**<br>*Narmada Dye Works, Surat* | Medium | ₹8,000 · 8 hrs | 4 hotspots · 2 checks *(Magnet & Grade Check, Rust Speed Check)* | Supplier **Bharat Alloy Traders** delivered cheap mild steel painted silver instead of stainless 316, causing fast rust leaks in salty chemical water. |
| **4** | **The Power Station Blade**<br>*Kaveri Thermal Plant, Nagpur* | Hard | ₹7,500 · 7 hrs | 5 hotspots · 2 checks *(Hot-Stretch Simulator, Impact Mark Check)* | Stuck red cooling valve ran steam `+70°C` too hot for 4 months, stretching the spinning blade `+4 mm` until it scraped the casing. |
| **5** | **The Old River Bridge**<br>*Indravati River Bridge* | Expert Finale | ₹9,000 · 9 hrs | 5 hotspots · 2 checks *(Steel Purity Check, Chain-Reaction Meter)* | Combined failure: weak, dirty `#BAT-991` steel from **Bharat Alloy Traders** + sharp weld notch + rainwater rust + daily bus traffic. Player chooses whether to expose the town's biggest employer honestly. |
| **6** | **The Snapped Crane Hook**<br>*Deccan Steel Yard, Nashik* | Expert *(Steel Yard)* | ₹8,500 · 8 hrs | 5 hotspots · 3 checks *(Load Log Check, Hardness Test, Fracture Surface Look)* | Brittle fracture: replacement hook was quenched hard (`60 HRC`) and **never tempered**, snapping like glass under a normal `4.2 t` lift (`10 t` limit). Crane operator Harish is innocent. |

- **Unlocking:** Strictly sequential — only **Level 1** starts unlocked; clearing each level unlocks the next. Anyone can read any level's story via **Read Story**.

---

## New Gameplay Features (All 6 Levels)

- **📓 Evidence Notebook:** Top-bar button inside every level listing collected clues with their source and letting you **compare any two clues side by side**.
- **🪤 Red Herrings & Confidence Betting:** Each level includes believable red-herring clues (explained on the outcome screen). Before submitting your Final Report, pick **Low / Medium / High** confidence (`High` gives `+100 XP` if right or `−40 XP` if wrong; XP never drops below `0`).
- **🤝 Accused Worker Trust Meter:** Starts at `50/100`. Respectful questions raise trust; blaming questions lower it. At `75+` trust, the worker reveals an **optional bonus clue** (no level becomes impossible at low trust).
- **🎬 Case Recap (SVG Animation):** After every level, watch a 4-step animated timeline (Play/Pause/Next Step, respects `prefers-reduced-motion`), see clues you missed, and read one real-life lesson.
- **🔥 Daily Mini-Case:** On the Levels screen, solve one 2-minute puzzle per local day (14 technically accurate cases in `dailyCases.js`, repeating every 14 days, 1 attempt per profile per day, `+50 XP`, streak counter that resets after a missed day).
- **🌐 English / Hindi Toggle (`EN / हिंदी`):** Top-bar toggle saved in `localStorage`. Everyday Hindi strings live in `i18n/hi.js` with automatic fallback to `i18n/en.js`; saved data and answer IDs remain language-independent.

---

## Interactive Lab Checks & Mini-Puzzles

- **Level 2 — Sugar Mill (Special Interactive Bench):**
  - **Power Meter Quick Check:** Read the blue ink current trace (`138–152 A` vs `180 A` red danger line) and confirm whether the crusher overloaded.
  - **Magnifying Glass Puzzle 1:** Tap numbered pins `1`, `2`, and `3` on the broken shaft face (starting corner, wavy rings, small ~20% rough strip).
  - **Magnifying Glass Puzzle 2:** Slide the **blue rounded blueprint corner** directly over the **red sharp metal corner** to expose the missing curve.
  - **Corner Bend Check:** Compare **Sharp (workshop)**, **Slightly rounded**, and **Smooth curve (blueprint)** presets (or drag the slider) to watch the force pile up in the corner past the crack line. Optional toggle reveals exact engineering numbers.
  - **Steel Strength Poke:** Poke 3 spots (slot edge, middle, center) on the steel slice to verify the metal lands in the safe green zone.
  - **Super-Zoom Camera:** Switch between the smooth crack-growth zone (step-by-step lines) and the rough final-snap strip (normal tear pockets).
- **Levels 1, 3, 4 & 5 (Unified Case Engine):**
  - Each level includes **choice-based diagnostic puzzles** and **live danger-bar sliders** (Wrench Pull, Rust Speed, Hot-Stretch Creep, Chain-Reaction Risk).

---

## Hints & Plain-English Learning

- Every **Guide** modal replaces dense formulas with simple everyday analogies:
  - **Biscuit Wrapper Rule:** A tiny sharp cut lets force tear steel apart easily.
  - **Paperclip Rule:** Repeated gentle bending slowly snaps metal after ~12 lakh turns.
- **Hint buttons (`💡`)** appear inside briefing notes, lab puzzles, and every Story Board.
- **Hint Tokens** are earned by clearing levels (and bonus tokens from the **Clue Finder** team role).

---

## Rewards, Ranks & Badges

### Level Rewards
Clearing each level awards:
- **Stars (1–3)** based on accuracy, puzzle completion, and clues collected
- **🪙 Coins** (Level 2 awards **+200 bonus Coins** if you finish with `₹4,000+` unspent!)
- **⚡ XP** (plus bonus XP in **Team Up** mode)
- **💡 Hint Tokens**
- **🏅 Trophy Badges**

### Detective Ranks (by XP)
| XP Threshold | Rank |
| :--- | :--- |
| `0 XP` | 🪪 Trainee |
| `250 XP` | 🔍 Junior Detective |
| `600 XP` | 🧪 Lab Solver |
| `1,050 XP` | ⭐ Chief Investigator |
| `1,500 XP` | 🏆 Town Legend |

### Collectible Badges (7 Total)
| Badge | Name | How to Earn |
| :--- | :--- | :--- |
| 🔩 | **First Crack** | Clear Level 1 (The Snapped Truck Bolt) |
| ⚙️ | **Mill Hero** | Clear Level 2 (The Sugar Mill Shaft) |
| 💰 | **Smart Saver** | Finish Level 2 with ₹4,000+ left in the lab budget |
| 🧪 | **Rust Buster** | Clear Level 3 (The Leaking Plant Pipe) |
| 🔥 | **Heat Tracker** | Clear Level 4 (The Power Station Blade) |
| 🌉 | **Bridge Guardian** | Clear Level 5 (The Old River Bridge) |
| 🪝 | **Hook Inspector** | Clear Level 6 (The Snapped Crane Hook) |
| 🤝 | **Dream Team** | Clear any level with Team Up mode active |

---

## Multiplayer Leaderboard (Solo & Team)

Accessible anytime from **Leaderboard & Badges** in the top bar:
- **Solo Players Tab:** Ranks players by XP, levels cleared, stars, and coins. Pre-seeded with demo rivals (*Priya M.*, *Rohan K.*, *Sneha P.*, *Aarav S.*) so the board feels alive immediately.
- **Team Squads Tab:** Ranks co-op teams by combined score and squad code.
- **Switch / Add Player:** Friends playing on the same device can create separate detective profiles, each keeping their own XP, coins, badges, unlocked levels, and leaderboard spot.

---

## Team Up Co-op Mode

Click **🤝 Team Up** in the top bar (or on the Cover / Levels screen) to form a **2–3 player local co-op squad** with a shareable **Squad Code** (e.g., `CASE-482`).

### Team Roles & Real Gameplay Perks
| Role | Perk |
| :--- | :--- |
| **🔍 Clue Finder** | +1 free Hint token earned per cleared level |
| **🧪 Lab Saver** | **20% discount** on all lab checks across all 5 levels |
| **💬 People Person** | +25 bonus XP per cleared level |

### Co-op Features
- **Live Turn Bar:** Shows the active team, Squad Code, current player's turn, and a **Next Teammate →** switcher inside every level.
- **Shared Team Notes:** In-game scratchpad where teammates can leave clue notes for each other.
- **Team Leaderboard:** Automatically adds your squad's combined score and levels cleared.

---

## Project Structure & Assets

```text
game/
├── index.html          # Semantic HTML shell, all screens & native <dialog> modals
├── styles.css          # Warm paper-folder desk theme, responsive layout, animations
├── app.js              # Main state machine, persistence, rewards, leaderboard, Team Up & Level 2
├── data.js             # Level metadata, badges, ranks, team roles, Level 2 data & simple guide
├── cases.js            # Full story, clues, hotspots, tests & outcomes for Levels 1, 3, 4, 5 & 6
├── cluePuzzles.js      # Interactive solve-to-unlock mini-puzzles for every scene clue
├── dailyCases.js       # 14 technically accurate Daily Mini-Cases & streak helpers
├── extraCaseUI.js      # Unified 5-step interactive case engine for Levels 1, 3, 4, 5 & 6
├── i18n.js             # Lightweight EN/HI switcher with English fallback
├── i18n/
│   ├── en.js           # English language pack
│   └── hi.js           # Simple everyday Hindi language pack
├── visuals.js          # Interactive SVG charts, fracture face, blueprint slider & Case Recap
├── README.md           # This file
└── assets/
    ├── hero_desk.jpg           # Cover workbench illustration
    ├── owner_portrait.jpg      # Level 2 owner portrait (Rajesh Deshmukh)
    ├── operator_portrait.jpg   # Level 2 witness portrait (Suresh Pawar)
    ├── portrait_mahesh.jpg     # Level 1 client portrait (Mahesh Kulkarni)
    ├── portrait_meera.jpg      # Level 3 client portrait (Meera Desai)
    ├── scene_garage.jpg        # Level 1 illustrated truck garage bay
    ├── site_sugar_mill.jpg     # Level 2 illustrated sugar mill crusher bay
    ├── scene_chemical.jpg      # Level 3 illustrated chemical dye plant pipe room
    ├── scene_power.jpg         # Level 4 illustrated thermal power turbine bay
    ├── scene_bridge.jpg        # Level 5 illustrated river town steel bridge deck
    └── scene_crane_yard.svg    # Level 6 steel yard placeholder illustration
```

---

## Real Engineering Behind the Stories

Even though the UI uses plain, friendly language, every case maps to real materials-failure concepts (Callister's *Materials Science and Engineering*, Chapter 8):

- **Level 1 (Bolt):** Fatigue + corrosion + bolt preload over-torque.
- **Level 2 (Sugar Mill Shaft):** High-cycle bending fatigue at a sharp keyway stress riser (`Ø120 mm` EN19/AISI 4140 shaft, `60 rpm × 14 days = 1,209,600 cycles`, nominal stress `115 MPa`, modified endurance limit `S_e = 210 MPa`):
  - Drawing spec `R = 6.0 mm` → `K_t = 1.45`, Neuber `K_f = 1.37` → effective stress `158 MPa < S_e` *(infinite life)*.
  - Workshop corner `r = 0.3 mm` → `K_t = 3.80`, Neuber `K_f = 2.46` → effective stress `283 MPa > S_e` *(predicted life ~1.41 × 10⁶ cycles)*.
- **Level 3 (Pipe):** Pitting corrosion / wrong material selection (mild steel instead of AISI 316 stainless in chloride-rich water).
- **Level 4 (Turbine Blade):** Thermal creep (high-temperature plastic elongation under constant centrifugal load).
- **Level 5 (Bridge Girder):** Multi-factor failure (material inclusions/defects + stress concentration + corrosion fatigue + cyclic loading) combined with engineering ethics.

---

## Tech Stack & Saving Data

- **Frontend:** Vanilla HTML5, CSS3, ES Modules JavaScript (no frameworks, no build tools).
- **Audio:** Optional lightweight Web Audio API sound effects (toggleable via **Sound** in the top bar).
- **Accessibility:** Native `<dialog>` modals (with `closedby="any"` fallback), keyboard focus management, `aria-live` toast updates, high-contrast focus outlines, and semantic `<fieldset>`/`<legend>` forms.
- **Persistence:** Saved locally in the browser via `localStorage` under key `failure_detective_v2` (stores player profiles, coins, XP, badges, unlocked/cleared levels, solo & team leaderboards, and active team squad).
  - *Note:* Because this is a pure static web app with no backend server, **Team Up** and the **Leaderboard** work locally on the same browser/device.

---

## Troubleshooting & Resetting Progress

- **Blank page or broken scripts:** Make sure you opened `http://localhost:8765` via a local HTTP server (not `file://`).
- **Reset all saved progress, players & leaderboard:** Open browser DevTools (`F12` → Console) and run:
  ```js
  localStorage.removeItem('failure_detective_v2');
  location.reload();
  ```
- **Images not updating after edits:** Hard-refresh with `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac).

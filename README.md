# Failure Detective

An interactive engineering detective game set in Indian industrial towns. Investigate machine failures, examine evidence, run lab checks, and uncover the real causes behind incidents where workers are often blamed unfairly.

The game introduces materials-failure concepts through story-driven investigations and accessible explanations. No engineering background is required to play.

## Features

- **Six investigation levels** with increasing difficulty.
- **Interactive scenes** where players inspect hotspots and collect evidence.
- **Diagnostic lab checks** with choice-based and slider-based puzzles.
- **Evidence Notebook** to review and compare collected clues.
- **Witness conversations** and a worker-trust system.
- **Red herrings and confidence selection** before submitting a final report.
- **Case Recaps** that explain the failure sequence after each level.
- **Daily Mini-Cases** with a streak system.
- **English and Hindi language options.**
- **Progression system** with XP, coins, stars, ranks, hint tokens, and badges.
- **Team Up mode** for a local 2–3 player squad experience.
- **Local leaderboards** and separate player profiles on the same browser/device.

## The Investigation

Each case follows a five-stage process:

1. **Briefing:** Hear the incident report and question the people involved.
2. **Site Investigation:** Explore the industrial scene and collect clues.
3. **Lab Checks:** Spend limited time and budget on diagnostic tests.
4. **Story Board:** Arrange evidence to explain how the failure happened.
5. **Final Report:** Identify the cause and recommend a corrective action. Review the consequences of the decision.

## Cases

| Level | Case | Main engineering concept |
|---|---|---|
| 1 | The Snapped Truck Bolt | Fatigue, corrosion, and over-tightening |
| 2 | The Sugar Mill Shaft | Bending fatigue and stress concentration at a sharp keyway |
| 3 | The Leaking Plant Pipe | Corrosion and incorrect material selection |
| 4 | The Power Station Blade | Thermal creep |
| 5 | The Old River Bridge | Combined failure factors, corrosion fatigue, and engineering ethics |
| 6 | The Snapped Crane Hook | Brittle fracture and improper heat treatment |

The cases are connected by a recurring supplier storyline involving **Bharat Alloy Traders**.

## Rewards and Progression

Players can earn:

- Stars based on investigation performance.
- Coins, XP, and hint tokens.
- Detective ranks and collectible badges.
- Bonus rewards for selected challenges and Team Up play.

Levels unlock sequentially as the player completes the previous case. Story content can also be explored through the game's **Read Story** option.

## Team Up and Leaderboards

Team Up supports a local squad of 2–3 players, with roles that provide different in-game bonuses. The game also includes solo and team leaderboard views and separate player profiles.

**Important:** This project has no backend or online multiplayer service. Player profiles, progress, squad information, and leaderboard data are stored in the browser. Team Up and leaderboard data are therefore local to the same browser/device and are not synchronized between different users or devices. A squad code is an in-game identifier; it does not create an online connection.

## Tech Stack

- **HTML5** — page structure
- **CSS3** — layout, responsive styling, and animations
- **Vanilla JavaScript** — game logic and interactions
- **JavaScript ES Modules** — modular code organization
- **Web Audio API** — optional sound effects
- **SVG** — interactive illustrations and case-recap visuals
- **localStorage** — local game progress and player data

No frontend framework, package manager, or build tool is required.

## Run Locally

Because the game uses JavaScript ES Modules, run it through a local HTTP server instead of opening `index.html` directly.

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. 3. Start a local server:

   ```bash
   python -m http.server 8765

4. Open this address in your browser:

   ```text
   http://localhost:8765
   ```

Python is only needed for this simple local-server command. Alternatively, use any static HTTP server.

## Project Structure

```text
Failure_Detective_Game/
├── index.html
├── styles.css
├── app.js
├── data.js
├── cases.js
├── cluePuzzles.js
├── dailyCases.js
├── extraCaseUI.js
├── visuals.js
├── i18n.js
├── i18n/
│   ├── en.js
│   └── hi.js
├── assets/
└── README.md
```

The JavaScript modules contain the game state and interface logic, case data, clue puzzles, daily challenges, language support, and visual components.

## Saving and Resetting Progress

Progress is saved in the current browser using `localStorage` under the key:

```text
failure_detective_v2
```

To reset the game's locally saved data:

1. Open the game in your browser.
2. Open Developer Tools (`F12`) and select the Console.
3. Run:

   ```javascript
   3. Run:

   
   localStorage.removeItem('failure_detective_v2');
   location.reload();
   

This clears the saved profiles, progress, rewards, and local leaderboard data for the current site in that browser.

## Notes

- Use a modern browser such as Chrome, Edge, Firefox, or Safari.
- If the page is blank or modules fail to load, confirm that the game is being served over HTTP rather than opened using a `file://` URL.
- If updated assets do not appear, try a hard refresh (`Ctrl + Shift + R` on Windows).

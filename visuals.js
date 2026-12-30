/**
 * Friendly, tactile paper-and-ink SVG puzzles & visuals.
 * Easy for anyone to understand at a glance — zero scary jargon up front,
 * optional "Show exact engineering numbers" toggle for teachers/students.
 */
import { CASE_CONFIG, computeFatigueStress, estimateFatigueLifeCycles } from './data.js';
import { t } from './i18n.js';

export function renderEvidenceIcon(name) {
  const icons = {
    shaft: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h7l2 2-2 2H2z"/><path d="M13 10h9v4h-9l2-2z"/></svg>`,
    book: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h5"/></svg>`,
    blueprint: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="10" cy="12" r="3.5"/><path d="M15.5 9h3M15.5 13h3"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18M4 15l4-2 4 1 4-3 4 2"/><path d="M4 7h16" stroke-dasharray="2 2"/></svg>`,
    person: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 19a7 7 0 0 1 14 0"/></svg>`,
    receipt: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>`,
    magnifier: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>`,
    sem: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M5 9c4-1 10-1 14 0M5 13c4-1 10-1 14 0"/></svg>`,
    hardness: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8l3-3M12 11l-3-3"/><path d="M4 18h16M8 14h8l-4 4z"/></svg>`,
    stress: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16"/><path d="M6 7c3 5 6 7 13 8"/></svg>`,
  };
  return icons[name] || icons.book;
}

export function buildAmmeterChartHTML(answered = null) {
  return `
  <figure class="tech-figure">
    <svg class="tech-svg" viewBox="0 0 560 215" role="img" aria-label="Power meter paper showing steady line around 145 amps all night, staying well below the red 180 amp danger line, dropping to zero at 2:47 AM">
      <defs>
        <pattern id="ammGrid" width="28" height="24" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 24" fill="none" stroke="#d9cfc0" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="560" height="215" rx="3" fill="#fbf7ee" stroke="#b9ad95"/>
      <rect x="58" y="22" width="474" height="150" fill="url(#ammGrid)" stroke="#9e947f" stroke-width="1"/>
      <text x="50" y="28" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#4f4a3f">200</text>
      <text x="50" y="45" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#a62c22" font-weight="700">180</text>
      <text x="50" y="76" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#4f4a3f">140</text>
      <text x="50" y="106" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#4f4a3f">100</text>
      <text x="50" y="140" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#4f4a3f">50</text>
      <text x="50" y="174" text-anchor="end" font-family="Courier Prime, monospace" font-size="10.5" fill="#4f4a3f">0</text>
      <rect x="58" y="61" width="376" height="16" fill="#4f8a5f" opacity="0.16"/>
      <line x1="58" y1="38" x2="532" y2="38" stroke="#a62c22" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="66" y="33" font-family="Courier Prime, monospace" font-size="10" fill="#a62c22" font-weight="700">RED DANGER LINE (180 A) — ALARM NEVER HIT</text>
      <path d="M58,69 L72,66 L85,71 L98,64 L112,68 L126,65 L139,72 L152,66 L166,69 L180,63 L193,67 L207,71 L221,65 L234,68 L248,64 L262,70 L275,67 L289,63 L302,68 L316,65 L330,71 L344,66 L357,68 L371,65 L385,70 L398,66 L412,67 L426,69 L434,66 L436,170 L532,170"
            fill="none" stroke="#1e3d59" stroke-width="2.3" stroke-linejoin="round"/>
      <line x1="435" y1="22" x2="435" y2="172" stroke="#a62c22" stroke-width="1.3" stroke-dasharray="3 3"/>
      <circle cx="435" cy="66" r="4.5" fill="#a62c22"/>
      <rect x="336" y="96" width="142" height="38" rx="3" fill="#232320"/>
      <text x="407" y="112" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#fff">2:47 AM · SNAPPED</text>
      <text x="407" y="126" text-anchor="middle" font-family="Courier Prime, monospace" font-size="9.5" fill="#f3d068">Power was only 144 A</text>
      <text x="58" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">10 PM</text>
      <text x="153" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">11 PM</text>
      <text x="248" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">12 AM</text>
      <text x="343" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">1 AM</text>
      <text x="438" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">2 AM</text>
      <text x="530" y="192" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4f4a3f">4 AM</text>
    </svg>
    <figcaption>Ink trace from the wall meter. Green strip = normal power. Notice how far the blue line stays below the red danger line.</figcaption>
  </figure>
  <div class="mini-puzzle">
    <p class="puzzle-q"><strong>Quick Check:</strong> Looking at the blue line, did Suresh overload the crusher before 2:47 AM?</p>
    <div class="puzzle-btns">
      <button type="button" class="btn-chip ${answered === 'yes' ? 'is-wrong' : ''}" data-meter-ans="yes">Yes — it spiked past 180</button>
      <button type="button" class="btn-chip ${answered === 'no' ? 'is-correct' : ''}" data-meter-ans="no">No — it stayed calm around 145</button>
    </div>
    ${answered === 'no' ? `<p class="puzzle-msg ok"><strong>Right!</strong> The boss assumed overload without checking. Suresh ran it normally.</p>` : ''}
    ${answered === 'yes' ? `<p class="puzzle-msg bad">Look at the dashed red line at 180 near the top—the blue line never touched it!</p>` : ''}
  </div>`;
}

export function buildVisualLabHTML(taggedClues = {}, slidePct = 0, hintLevel = 0) {
  const f1 = !!taggedClues.origin;
  const f2 = !!taggedClues.beach;
  const f3 = !!taggedClues.finalZone;
  const count = [f1, f2, f3].filter(Boolean).length;
  const aligned = slidePct >= 75;

  return `
  <div class="lab-interactive">
    <div class="lab-split">
      <div class="lab-pane">
        <div class="pane-header">
          <h4>Puzzle 1: Tap the 3 Clues on the Broken End</h4>
          <span class="mini-count ${count === 3 ? 'is-done' : ''}">${count} / 3 found</span>
        </div>
        <p class="pane-tip">Click circles <strong>1</strong>, <strong>2</strong>, and <strong>3</strong> to inspect the broken steel.</p>
        <div class="fracture-wrap">
          <svg class="tech-svg" viewBox="0 0 360 320" role="img" aria-label="Broken steel rod end showing a top slot with sharp corners, curved wavy rings across most of the face, and a small rough strip at the bottom">
            <defs>
              <radialGradient id="shaftMetal" cx="50%" cy="22%" r="76%">
                <stop offset="0%" stop-color="#c4ccd2"/>
                <stop offset="55%" stop-color="#98a0a8"/>
                <stop offset="100%" stop-color="#697078"/>
              </radialGradient>
              <clipPath id="shaftClip">
                <path d="M 142 36 L 142 66 L 218 66 L 218 36 A 128 128 0 1 1 142 36 Z"/>
              </clipPath>
              <pattern id="roughHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
                <path d="M0 0 L4 4 L0 8 M4 0 L8 4 L4 8" fill="none" stroke="#3b342d" stroke-width="1" opacity="0.55"/>
              </pattern>
            </defs>
            <circle cx="180" cy="160" r="133" fill="#2a2824" opacity="0.18"/>
            <path d="M 142 36 L 142 66 L 218 66 L 218 36 A 128 128 0 1 1 142 36 Z" fill="url(#shaftMetal)" stroke="#2b2d2f" stroke-width="3"/>
            <g clip-path="url(#shaftClip)">
              <ellipse cx="176" cy="64" rx="46" ry="30" fill="none" stroke="#454e57" stroke-width="1.5" opacity="0.72"/>
              <ellipse cx="177" cy="68" rx="68" ry="48" fill="none" stroke="#eceff1" stroke-width="1.3" opacity="0.7"/>
              <ellipse cx="178" cy="70" rx="88" ry="67" fill="none" stroke="#374049" stroke-width="1.6" opacity="0.65"/>
              <ellipse cx="179" cy="72" rx="108" ry="90" fill="none" stroke="#f0f2f4" stroke-width="1.5" opacity="0.65"/>
              <ellipse cx="180" cy="74" rx="126" ry="116" fill="none" stroke="#333a42" stroke-width="1.8" opacity="0.7"/>
              <ellipse cx="180" cy="74" rx="146" ry="142" fill="none" stroke="#e4e8eb" stroke-width="1.3" opacity="0.58"/>
              <ellipse cx="180" cy="74" rx="164" ry="164" fill="none" stroke="#384048" stroke-width="2" opacity="0.68"/>
              <path d="M 55 244 Q 180 205 305 244 L 312 310 L 48 310 Z" fill="#6e6052" stroke="#2c241d" stroke-width="1.8"/>
              <path d="M 55 244 Q 180 205 305 244 L 312 310 L 48 310 Z" fill="url(#roughHatch)"/>
              <line x1="148" y1="66" x2="149" y2="75" stroke="#182028" stroke-width="1.8"/>
              <line x1="158" y1="66" x2="158" y2="76" stroke="#182028" stroke-width="1.6"/>
              <line x1="172" y1="66" x2="173" y2="77" stroke="#182028" stroke-width="1.6"/>
              <text x="180" y="136" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#1e2226" font-weight="700">SMOOTH WAVY AREA</text>
              <text x="180" y="266" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#f7f3e8" font-weight="700">ROUGH END STRIP (~20%)</text>
            </g>
            <path d="M 142 54 L 142 66 L 154 66" fill="none" stroke="#a62c22" stroke-width="3"/>
            <path d="M 206 66 L 218 66 L 218 54" fill="none" stroke="#a62c22" stroke-width="3"/>
            <text x="180" y="24" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10.5" fill="#5e4b2c" font-weight="700">GEAR SLOT</text>
          </svg>
          <button type="button" class="svg-pin ${f1 ? 'is-found' : ''}" style="left:40%; top:21%;" data-fracture-pin="origin" aria-label="Check clue 1: sharp slot corner">1</button>
          <button type="button" class="svg-pin ${f2 ? 'is-found' : ''}" style="left:59%; top:49%;" data-fracture-pin="beach" aria-label="Check clue 2: wavy rings">2</button>
          <button type="button" class="svg-pin ${f3 ? 'is-found' : ''}" style="left:50%; top:82%;" data-fracture-pin="finalZone" aria-label="Check clue 3: small rough strip">3</button>
        </div>
        <ul class="pin-notes">
          <li class="${f1 ? 'note-found' : 'note-locked'}"><strong>1. Starting point:</strong> ${f1 ? 'Tiny tear marks sit right at the sharp slot corner—the crack started right here!' : 'Tap circle 1.'}</li>
          <li class="${f2 ? 'note-found' : 'note-locked'}"><strong>2. Wavy rings:</strong> ${f2 ? 'They ripple outward like water—meaning the crack crept slowly over days.' : 'Tap circle 2.'}</li>
          <li class="${f3 ? 'note-found' : 'note-locked'}"><strong>3. Rough strip:</strong> ${f3 ? 'Only the last 20% broke suddenly—so the load was mild, NOT overloaded.' : 'Tap circle 3.'}</li>
        </ul>
      </div>

      <div class="lab-pane">
        <div class="pane-header">
          <h4>Puzzle 2: Slide the Plan Over the Real Corner</h4>
          <button type="button" class="btn-link" id="btn-visual-hint">Need a hint?</button>
        </div>
        <p class="pane-tip">Drag the slider right to lay the blue blueprint curve on top of the real metal corner.</p>
        <div id="fillet-slide-wrap">${buildFilletSlideSVG(slidePct)}</div>
        <div class="slider-row" style="margin-top:0.65rem;">
          <span class="small-lbl">Apart</span>
          <input id="fillet-overlay-slider" type="range" min="0" max="100" value="${slidePct}" aria-label="Slide blueprint corner over the actual metal corner">
          <span class="small-lbl">Stacked</span>
        </div>
        ${hintLevel > 0 ? `<div class="hint-note"><strong>Hint:</strong> Slide all the way right. See that red empty corner? That missing round curve acts just like the little tear notch on a snack packet.</div>` : ''}
        <div class="note-strip ${aligned ? 'is-bad' : ''}" id="fillet-verdict-note">
          ${aligned
            ? '<strong>Aha! Spotted it!</strong> The real slot corner is razor-sharp (0.3 mm), while the blueprint asked for a smooth round curve (6 mm). That’s <strong>20× sharper</strong> than allowed!'
            : 'Slide right until both corners stack together to see what the workshop missed.'}
        </div>
      </div>
    </div>
  </div>`;
}

export function buildFilletSlideSVG(slidePct = 0) {
  const tx = Math.round((1 - slidePct / 100) * 145);
  return `
  <svg class="tech-svg" viewBox="0 0 360 220" role="img" aria-label="Interactive comparison sliding the blue rounded blueprint corner onto the red sharp workshop corner">
    <rect x="0" y="0" width="360" height="220" rx="3" fill="#fbf7ee" stroke="#c7bba2"/>
    <path d="M 66 28 L 66 164 L 220 164" fill="none" stroke="#a62c22" stroke-width="5" stroke-linejoin="miter"/>
    <circle cx="66" cy="164" r="10" fill="#a62c22" opacity="0.22"/>
    <text x="72" y="190" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#8f291e" font-weight="700">REAL PART (sharp corner)</text>
    <g transform="translate(${tx}, 0)">
      <path d="M 66 28 L 66 112 Q 66 164 118 164 L 220 164" fill="none" stroke="#1d659c" stroke-width="4.5" stroke-dasharray="8 5"/>
      ${slidePct >= 75 ? `<path d="M 66 112 Q 66 164 118 164 L 66 164 Z" fill="#a62c22" opacity="0.25"/>` : ''}
      <text x="80" y="54" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#1d659c" font-weight="700">BLUEPRINT (rounded)</text>
    </g>
    ${slidePct >= 75 ? `<text x="195" y="128" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#8f291e" font-weight="700">← This curve was missing!</text>` : ''}
  </svg>`;
}

export function buildStressLabHTML(filletMm = 0.3, showTech = false) {
  const { nominalStressMPa, enduranceLimitMPa } = CASE_CONFIG.shaftSpecs;
  const { kt, kf, q, sigmaMax, sigmaFatigue } = computeFatigueStress(filletMm);
  const isSafe = sigmaFatigue <= enduranceLimitMPa;
  const dangerPct = Math.min(100, Math.round((sigmaFatigue / 320) * 100));
  const lifeCycles = estimateFatigueLifeCycles(sigmaFatigue);

  let mood = 'SAFE FOR YEARS';
  let moodDesc = 'Force spreads smoothly around the curved edge. No crack starts.';
  if (sigmaFatigue > 250) {
    mood = 'SNAPS IN ~2 WEEKS';
    moodDesc = 'Like the little tear cut on a biscuit wrapper—all the force piles into one tiny sharp corner!';
  } else if (!isSafe) {
    mood = 'STILL RISKY';
    moodDesc = 'Getting better, but still too sharp for years of nonstop spinning.';
  }

  return `
  <div class="lab-interactive">
    <div class="stress-controls">
      <div class="slider-header">
        <strong>Try different corner shapes:</strong>
        <div class="preset-btns">
          <button type="button" class="btn-chip ${Math.abs(filletMm - 0.3) < 0.05 ? 'is-active' : ''}" data-set-radius="0.3">Sharp (workshop)</button>
          <button type="button" class="btn-chip ${Math.abs(filletMm - 1.5) < 0.05 ? 'is-active' : ''}" data-set-radius="1.5">Slightly rounded</button>
          <button type="button" class="btn-chip ${Math.abs(filletMm - 6.0) < 0.05 ? 'is-active' : ''}" data-set-radius="6.0">Smooth curve (blueprint)</button>
        </div>
      </div>
      <div class="slider-row">
        <span class="small-lbl">Sharp</span>
        <input id="fillet-radius-slider" type="range" min="0.3" max="6.5" step="0.1" value="${filletMm}" aria-label="Change corner roundness from sharp to smooth">
        <span class="small-lbl">Smooth</span>
      </div>
    </div>

    <div class="lab-split" style="align-items:center;">
      <div class="lab-pane">
        <div id="corner-visual-slot">${buildCornerForceSVG(filletMm, isSafe)}</div>
      </div>
      <div class="lab-pane">
        <span class="ink-stamp ${isSafe ? 'is-ok' : 'is-bad'}" id="stress-verdict-stamp">${mood}</span>
        <p class="stress-plain-big" id="stress-mult-line">Force packed into the corner: <strong>${kt.toFixed(1)}× stronger</strong></p>
        <p class="stress-plain-desc" id="stress-plain-desc">${moodDesc}</p>
        <div class="danger-bar-wrap">
          <div class="danger-bar-top"><span>Corner Push</span><span id="stress-bar-label">${isSafe ? 'Safe' : 'Too high!'}</span></div>
          <div class="danger-track">
            <div class="danger-safe-line" style="left:${Math.round((210 / 320) * 100)}%;"></div>
            <div class="danger-fill ${isSafe ? 'ok' : 'bad'}" id="stress-danger-fill" style="width:${dangerPct}%;"></div>
          </div>
          <div class="danger-bar-note">Past the black line, cracks slowly start growing.</div>
        </div>

        <button type="button" class="btn-link" id="toggle-tech-math" aria-expanded="${showTech}">
          ${showTech ? 'Hide exact engineering numbers' : 'Show exact engineering numbers (for students/teachers)'}
        </button>
        <div id="tech-math-box" class="tech-drawer" ${showTech ? '' : 'hidden'}>
          <p class="mono" style="margin:0 0 0.25rem;">σ<sub>nom</sub> = ${nominalStressMPa} MPa · r = ${filletMm.toFixed(1)} mm · K<sub>t</sub> = ${kt.toFixed(2)} (peak ${sigmaMax} MPa)</p>
          <p class="mono" style="margin:0 0 0.25rem;">Neuber q = ${q.toFixed(2)} · K<sub>f</sub> = ${kf.toFixed(2)} → σ<sub>f</sub> = ${sigmaFatigue} MPa vs S<sub>e</sub> = ${enduranceLimitMPa} MPa</p>
          <p class="mono" style="margin:0;">Predicted life: ${isSafe ? 'Infinite (>10⁷ cycles)' : `~${(lifeCycles / 1e6).toFixed(2)} × 10⁶ cycles (actual: 1.21 × 10⁶)`}</p>
        </div>
      </div>
    </div>
  </div>`;
}

export function buildCornerForceSVG(rMm, isSafe) {
  const rad = 2 + Math.min(1, (rMm - 0.3) / 5.7) * 48;
  const x0 = 60, y0 = 152;
  const pathD = `M ${x0} 26 L ${x0} ${y0 - rad} Q ${x0} ${y0} ${x0 + rad} ${y0} L 290 ${y0}`;
  const heatColor = isSafe ? '#357a4f' : rMm < 1.2 ? '#a62c22' : '#c07c1f';
  const heatSize = isSafe ? 12 : Math.round(28 - rMm * 3);

  return `
  <svg class="tech-svg" viewBox="0 0 320 190" role="img" aria-label="Diagram showing how spinning force flows smoothly around a rounded corner but piles up intensely at a sharp corner">
    <rect x="0" y="0" width="320" height="190" rx="3" fill="#fbf7ee" stroke="#c7bba2"/>
    <path d="${pathD} L 290 184 L 22 184 L 22 26 Z" fill="#9ea6ad"/>
    <path d="${pathD}" fill="none" stroke="#2b2d2f" stroke-width="3.5"/>
    <path d="M 38 26 L 38 ${y0 + 18 - rad * 0.4} Q 38 ${y0 + 18} ${38 + rad * 0.4 + 26} ${y0 + 18} L 290 ${y0 + 18}" fill="none" stroke="${heatColor}" stroke-width="2" opacity="0.8"/>
    <path d="M 49 26 L 49 ${y0 + 9 - rad * 0.65} Q 49 ${y0 + 9} ${49 + rad * 0.65 + 16} ${y0 + 9} L 290 ${y0 + 9}" fill="none" stroke="${heatColor}" stroke-width="2.2" opacity="0.95"/>
    <circle cx="${x0 + rad * 0.3}" cy="${y0 - rad * 0.3}" r="${Math.max(8, heatSize)}" fill="${heatColor}" opacity="0.28"/>
    <circle cx="${x0 + rad * 0.3}" cy="${y0 - rad * 0.3}" r="5" fill="${heatColor}"/>
    <text x="160" y="176" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#f7f3e8" font-weight="600">${isSafe ? 'Force flows smoothly' : 'Force jams into this dot!'}</text>
    <text x="180" y="40" font-family="Courier Prime, monospace" font-size="11" fill="#3a362e" font-weight="700">Curve: ${rMm.toFixed(1)} mm</text>
  </svg>`;
}

export function buildHardnessLabHTML(testedPoints = {}) {
  const pts = [
    { key: 'rim', label: 'Near slot', value: 30.5, x: 50, y: 27 },
    { key: 'mid', label: 'Middle', value: 29.5, x: 50, y: 47 },
    { key: 'core', label: 'Center', value: 28.8, x: 50, y: 67 },
  ];
  const allDone = pts.every(p => testedPoints[p.key]);
  return `
  <div class="lab-interactive">
    <div class="lab-split">
      <div class="lab-pane">
        <div class="pane-header">
          <h4>Tap 3 Spots to Check the Steel</h4>
          <span class="mini-count ${allDone ? 'is-done' : ''}">${Object.keys(testedPoints).length} / 3 poked</span>
        </div>
        <div class="hardness-wrap">
          <svg class="tech-svg" viewBox="0 0 320 220" role="img" aria-label="Steel slice with three clickable test spots from slot edge to center">
            <rect x="0" y="0" width="320" height="220" rx="3" fill="#fbf7ee" stroke="#c7bba2"/>
            <circle cx="160" cy="145" r="105" fill="#9ea6ad" stroke="#2b2d2f" stroke-width="2.5"/>
            <rect x="132" y="34" width="56" height="26" fill="#fbf7ee" stroke="#2b2d2f" stroke-width="2.5"/>
            <text x="160" y="25" text-anchor="middle" font-family="Courier Prime, monospace" font-size="10" fill="#4d473d" font-weight="700">SLOT</text>
          </svg>
          ${pts.map(p => `<button type="button" class="svg-pin pin-hrc ${testedPoints[p.key] ? 'is-found' : ''}" style="left:${p.x}%; top:${p.y}%;" data-hrc-point="${p.key}">${testedPoints[p.key] ? 'OK' : '+'}</button>`).join('')}
        </div>
      </div>
      <div class="lab-pane">
        <div class="pane-header"><h4>Steel Strength Result</h4></div>
        <div class="hrc-bars">
          ${pts.map(p => {
            const done = !!testedPoints[p.key];
            const pct = ((p.value - 20) / 20) * 100;
            return `<div class="hrc-row">
              <span>${p.label}</span>
              <div class="hrc-track">
                <div class="hrc-spec-band" style="left:40%; width:20%;"></div>
                ${done ? `<div class="hrc-marker" style="left:${pct}%;"></div>` : ''}
              </div>
              <span class="mono" style="font-size:0.82rem;">${done ? 'Good ✓' : '—'}</span>
            </div>`;
          }).join('')}
          <div class="hrc-scale"><span>Too soft</span><span style="color:#2d6e44; font-weight:700;">Good zone</span><span>Too brittle</span></div>
        </div>
        <div class="note-strip ${allDone ? 'is-ok' : ''}">
          ${allDone
            ? '<strong>The steel itself is totally fine!</strong> Every spot landed in the green zone (28.8–30.5 HRC). Cheap or weak steel did <strong>not</strong> cause this break. <em>(Desk note: tiny impurities from Bharat Alloy Traders—fine here, worth keeping an eye on later.)</em>'
            : 'Poke all 3 spots on the steel slice to rule out weak or badly treated metal.'}
        </div>
      </div>
    </div>
  </div>`;
}

export function buildSEMLabHTML(zone = 'A') {
  const isA = zone === 'A';
  return `
  <div class="lab-interactive">
    <div class="zone-toggle" role="group" aria-label="Choose area to zoom into">
      <button type="button" class="btn-chip ${isA ? 'is-active' : ''}" data-sem-zone="A" aria-pressed="${isA}">Smooth area (crack growth)</button>
      <button type="button" class="btn-chip ${!isA ? 'is-active' : ''}" data-sem-zone="B" aria-pressed="${!isA}">Rough bottom strip (final snap)</button>
    </div>
    <div class="lab-split sem-split">
      <div>${isA ? buildSEMStriationsSVG() : buildSEMDimplesSVG()}</div>
      <div class="sem-readout">
        <span class="ink-stamp ${isA ? 'is-bad' : 'is-ok'}">${isA ? 'STEP-BY-STEP LINES' : 'NORMAL TEAR'}</span>
        <h4>${isA ? 'Proof of a slowly growing crack' : 'Proof the steel wasn’t brittle'}</h4>
        <p>${isA
          ? 'Those neat little ridges look like footprints in sand. Each line marks the crack creeping a tiny hair further forward—turn by turn—over two whole weeks.'
          : 'These soft little pockets show healthy metal tearing at the very end when there wasn’t enough solid rod left to hold.'
        }</p>
      </div>
    </div>
  </div>`;
}

function buildSEMStriationsSVG() {
  let paths = '';
  [18, 29, 41, 54, 68, 84, 102, 121, 142, 165, 190, 218].forEach((y, i) => {
    const shade = i % 2 === 0 ? '#e3eaef' : '#96a2ad';
    const wave = 7 + (i % 3) * 3;
    paths += `<path d="M -10 ${y + 6} Q 95 ${y - wave} 185 ${y + 4} T 380 ${y - 2}" fill="none" stroke="${shade}" stroke-width="${(1.4 + i * 0.14).toFixed(2)}" opacity="0.8"/>`;
  });
  return `
  <svg class="tech-svg" viewBox="0 0 360 236" role="img" aria-label="Super zoomed view showing parallel lines where the crack crept forward step by step">
    <rect x="0" y="0" width="360" height="236" rx="3" fill="#2c333b"/>
    ${paths}
    <rect x="14" y="202" width="142" height="22" rx="3" fill="#111" opacity="0.8"/>
    <text x="24" y="217" font-family="Courier Prime, monospace" font-size="10" fill="#fff">Zoomed 2,500× (10 µm)</text>
  </svg>`;
}

function buildSEMDimplesSVG() {
  const dimples = [
    [40, 34, 18], [86, 28, 22], [138, 38, 17], [190, 26, 24], [248, 35, 20], [304, 30, 22],
    [28, 76, 21], [76, 72, 26], [132, 82, 22], [186, 74, 24], [242, 80, 25], [298, 76, 20],
    [50, 122, 24], [108, 126, 20], [160, 120, 26], [218, 124, 22], [274, 126, 24], [322, 134, 19],
    [32, 168, 20], [88, 166, 25], [144, 170, 21], [202, 168, 27], [260, 170, 22], [312, 176, 20],
    [60, 210, 22], [120, 208, 24], [180, 212, 20], [238, 208, 23], [296, 212, 19],
  ];
  return `
  <svg class="tech-svg" viewBox="0 0 360 236" role="img" aria-label="Super zoomed view showing soft rounded pockets from normal tearing">
    <rect x="0" y="0" width="360" height="236" rx="3" fill="#3a424b"/>
    ${dimples.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${Math.round(r * 0.85)}" fill="#262c33" stroke="#cfd7de" stroke-width="1.5"/>`).join('')}
    <rect x="14" y="202" width="142" height="22" rx="3" fill="#111" opacity="0.8"/>
    <text x="24" y="217" font-family="Courier Prime, monospace" font-size="10" fill="#fff">Zoomed 2,500× (20 µm)</text>
  </svg>`;
}

/* ============ FEATURE 4: CASE RECAP (STEP-BY-STEP SVG ANIMATION) ============ */
export const CASE_RECAPS = {
  1: {
    steps: [
      { label: 'Old Bolt', caption: 'A rusted, already-used bolt was picked from the scrap tin instead of a new sealed bolt.' },
      { label: '3-ft Pipe', caption: 'Slipping a 3-foot pipe over the wrench gave 3× force and stretched the bolt threads.' },
      { label: 'Crack Grew', caption: 'Normal highway bumps opened the rusted thread crack a little more on every trip.' },
      { label: 'Sudden Snap', caption: 'The last thin bit tore off — not because Raju left the bolt loose!' },
    ],
    lesson: 'Never reuse rusty critical bolts, and never force a wrench with a long iron pipe — tighter isn’t always safer.',
  },
  2: {
    steps: [
      { label: 'Sharp Cut', caption: 'At 11 PM the workshop broke its round bit and cut a sharp 0.3 mm corner instead of 6 mm.' },
      { label: 'Force Piles Up', caption: 'Like the tear notch on a biscuit packet, spinning force packed nearly 4× stronger in that corner.' },
      { label: '12 Lakh Turns', caption: 'Spinning nonstop for 14 days grew a smooth crack with wavy rings across 80% of the rod.' },
      { label: 'Final Snap', caption: 'Under normal 144 A load, the last 20% snapped at 2:47 AM. Suresh was innocent.' },
    ],
    lesson: 'One tiny skipped check and one sharp corner can break strong steel — always check replacement parts against the plan.',
  },
  3: {
    steps: [
      { label: 'Wrong Steel', caption: 'Bharat Alloy Traders delivered cheap mild steel painted silver instead of stainless 316.' },
      { label: 'Salty Water', caption: 'Warm salty dye water flowed through the pipe day and night at safe 4 bar pressure.' },
      { label: 'Rust Pits', caption: 'With no stainless shield, rust ate deep orange-green pits beside the weld in 3 weeks.' },
      { label: 'Pipe Leak', caption: 'A hole broke straight through the wall — Imran never over-pressurized the pump.' },
    ],
    lesson: 'Never judge metal by shiny paint. Always verify the steel grade (even a quick magnet check helps!).',
  },
  4: {
    steps: [
      { label: 'Stuck Valve', caption: 'The red cooling valve jammed halfway shut, starving the turbine of cooling water.' },
      { label: '+70°C Steam', caption: 'For 4 straight months, steam ran way too hot while the blade spun nonstop.' },
      { label: 'Slow Stretch', caption: 'Hot metal slowly stretched +4 mm longer under spinning pull (called “creep”).' },
      { label: 'Tip Scrape', caption: 'The lengthened blade rubbed the outer steel wall — zero bird or rock involved.' },
    ],
    lesson: 'Ignore small warning signs like a stiff valve or high temperature, and metal will slowly change shape until it fails.',
  },
  5: {
    steps: [
      { label: 'Dirty Steel', caption: 'Lot #BAT-991 from Bharat Alloy Traders hid trapped dirt bubbles inside the girder.' },
      { label: 'Notch + Rust', caption: 'A sharp weld notch trapped rainwater rust, teaming up to weaken the steel.' },
      { label: 'Daily Buses', caption: 'Years of normal city buses bent the weakened beam over and over again.' },
      { label: 'Big Crack', caption: 'All 4 shortcuts stacked together and cracked the bridge girder right open.' },
    ],
    lesson: 'Major disasters rarely have just one cause — bad material, poor shape, rust, and ignored warnings combine into failure.',
  },
  6: {
    steps: [
      { label: 'Quenched Hard', caption: 'The replacement crane hook was heated and dunked in cold water to make it very hard.' },
      { label: 'Skipped Temper', caption: 'The maker skipped the gentle re-heating step (“tempering”), leaving the hook glass-brittle.' },
      { label: 'Normal Lift', caption: 'The operator lifted a normal safe steel load — far below the rated capacity.' },
      { label: 'Brittle Snap', caption: 'With zero bending warning, the shiny flat grain snapped in half instantly!' },
    ],
    lesson: 'Harder isn’t always tougher! Steel quenched without tempering becomes brittle like glass and breaks suddenly with zero warning.',
  },
};

function buildRecapStepSVG(stepIdx, steps) {
  const pct = Math.round(((stepIdx + 1) / steps.length) * 100);
  const colors = ['#1d5d8c', '#c07c1f', '#b54a28', '#a62c22'];
  const barColor = colors[stepIdx] || '#a62c22';
  const nodes = steps.map((s, i) => {
    const x = 68 + i * 140;
    const active = i === stepIdx;
    const done = i < stepIdx;
    const fill = active ? '#a62c22' : done ? '#2c6e44' : '#e6dfd0';
    const stroke = active ? '#22201d' : done ? '#2c6e44' : '#9e947f';
    const txtFill = active || done ? '#fff' : '#4a4439';
    return `
      ${i < steps.length - 1 ? `<line x1="${x + 22}" y1="54" x2="${x + 118}" y2="54" stroke="${i < stepIdx ? '#2c6e44' : '#b9ad95'}" stroke-width="5" stroke-dasharray="${i < stepIdx ? 'none' : '6 5'}"/>` : ''}
      <g class="recap-node" style="cursor:pointer;" data-recap-jump="${i}">
        <circle cx="${x}" cy="54" r="${active ? 23 : 19}" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 3.5 : 2}"/>
        <text x="${x}" y="59" text-anchor="middle" font-family="Courier Prime, monospace" font-size="14" font-weight="700" fill="${txtFill}">${done ? '✓' : i + 1}</text>
        <text x="${x}" y="92" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="11.5" font-weight="${active ? 700 : 500}" fill="#22201d">${s.label}</text>
      </g>`;
  }).join('');

  return `
  <svg class="tech-svg" viewBox="0 0 560 128" role="img" aria-label="Failure timeline step ${stepIdx + 1} of ${steps.length}: ${steps[stepIdx].label}">
    <rect x="0" y="0" width="560" height="128" rx="3" fill="#fbf7ee" stroke="#c7bba2"/>
    ${nodes}
    <rect x="44" y="106" width="472" height="10" rx="5" fill="#e0d7c3" stroke="#9e947f"/>
    <rect x="44" y="106" width="${Math.round(4.72 * pct)}" height="10" rx="5" fill="${barColor}"/>
  </svg>`;
}

function localizedRecapSteps(levelId, recap) {
  return recap.steps.map((s, i) => ({
    label: t(`l${levelId}.recap.s${i + 1}`, null, s.label),
    caption: t(`l${levelId}.recap.s${i + 1}c`, null, s.caption),
  }));
}

export function buildCaseRecapHTML(levelId, missedClues = []) {
  const recap = CASE_RECAPS[levelId];
  if (!recap) return '';
  const steps = localizedRecapSteps(levelId, recap);
  const lesson = t(`l${levelId}.recap.lesson`, null, recap.lesson);
  const missedHTML = missedClues.length
    ? `<strong>${t('ec.recapMissed', { n: missedClues.length })}</strong><ul>${missedClues.map(m => `<li><strong>${m.title}</strong> — ${m.source}</li>`).join('')}</ul>`
    : `<strong>${t('ec.recapAllFound')}</strong>`;

  return `
    <div class="recap-box" data-recap-level="${levelId}">
      <div class="recap-head">
        <h3>${t('ec.recapTitle')}</h3>
        <div class="recap-controls">
          <button type="button" class="btn-tiny" data-recap-play>${t('btn.play')}</button>
          <button type="button" class="btn-tiny" data-recap-next>${t('btn.nextStep')}</button>
        </div>
      </div>
      <div class="recap-svg-wrap" data-recap-svg>${buildRecapStepSVG(0, steps)}</div>
      <div class="recap-steps-row">
        ${steps.map((s, i) => `<button type="button" class="recap-step-pill ${i === 0 ? 'is-active' : ''}" data-recap-btn="${i}">${i + 1}. ${s.label}</button>`).join('')}
      </div>
      <div class="recap-caption" data-recap-cap><strong>1. ${steps[0].label}</strong> — ${steps[0].caption}</div>
      <div class="recap-missed">${missedHTML}</div>
      <div class="recap-lesson"><strong>${t('ec.recapLesson')}</strong> ${lesson}</div>
    </div>
  `;
}

export function wireCaseRecap(container, levelId) {
  const box = container.querySelector(`[data-recap-level="${levelId}"]`);
  const recap = CASE_RECAPS[levelId];
  if (!box || !recap) return;
  const steps = localizedRecapSteps(levelId, recap);

  let idx = 0;
  let timer = null;
  const playBtn = box.querySelector('[data-recap-play]');
  const nextBtn = box.querySelector('[data-recap-next]');
  const svgWrap = box.querySelector('[data-recap-svg]');
  const cap = box.querySelector('[data-recap-cap]');

  const stop = () => {
    if (timer) { clearInterval(timer); timer = null; }
    if (playBtn) playBtn.textContent = t('btn.play');
  };

  const showStep = (i) => {
    idx = (i + steps.length) % steps.length;
    svgWrap.innerHTML = buildRecapStepSVG(idx, steps);
    cap.innerHTML = `<strong>${idx + 1}. ${steps[idx].label}</strong> — ${steps[idx].caption}`;
    box.querySelectorAll('[data-recap-btn]').forEach((b, bi) => {
      b.classList.toggle('is-active', bi === idx);
      b.classList.toggle('is-done', bi < idx);
    });
    svgWrap.querySelectorAll('[data-recap-jump]').forEach(n => {
      n.addEventListener('click', () => { stop(); showStep(Number(n.dataset.recapJump)); });
    });
  };

  box.querySelectorAll('[data-recap-btn]').forEach(b => {
    b.addEventListener('click', () => { stop(); showStep(Number(b.dataset.recapBtn)); });
  });
  nextBtn?.addEventListener('click', () => { stop(); showStep(idx + 1); });
  playBtn?.addEventListener('click', () => {
    if (timer) { stop(); return; }
    playBtn.textContent = t('btn.pause');
    timer = setInterval(() => {
      if (idx >= steps.length - 1) { stop(); return; }
      showStep(idx + 1);
    }, 1700);
  });
  svgWrap.querySelectorAll('[data-recap-jump]').forEach(n => {
    n.addEventListener('click', () => { stop(); showStep(Number(n.dataset.recapJump)); });
  });

  // Gentle auto-play only if user does not prefer reduced motion
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && playBtn) {
    playBtn.textContent = t('btn.pause');
    timer = setInterval(() => {
      if (!document.body.contains(box) || idx >= steps.length - 1) { stop(); return; }
      showStep(idx + 1);
    }, 1800);
  }
}

/**
 * Unified Full-Case Interactive Engine for Levels 1, 3, 4, and 5.
 * Gives every level the exact same rich story-driven detective loop as Level 2 (Sugar Mill):
 *   1. Talk (Client Briefing + Q&A + Witness + Hint notes)
 *   2. Scene Visit (Illustrated 2D bay with clickable glowing hotspots)
 *   3. Checks / Lab (Budgeted checks with interactive Choice & Slider puzzles + Hints)
 *   4. Story Board (Pin clues into Why -> How -> Result with instant feedback)
 *   5. Final Report & Weeks Later Consequence + Rewards
 */
import { FULL_EXTRA_CASES } from './cases.js';

export function createExtraCaseState(levelId, labDiscount = false) {
  const c = FULL_EXTRA_CASES[levelId];
  return {
    levelId,
    step: 'talk', // 'talk' | 'scene' | 'lab' | 'board' | 'report' | 'done'
    budgetLeft: c.budgetTotal,
    timeLeft: c.timeTotal,
    discountFactor: labDiscount ? 0.8 : 1,
    askedQ: [],
    heardWitness: false,
    collected: [],
    doneTests: [],
    activeTestId: null,
    testAnswers: {},   // { testId: optionId }
    testSliders: {},   // { testId: number }
    testHints: {},     // { testId: boolean }
    board: { root: [], mechanism: [], failure: [] },
    selectedCard: null,
    boardHintIdx: 0,
    cause: '',
    fix: '',
    citations: [],
    outcome: null,
  };
}

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export function renderExtraCase(container, st, helpers) {
  const c = FULL_EXTRA_CASES[st.levelId];
  const steps = [
    { id: 'talk', label: '1. Talk' },
    { id: 'scene', label: '2. Scene' },
    { id: 'lab', label: '3. Lab Checks' },
    { id: 'board', label: '4. Board' },
    { id: 'report', label: '5. Report' },
  ];

  const wallet = helpers.getWalletMoney ? helpers.getWalletMoney() : 0;
  const stepBar = st.step === 'done' ? '' : `
    <div class="ec-steps" role="tablist" aria-label="Case steps">
      ${steps.map(s => `<button type="button" class="btn-chip ${st.step === s.id ? 'is-active' : ''}" data-ec-step="${s.id}">${s.label}</button>`).join('')}
      <span class="ec-budget mono">💰 Wallet: ${formatINR(wallet)} · Lab: ${formatINR(st.budgetLeft)} · ⏱ ${st.timeLeft}h</span>
    </div>
  `;

  let inner = '';
  if (st.step === 'talk') inner = buildTalkHTML(c, st);
  if (st.step === 'scene') inner = buildSceneHTML(c, st);
  if (st.step === 'lab') inner = buildLabHTML(c, st);
  if (st.step === 'board') inner = buildBoardHTML(c, st);
  if (st.step === 'report') inner = buildReportHTML(c, st);
  if (st.step === 'done') inner = buildDoneHTML(c, st);

  container.innerHTML = `${stepBar}${inner}`;
  wireEvents(container, c, st, helpers);
}

function buildTalkHTML(c, st) {
  const askedHTML = st.askedQ.map(id => {
    const q = c.client.questions.find(x => x.id === id);
    return `<div class="speech-bubble is-q">${q.prompt}</div><div class="speech-bubble is-a">${q.answer}</div>`;
  }).join('');

  return `
    <div class="briefing-grid">
      <figure class="photo-card">
        <img src="${c.client.portrait}" alt="${c.client.name}, ${c.client.role}">
        <figcaption>
          <strong>${c.client.name}</strong>
          <span>${c.client.role}</span>
        </figcaption>
      </figure>

      <div class="dialogue-col">
        <div class="dialogue-log">
          ${c.client.intro.map(p => `<div class="speech-bubble">${p}</div>`).join('')}
          ${askedHTML}
        </div>
        <div class="question-block">
          <p class="small-heading">Ask a quick question:</p>
          <div class="question-list">
            ${c.client.questions.map(q => {
              const done = st.askedQ.includes(q.id);
              return `<button type="button" class="q-btn" data-ec-ask="${q.id}" ${done ? 'disabled' : ''}>
                <span>${q.prompt}</span><span class="q-mark">${done ? 'Noted' : 'Ask'}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
        ${st.askedQ.length > 0 ? `
          <div class="sticky-note">
            <strong>Scribbled notes:</strong>
            <ul style="margin:0.3rem 0 0; padding-left:1.2rem;">
              ${st.askedQ.map(id => `<li>${c.client.questions.find(x => x.id === id).hint}</li>`).join('')}
            </ul>
          </div>` : ''}

        <div class="ec-witness-box" style="margin-top:0.2rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>🗣️ Witness: ${c.witness.name}</strong>
              <span style="font-size:0.82rem; color:var(--ink-soft);"> (${c.witness.role})</span>
            </div>
            ${!st.heardWitness ? `<button type="button" class="btn-secondary" id="ec-hear-witness">Listen to ${c.witness.name.split(' ')[0]}</button>` : `<span class="ink-stamp is-ok">Heard ✓</span>`}
          </div>
          ${st.heardWitness ? c.witness.opening.map(l => `<p style="margin:0.45rem 0 0; font-size:0.92rem;">${l}</p>`).join('') : ''}
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn-primary btn-lg" data-ec-step="scene">${c.sceneBtnLabel || 'Walk to the scene →'}</button>
        </div>
      </div>
    </div>
  `;
}

function buildSceneHTML(c, st) {
  const foundCount = c.hotspots.filter(h => st.collected.includes(h.evId)).length;
  return `
    <div class="ec-panel">
      <div class="ec-talk-head">
        <span><strong>${foundCount} / ${c.hotspots.length}</strong> scene clues collected — click every glowing dot!</span>
        <button type="button" class="btn-primary" data-ec-step="lab">Go to Lab Checks →</button>
      </div>
      <div class="scene-frame" role="group" aria-label="${c.title} interactive scene">
        <img src="${c.sceneImg}" alt="${c.title} scene" class="scene-img">
        <div class="hotspot-layer">
          ${c.hotspots.map((hs, i) => {
            const done = st.collected.includes(hs.evId);
            return `<button type="button" class="hotspot-btn ${done ? 'is-collected' : ''}" style="left:${hs.x}%; top:${hs.y}%;" data-ec-hs="${hs.evId}" aria-label="${hs.label}">
              <span class="hs-dot">${done ? '✓' : i + 1}</span>
              <span class="hotspot-label">${hs.label}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
      <div class="desk-strip">
        <div class="tray-grid">
          ${c.hotspots.map(hs => {
            const ev = c.evidence[hs.evId];
            const ok = st.collected.includes(hs.evId);
            return ok
              ? `<button type="button" class="tray-card" data-ec-open="${ev.id}"><span><span class="tray-title">✓ ${ev.title}</span><span class="tray-sub">${ev.summary}</span></span></button>`
              : `<div class="tray-card is-empty"><span><span class="tray-title">Not checked</span><span class="tray-sub">${hs.label}</span></span></div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function buildLabHTML(c, st) {
  const disc = st.discountFactor;
  const active = c.tests.find(t => t.id === st.activeTestId);
  return `
    <div class="ec-panel">
      <div class="ec-talk-head">
        <span>${disc < 1 ? '🧪 <strong>Team Lab Saver:</strong> 20% discount active!' : 'Run the checks you need to prove your case.'}</span>
        <button type="button" class="btn-primary" data-ec-step="board">Go to Story Board →</button>
      </div>
      <div class="ec-lab-grid">
        ${c.tests.map(t => {
          const price = Math.round(t.cost * disc);
          const done = st.doneTests.includes(t.id);
          const can = st.budgetLeft >= price && st.timeLeft >= t.hours;
          return `<article class="lab-card ${done ? 'is-done' : ''} ${st.activeTestId === t.id ? 'is-selected' : ''}">
            <span class="lab-tip">${done ? 'Done ✓' : 'Interactive Check'}</span>
            <h3>${t.name}</h3>
            <p class="lab-sub">${t.subtitle}</p>
            <p class="lab-blurb">${t.blurb}</p>
            <div class="lab-price">${done ? 'Paid' : `${formatINR(price)} · ${t.hours}h`}</div>
            <button type="button" class="${done ? 'btn-secondary' : 'btn-primary'}" data-ec-run="${t.id}" ${!done && !can ? 'disabled' : ''}>
              ${done ? 'Open Puzzle' : can ? 'Run Check' : 'Over Budget'}
            </button>
          </article>`;
        }).join('')}
      </div>
      ${active ? buildActiveTestHTML(active, st) : ''}
    </div>
  `;
}

function buildActiveTestHTML(t, st) {
  const hintOn = !!st.testHints[t.id];
  if (t.puzzleType === 'choice') {
    const picked = t.options.find(o => o.id === st.testAnswers[t.id]);
    return `
      <div class="qc-puzzle-box" style="margin-top:1rem;">
        <div class="qc-puzzle-head">
          <strong>🧩 ${t.puzzleTitle}</strong>
          <button type="button" class="btn-tiny" data-ec-test-hint="${t.id}">💡 Need a hint?</button>
        </div>
        <div class="puzzle-btns">
          ${t.options.map(o => {
            let cls = 'btn-chip';
            if (st.testAnswers[t.id] === o.id) cls += o.ok ? ' is-correct' : ' is-wrong';
            return `<button type="button" class="${cls}" data-ec-topt="${t.id}:${o.id}">${o.label}</button>`;
          }).join('')}
        </div>
        ${picked ? `<p class="puzzle-msg ${picked.ok ? 'ok' : 'bad'}"><strong>${picked.ok ? 'Nice!' : 'Try again:'}</strong> ${picked.feedback}</p>` : ''}
        ${hintOn ? `<p class="puzzle-msg" style="color:#4f4318;"><strong>Hint:</strong> ${t.puzzleHint}</p>` : ''}
      </div>
    `;
  }

  // Slider puzzle
  const val = st.testSliders[t.id] ?? 15;
  const bad = val >= t.dangerThreshold;
  return `
    <div class="lab-bench" style="margin-top:1rem;">
      <div class="bench-head">
        <h3>${t.puzzleTitle}</h3>
        <button type="button" class="btn-tiny" data-ec-test-hint="${t.id}">💡 Need a hint?</button>
      </div>
      <div class="slider-row">
        <span class="small-lbl">${t.minLabel}</span>
        <input id="ec-test-slider" type="range" min="0" max="100" value="${val}" data-ec-sl="${t.id}">
        <span class="small-lbl">${t.maxLabel}</span>
      </div>
      <div class="danger-track" style="margin:0.75rem 0 0.45rem;">
        <div class="danger-safe-line" style="left:${t.dangerThreshold}%;"></div>
        <div class="danger-fill ${bad ? 'bad' : 'ok'}" id="ec-sl-fill" style="width:${val}%;"></div>
      </div>
      <p id="ec-sl-msg" class="note-strip ${bad ? 'is-bad' : 'is-ok'}">${bad ? t.dangerText : t.safeText}</p>
      ${hintOn ? `<div class="hint-note"><strong>Hint:</strong> ${t.puzzleHint}</div>` : ''}
    </div>
  `;
}

function buildBoardHTML(c, st) {
  const placed = new Set([...st.board.root, ...st.board.mechanism, ...st.board.failure]);
  const pool = st.collected.filter(id => !placed.has(id));
  const hint = st.boardHintIdx > 0 ? c.boardHints[(st.boardHintIdx - 1) % c.boardHints.length] : '';

  return `
    <div class="ec-panel">
      <div class="ec-talk-head">
        <span>Pin clues to build the real story: <strong>Why → How → Truth</strong></span>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" class="btn-secondary" id="ec-board-hint">💡 Hint</button>
          <button type="button" class="btn-primary" data-ec-step="report">Write Report →</button>
        </div>
      </div>
      ${hint ? `<div class="hint-note">${hint}</div>` : ''}
      <div class="board-layout">
        <aside class="board-pool">
          <div class="pool-head"><strong>Your Clues</strong><span>${pool.length}</span></div>
          <div class="pool-list">
            ${pool.length === 0 ? `<div class="slot-empty">${st.collected.length === 0 ? 'Visit the Scene & Lab first!' : 'All clues pinned!'}</div>` : pool.map(id => {
              const ev = c.evidence[id];
              return `<button type="button" class="ev-pin-card ${st.selectedCard === id ? 'is-selected' : ''}" data-ec-card="${id}">
                <span class="ev-pin-cat">${ev.category}</span>
                <span class="ev-pin-title">${ev.title}</span>
                <span class="ev-pin-sum">${ev.summary}</span>
              </button>`;
            }).join('')}
          </div>
        </aside>
        <div class="chain-board">
          ${[['root','1','Why it started'],['mechanism','2','How it broke'],['failure','3','What was innocent/normal']].map(([slot, num, title], idx) => `
            ${idx > 0 ? `<div class="chain-arrow" aria-hidden="true">→</div>` : ''}
            <div class="chain-slot" data-ec-slot="${slot}">
              <div class="slot-head"><span class="slot-num">${num}</span><div><h3>${title}</h3></div></div>
              <div class="slot-drop">
                ${st.board[slot].length === 0 ? `<div class="slot-empty">Tap clue → Pin here</div>` : st.board[slot].map(id => {
                  const ev = c.evidence[id];
                  const ok = ev.boardSlot === slot;
                  return `<div class="ev-pin-card ${ok ? 'fit-good' : 'fit-check'}">
                    <div class="ev-pin-card-head"><span class="ev-pin-cat">${ev.category}</span><button type="button" class="ev-remove-btn" data-ec-unpin="${id}">✕</button></div>
                    <span class="ev-pin-title">${ev.title}</span>
                    <span class="ev-fit-note">${ok ? '✓ Nice fit!' : 'Try another column?'}</span>
                  </div>`;
                }).join('')}
              </div>
              ${st.selectedCard ? `<button type="button" class="btn-pin-here" data-ec-pin="${slot}">Pin here</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function buildReportHTML(c, st) {
  return `
    <div class="ec-panel">
      <form id="ec-report-form" class="paper-form">
        <fieldset class="report-group">
          <legend>1. What really broke it?</legend>
          <div class="radio-stack">
            ${c.report.cause.map(o => `<label class="option-card"><input type="radio" name="ec-cause" value="${o.value}" ${st.cause === o.value ? 'checked' : ''} required><span><span class="option-title">${o.label}</span><span class="option-desc">${o.desc}</span></span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset class="report-group">
          <legend>2. What is the right fix?</legend>
          <div class="radio-stack">
            ${c.report.fix.map(o => `<label class="option-card"><input type="radio" name="ec-fix" value="${o.value}" ${st.fix === o.value ? 'checked' : ''} required><span><span class="option-title">${o.label}</span><span class="option-desc">${o.desc}</span></span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset class="report-group">
          <legend>3. Tick at least ${c.report.minCitations} clues you found to back up your report:</legend>
          <div class="check-grid">
            ${Object.values(c.evidence).map(ev => {
              const owned = st.collected.includes(ev.id);
              const chk = owned && st.citations.includes(ev.id);
              return `<label class="option-card ${owned ? '' : 'is-disabled'}"><input type="checkbox" name="ec-cite" value="${ev.id}" ${chk ? 'checked' : ''} ${owned ? '' : 'disabled'}><span><span class="option-title">${ev.title}</span><span class="option-desc">${owned ? ev.source : 'Not found yet'}</span></span></label>`;
            }).join('')}
          </div>
        </fieldset>
        <div class="form-submit-row">
          <span class="submit-note">Ready to see what happens next?</span>
          <button type="submit" class="btn-primary btn-lg">Sign &amp; Send Report</button>
        </div>
      </form>
    </div>
  `;
}

function buildDoneHTML(c, st) {
  const { win, stars, rewards } = st.outcome;
  return `
    <div class="outcome-head">
      <span class="ink-stamp ${win ? 'is-ok' : 'is-bad'}">${win ? 'CASE SOLVED' : 'TRY AGAIN'}</span>
      <h2>${win ? 'Well done, detective!' : 'That didn’t stop the problem'}</h2>
      <p>${win ? c.winStory : c.loseStory}</p>
    </div>
    ${win && rewards ? `
      <div class="reward-banner">
        <h3>🎉 Level ${c.id} Rewards (${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)})</h3>
        <div class="reward-pills">
          <span class="reward-pill">🪙 +${rewards.coinsEarned} Coins</span>
          <span class="reward-pill">⚡ +${rewards.xpEarned} XP</span>
          ${rewards.hintsEarned ? `<span class="reward-pill">💡 +${rewards.hintsEarned} Hint${rewards.hintsEarned > 1 ? 's' : ''}</span>` : ''}
        </div>
        ${rewards.newBadges.map(b => `<div class="reward-badge-pop">${b.icon} Badge Unlocked: ${b.title}!</div>`).join('')}
        ${rewards.unlockedNext ? `<p style="margin:0.65rem 0 0; font-weight:600;">🔓 Unlocked Level ${rewards.unlockedNext.id}: ${rewards.unlockedNext.title}!</p>` : ''}
      </div>
    ` : ''}
    <div class="sticky-note">${c.nextTeaser}</div>
    <div class="outcome-actions">
      ${win && c.id < 5 ? `<button type="button" class="btn-primary" id="ec-next-level">Play Level ${c.id + 1} →</button>` : ''}
      <button type="button" class="btn-secondary" id="ec-retry">Replay Level</button>
      <button type="button" class="btn-secondary" data-go="leaderboard">🏆 Leaderboard</button>
      <button type="button" class="btn-secondary" data-go="levels">All Levels</button>
    </div>
  `;
}

function wireEvents(container, c, st, h) {
  const rerender = () => renderExtraCase(container, st, h);

  container.querySelectorAll('[data-ec-step]').forEach(b => {
    b.addEventListener('click', () => { st.step = b.dataset.ecStep; h.sfx.click(); rerender(); });
  });
  container.querySelectorAll('[data-ec-ask]').forEach(b => {
    b.addEventListener('click', () => {
      if (!st.askedQ.includes(b.dataset.ecAsk)) { st.askedQ.push(b.dataset.ecAsk); h.sfx.clue(); rerender(); }
    });
  });
  const wit = container.querySelector('#ec-hear-witness');
  if (wit) wit.addEventListener('click', () => { st.heardWitness = true; h.sfx.clue(); rerender(); });

  container.querySelectorAll('[data-ec-hs]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.ecHs;
      const already = st.collected.includes(id);
      h.showClueWithPuzzle(c.evidence[id], already, () => {
        if (!st.collected.includes(id)) st.collected.push(id);
        rerender();
      });
    });
  });
  container.querySelectorAll('[data-ec-open]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.ecOpen;
      h.showClueWithPuzzle(c.evidence[id], true, null);
    });
  });

  container.querySelectorAll('[data-ec-run]').forEach(b => {
    b.addEventListener('click', () => {
      const t = c.tests.find(x => x.id === b.dataset.ecRun);
      const price = Math.round(t.cost * st.discountFactor);
      if (!st.doneTests.includes(t.id)) {
        if (st.budgetLeft < price || st.timeLeft < t.hours) { h.sfx.error(); h.toast('Not enough money/time left!'); return; }
        st.budgetLeft -= price;
        st.timeLeft -= t.hours;
        st.doneTests.push(t.id);
        if (!st.collected.includes(t.evId)) st.collected.push(t.evId);
        h.sfx.clue(); h.toast(`${t.name} ready!`);
      }
      st.activeTestId = t.id;
      rerender();
    });
  });

  container.querySelectorAll('[data-ec-test-hint]').forEach(b => {
    b.addEventListener('click', () => {
      const tid = b.dataset.ecTestHint;
      if (!st.testHints[tid]) {
        st.testHints[tid] = true;
        h.spendHint();
        h.sfx.click();
        rerender();
      }
    });
  });

  container.querySelectorAll('[data-ec-topt]').forEach(b => {
    b.addEventListener('click', () => {
      const [tid, oid] = b.dataset.ecTopt.split(':');
      st.testAnswers[tid] = oid;
      const t = c.tests.find(x => x.id === tid);
      const opt = t.options.find(o => o.id === oid);
      opt.ok ? h.sfx.clue() : h.sfx.error();
      rerender();
    });
  });

  const sl = container.querySelector('#ec-test-slider');
  if (sl) {
    sl.addEventListener('input', () => {
      const t = c.tests.find(x => x.id === sl.dataset.ecSl);
      const val = Number(sl.value);
      st.testSliders[t.id] = val;
      const bad = val >= t.dangerThreshold;
      const fill = container.querySelector('#ec-sl-fill');
      fill.style.width = `${val}%`;
      fill.className = `danger-fill ${bad ? 'bad' : 'ok'}`;
      const msg = container.querySelector('#ec-sl-msg');
      msg.className = `note-strip ${bad ? 'is-bad' : 'is-ok'}`;
      msg.textContent = bad ? t.dangerText : t.safeText;
    });
  }

  const bHint = container.querySelector('#ec-board-hint');
  if (bHint) bHint.addEventListener('click', () => { st.boardHintIdx += 1; h.sfx.click(); rerender(); });

  container.querySelectorAll('[data-ec-card]').forEach(b => {
    b.addEventListener('click', () => { st.selectedCard = st.selectedCard === b.dataset.ecCard ? null : b.dataset.ecCard; h.sfx.click(); rerender(); });
  });
  container.querySelectorAll('[data-ec-pin]').forEach(b => {
    b.addEventListener('click', () => {
      if (!st.selectedCard) return;
      const slot = b.dataset.ecPin;
      for (const k of ['root', 'mechanism', 'failure']) st.board[k] = st.board[k].filter(x => x !== st.selectedCard);
      st.board[slot].push(st.selectedCard);
      c.evidence[st.selectedCard].boardSlot === slot ? h.sfx.clue() : h.sfx.click();
      st.selectedCard = null;
      rerender();
    });
  });
  container.querySelectorAll('[data-ec-unpin]').forEach(b => {
    b.addEventListener('click', () => {
      for (const k of ['root', 'mechanism', 'failure']) st.board[k] = st.board[k].filter(x => x !== b.dataset.ecUnpin);
      h.sfx.click(); rerender();
    });
  });

  const form = container.querySelector('#ec-report-form');
  if (form) {
    form.querySelectorAll('input[name="ec-cause"]').forEach(r => r.addEventListener('change', () => { st.cause = r.value; }));
    form.querySelectorAll('input[name="ec-fix"]').forEach(r => r.addEventListener('change', () => { st.fix = r.value; }));
    form.querySelectorAll('input[name="ec-cite"]').forEach(cb => cb.addEventListener('change', () => {
      st.citations = [...form.querySelectorAll('input[name="ec-cite"]:checked')].map(el => el.value);
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!st.cause || !st.fix || st.citations.length < c.report.minCitations) {
        h.sfx.error();
        h.toast(`Pick an answer, a fix, and tick at least ${c.report.minCitations} clues!`);
        return;
      }
      const win = st.cause === 'ok' && st.fix === 'ok';
      if (win) {
        const boardGood = st.board.root.length > 0 && st.board.mechanism.length > 0;
        const stars = (boardGood ? 2 : 1) + (st.collected.length >= c.hotspots.length ? 1 : 0);
        const rewards = h.awardLevelRewards({ levelId: c.id, stars, score: stars * 100 });
        st.outcome = { win: true, stars, rewards };
        h.sfx.win();
      } else {
        st.outcome = { win: false, stars: 0, rewards: null };
        h.sfx.error();
      }
      st.step = 'done';
      rerender();
    });
  }

  const nextBtn = container.querySelector('#ec-next-level');
  if (nextBtn) nextBtn.addEventListener('click', () => h.launchLevel(c.id + 1));
  const retryBtn = container.querySelector('#ec-retry');
  if (retryBtn) retryBtn.addEventListener('click', () => h.launchLevel(c.id));
  container.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => h.goToScreen(b.dataset.go)));
}

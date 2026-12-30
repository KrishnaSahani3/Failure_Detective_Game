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
import { t } from './i18n.js';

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
    witnessTrust: 50,
    askedWitnessQ: [],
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
    confidence: 'medium',
    outcome: null,
  };
}

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export function renderExtraCase(container, st, helpers) {
  const c = FULL_EXTRA_CASES[st.levelId];
  const steps = [
    { id: 'talk', label: t('step.talk') },
    { id: 'scene', label: t('step.scene') },
    { id: 'lab', label: t('step.lab') },
    { id: 'board', label: t('step.board') },
    { id: 'report', label: t('step.report') },
  ];

  const wallet = helpers.getWalletMoney ? helpers.getWalletMoney() : 0;
  const stepBar = st.step === 'done' ? '' : `
    <div class="ec-steps" role="tablist" aria-label="Case steps">
      ${steps.map(s => `<button type="button" class="btn-chip ${st.step === s.id ? 'is-active' : ''}" data-ec-step="${s.id}">${s.label}</button>`).join('')}
      <span class="ec-budget mono">${t('ec.walletLab', { wallet: formatINR(wallet), lab: formatINR(st.budgetLeft), time: st.timeLeft })}</span>
    </div>
  `;

  let inner = '';
  if (st.step === 'talk') inner = buildTalkHTML(c, st);
  if (st.step === 'scene') inner = buildSceneHTML(c, st);
  if (st.step === 'lab') inner = buildLabHTML(c, st);
  if (st.step === 'board') inner = buildBoardHTML(c, st);
  if (st.step === 'report') inner = buildReportHTML(c, st);
  if (st.step === 'done') inner = buildDoneHTML(c, st, helpers);

  container.innerHTML = `${stepBar}${inner}`;
  wireEvents(container, c, st, helpers);
}

function buildTalkHTML(c, st) {
  const isL1 = c.id === 1;
  const intro = isL1 ? [t('l1.client.intro0'), t('l1.client.intro1')] : c.client.intro;
  const role = isL1 ? t('l1.client.role') : c.client.role;
  const sceneBtn = isL1 ? t('l1.sceneBtn') : (c.sceneBtnLabel || 'Walk to the scene →');
  const getQ = (q, i) => isL1 ? { ...q, prompt: t(`l1.q${i + 1}.prompt`), answer: t(`l1.q${i + 1}.answer`), hint: t(`l1.q${i + 1}.hint`) } : q;
  const qs = c.client.questions.map(getQ);

  const askedHTML = st.askedQ.map(id => {
    const q = qs.find(x => x.id === id);
    return `<div class="speech-bubble is-q">${q.prompt}</div><div class="speech-bubble is-a">${q.answer}</div>`;
  }).join('');

  return `
    <div class="briefing-grid">
      <figure class="photo-card">
        <img src="${c.client.portrait}" alt="${c.client.name}, ${role}">
        <figcaption>
          <strong>${c.client.name}</strong>
          <span>${role}</span>
        </figcaption>
      </figure>

      <div class="dialogue-col">
        <div class="dialogue-log">
          ${intro.map(p => `<div class="speech-bubble">${p}</div>`).join('')}
          ${askedHTML}
        </div>
        <div class="question-block">
          <p class="small-heading">${t('ec.askQuick')}</p>
          <div class="question-list">
            ${qs.map(q => {
              const done = st.askedQ.includes(q.id);
              return `<button type="button" class="q-btn" data-ec-ask="${q.id}" ${done ? 'disabled' : ''}>
                <span>${q.prompt}</span><span class="q-mark">${done ? t('ec.noted') : t('ec.ask')}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
        ${st.askedQ.length > 0 ? `
          <div class="sticky-note">
            <strong>${t('ec.scribbled')}</strong>
            <ul style="margin:0.3rem 0 0; padding-left:1.2rem;">
              ${st.askedQ.map(id => `<li>${qs.find(x => x.id === id).hint}</li>`).join('')}
            </ul>
          </div>` : ''}

        <div class="ec-witness-box" style="margin-top:0.2rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>${t('ec.witness', { name: c.witness.name })}</strong>
              <span style="font-size:0.82rem; color:var(--ink-soft);"> (${isL1 ? t('l1.w.role') : c.witness.role})</span>
            </div>
            ${!st.heardWitness ? `<button type="button" class="btn-secondary" id="ec-hear-witness">${t('ec.listen', { name: c.witness.name.split(' ')[0] })}</button>` : `<span class="ink-stamp is-ok">${t('ec.heard')}</span>`}
          </div>
          ${st.heardWitness ? buildWitnessTrustHTML(c, st) : ''}
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn-primary btn-lg" data-ec-step="scene">${sceneBtn}</button>
        </div>
      </div>
    </div>
  `;
}

function buildWitnessTrustHTML(c, st) {
  const isL1 = c.id === 1;
  const opening = isL1 ? [t('l1.w.open0'), t('l1.w.open1')] : c.witness.opening;
  const trust = st.witnessTrust ?? 50;
  const trustCls = trust >= 75 ? 'is-high' : trust <= 35 ? 'is-low' : '';
  const trustLabel = trust >= 75 ? t('ec.trustHigh') : trust <= 35 ? t('ec.trustLow') : t('ec.trustMid');
  const qs = c.witness.questions || [];
  const bonus = trust >= 75 && c.witness.bonusClue ? c.witness.bonusClue : null;
  return `
    ${opening.map(l => `<p style="margin:0.45rem 0 0; font-size:0.92rem;">${l}</p>`).join('')}
    <div class="trust-box">
      <div class="trust-head"><span>${t('ec.trustLabel', { label: trustLabel })}</span><span class="mono">${trust}/100</span></div>
      <div class="trust-track"><div class="trust-fill ${trustCls}" style="width:${trust}%;"></div></div>
    </div>
    ${qs.length ? `<div class="question-list" style="margin-top:0.45rem;">
      ${qs.map(q => {
        const done = st.askedWitnessQ.includes(q.id);
        const tag = q.tone === 'blame' ? `<span class="q-tone is-blame">${t('ec.blame')}</span>` : `<span class="q-tone is-kind">${t('ec.kind')}</span>`;
        return `<button type="button" class="q-btn" data-ec-wq="${q.id}" ${done ? 'disabled' : ''}><span>${q.prompt}</span><span style="display:flex; gap:0.4rem; align-items:center;">${tag}<span class="q-mark">${done ? t('ec.noted') : t('ec.ask')}</span></span></button>`;
      }).join('')}
    </div>` : ''}
    ${st.askedWitnessQ.map(id => {
      const q = qs.find(x => x.id === id);
      return q ? `<div class="speech-bubble is-a" style="margin-top:0.45rem;">${q.answer}</div>` : '';
    }).join('')}
    ${bonus ? `<div class="trust-bonus-card"><strong>${t('ec.bonusShared', { title: bonus.title })}</strong><p style="margin:0.25rem 0 0;">${bonus.detail}</p></div>` : ''}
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
        <fieldset class="report-group">
          <legend>${t('ec.reportQ4')}</legend>
          <div class="confidence-grid">
            <label class="option-card conf-card"><input type="radio" name="ec-conf" value="low" ${st.confidence === 'low' ? 'checked' : ''}><span><span class="option-title">${t('ec.confLow')}</span><span class="option-desc">${t('ec.confLowDesc')}</span></span></label>
            <label class="option-card conf-card"><input type="radio" name="ec-conf" value="medium" ${st.confidence === 'medium' ? 'checked' : ''}><span><span class="option-title">${t('ec.confMed')}</span><span class="option-desc">${t('ec.confMedDesc')}</span></span></label>
            <label class="option-card conf-card"><input type="radio" name="ec-conf" value="high" ${st.confidence === 'high' ? 'checked' : ''}><span><span class="option-title">${t('ec.confHigh')}</span><span class="option-desc">${t('ec.confHighDesc')}</span></span></label>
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

function buildDoneHTML(c, st, h) {
  const { win, stars, rewards, confResult } = st.outcome;
  const isL1 = c.id === 1;
  const rhHTML = h.buildRedHerringHTML ? h.buildRedHerringHTML(Object.values(c.evidence)) : '';
  return `
    <div class="outcome-head">
      <span class="ink-stamp ${win ? 'is-ok' : 'is-bad'}">${win ? t('ec.caseSolved') : t('ec.tryAgain')}</span>
      <h2>${win ? t('ec.winHead') : t('ec.loseHead')}</h2>
      <p>${win ? (isL1 ? t('l1.win') : c.winStory) : (isL1 ? t('l1.lose') : c.loseStory)}</p>
      ${confResult ? `<span class="conf-pill ${confResult.applied < 0 ? 'is-penalty' : confResult.applied > 0 ? 'is-bonus' : ''}">${t(win ? 'conf.pillWin' : 'conf.pillLose', { level: t(`conf.${confResult.confidence}`), delta: confResult.applied > 0 ? `+${confResult.applied}` : confResult.applied, total: confResult.xpAfter ?? '' })}</span>` : ''}
    </div>
    ${rhHTML}
    ${h.buildCaseRecapHTML ? h.buildCaseRecapHTML(c.id, Object.values(c.evidence).filter(ev => !st.collected.includes(ev.id))) : ''}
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
    <div class="sticky-note">${isL1 ? t('l1.nextTeaser') : c.nextTeaser}</div>
    <div class="outcome-actions">
      ${win && c.id < 6 ? `<button type="button" class="btn-primary" id="ec-next-level">${t('ec.nextLevel', { n: c.id + 1 })}</button>` : ''}
      <button type="button" class="btn-secondary" id="ec-retry">${t('ec.replay')}</button>
      <button type="button" class="btn-secondary" data-go="leaderboard">🏆 Leaderboard</button>
      <button type="button" class="btn-secondary" data-go="levels">${t('nav.backLevels')}</button>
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
  container.querySelectorAll('[data-ec-wq]').forEach(b => {
    b.addEventListener('click', () => {
      const q = c.witness.questions?.find(x => x.id === b.dataset.ecWq);
      if (!q || st.askedWitnessQ.includes(q.id)) return;
      st.askedWitnessQ.push(q.id);
      st.witnessTrust = Math.max(0, Math.min(100, (st.witnessTrust ?? 50) + (q.trustDelta || 0)));
      if (st.witnessTrust >= 75 && c.witness.bonusClue) {
        c.evidence[c.witness.bonusClue.id] = c.witness.bonusClue;
        if (!st.collected.includes(c.witness.bonusClue.id)) {
          st.collected.push(c.witness.bonusClue.id);
          h.updateHUD?.();
          h.toast(`🤝 ${c.witness.name.split(' ')[0]} trusted you! Bonus clue added!`);
        }
      }
      q.tone === 'blame' ? h.sfx.error() : h.sfx.clue();
      rerender();
    });
  });

  container.querySelectorAll('[data-ec-hs]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.ecHs;
      const already = st.collected.includes(id);
      h.showClueWithPuzzle(c.evidence[id], already, () => {
        if (!st.collected.includes(id)) st.collected.push(id);
        h.updateHUD?.();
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
        h.updateHUD?.();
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
    form.querySelectorAll('input[name="ec-conf"]').forEach(r => r.addEventListener('change', () => {
      st.confidence = r.value;
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!st.cause || !st.fix || st.citations.length < c.report.minCitations) {
        h.sfx.error();
        h.toast(`Pick an answer, a fix, and tick at least ${c.report.minCitations} clues!`);
        return;
      }
      const win = st.cause === 'ok' && st.fix === 'ok';
      const conf = st.confidence || 'medium';
      if (win) {
        const boardGood = st.board.root.length > 0 && st.board.mechanism.length > 0;
        const stars = (boardGood ? 2 : 1) + (st.collected.length >= c.hotspots.length ? 1 : 0);
        const rewards = h.awardLevelRewards({ levelId: c.id, stars, score: stars * 100, confidence: conf });
        st.outcome = { win: true, stars, rewards, confResult: { confidence: conf, applied: rewards.confBonus } };
        h.sfx.win();
      } else {
        const confResult = h.applyConfidenceAdjustment ? h.applyConfidenceAdjustment(conf, false) : null;
        st.outcome = { win: false, stars: 0, rewards: null, confResult };
        h.sfx.error();
      }
      st.step = 'done';
      rerender();
    });
  }

  const nextBtn = container.querySelector('#ec-next-level');
  if (nextBtn) nextBtn.addEventListener('click', () => h.launchLevel(c.id + 1));
  if (st.step === 'done' && h.wireCaseRecap) h.wireCaseRecap(container, c.id);
  const retryBtn = container.querySelector('#ec-retry');
  if (retryBtn) retryBtn.addEventListener('click', () => h.launchLevel(c.id));
  container.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => h.goToScreen(b.dataset.go)));
}

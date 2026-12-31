import {

  CASE_CONFIG,
  LEVELS,
  BADGES,
  TEAM_ROLES,
  DEFAULT_SOLO_BOARD,
  DEFAULT_TEAM_BOARD,
  getRankForXp,
  SIMPLE_GUIDE_NOTES,
  BRIEFING,
  OPERATOR_INTERVIEW,
  EVIDENCE,
  HOTSPOTS,
  LAB_TESTS,
  BOARD_HINTS,
  REPORT_OPTIONS,
  OUTCOMES,
  computeFatigueStress,
  estimateFatigueLifeCycles,
} from './data.js';
import {
  renderEvidenceIcon,
  buildAmmeterChartHTML,
  buildVisualLabHTML,
  buildFilletSlideSVG,
  buildStressLabHTML,
  buildCornerForceSVG,
  buildHardnessLabHTML,
  buildSEMLabHTML,
  buildCaseRecapHTML,
  wireCaseRecap,
} from './visuals.js';
import { FULL_EXTRA_CASES } from './cases.js';
import { createExtraCaseState, renderExtraCase } from './extraCaseUI.js';
import { getCluePuzzle } from './cluePuzzles.js';
import { getDailyCaseForDate, getYesterdayDateKey, getEffectiveStreak } from './dailyCases.js';
import { getLang, setLang, t } from './i18n.js';
import { saveScore, getTopScores } from './leaderboard.js';

const STORAGE_KEY = 'failure_detective_v2';

function makeProfile(name) {
  return {
    name,
    xp: 0,
    coins: 500, // Starting wallet money ₹500
    hintTokens: 2,
    unlockedLevels: [1], // Strictly sequential: pass Level 1 to unlock Level 2!
    completedLevels: {}, // { levelId: { stars, bestScore } }
    badges: [],
    daily: { lastDate: null, streak: 0, attempts: {} },
  };
}

function normalizeStore(raw) {
  const base = {
    activePlayer: 'Player 1',
    profiles: { 'Player 1': makeProfile('Player 1') },
    soloBoard: DEFAULT_SOLO_BOARD,
    teamBoard: DEFAULT_TEAM_BOARD,
    team: null,
    lang: 'en',
  };
  if (!raw || typeof raw !== 'object') return base;
  const out = { ...base, ...raw };
  if (!out.lang) out.lang = 'en';
  if (!out.profiles || typeof out.profiles !== 'object') out.profiles = { 'Player 1': makeProfile('Player 1') };
  for (const [k, prof] of Object.entries(out.profiles)) {
    const def = makeProfile(k);
    out.profiles[k] = {
      ...def,
      ...prof,
      xp: Math.max(0, Number(prof?.xp) || 0),
      coins: Math.max(0, Number(prof?.coins) ?? def.coins),
      hintTokens: Math.max(0, Number(prof?.hintTokens) ?? def.hintTokens),
      unlockedLevels: Array.isArray(prof?.unlockedLevels) && prof.unlockedLevels.length ? prof.unlockedLevels : [1],
      completedLevels: prof?.completedLevels && typeof prof.completedLevels === 'object' ? prof.completedLevels : {},
      badges: Array.isArray(prof?.badges) ? prof.badges : [],
      daily: {
        lastDate: prof?.daily?.lastDate || null,
        streak: Math.max(0, Number(prof?.daily?.streak) || 0),
        attempts: prof?.daily?.attempts && typeof prof.daily.attempts === 'object' ? prof.daily.attempts : {},
      },
    };
  }
  if (!Array.isArray(out.soloBoard)) out.soloBoard = DEFAULT_SOLO_BOARD;
  if (!Array.isArray(out.teamBoard)) out.teamBoard = DEFAULT_TEAM_BOARD;
  return out;
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeStore(JSON.parse(raw));
  } catch { }
  return normalizeStore(null);
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch { }
}

let store = loadStore();
const me = () => {
  if (!store.profiles[store.activePlayer]) {
    store.profiles[store.activePlayer] = makeProfile(store.activePlayer);
  }
  return store.profiles[store.activePlayer];
};

function makeSugarState() {
  const labDiscount = store.team?.active && store.team.members.some(m => m.role === 'lab');
  return {
    budgetTotal: CASE_CONFIG.budgetTotal,
    budgetLeft: CASE_CONFIG.budgetTotal,
    timeLeft: CASE_CONFIG.timeTotal,
    discountFactor: labDiscount ? 0.8 : 1,
    askedBriefingIds: [],
    askedOperatorIds: [],
    operatorTrust: 50,
    collectedEvidence: [],
    completedTests: [],
    activeTestId: null,
    meterAnswer: null,
    visualTagged: {},
    visualSlidePct: 0,
    visualHintShown: false,
    semZone: 'A',
    hrcTested: {},
    sliderRadiusMm: 0.3,
    showTechMath: false,
    board: { root: [], mechanism: [], failure: [] },
    boardHintIdx: 0,
    selectedCardId: null,
    reportDraft: { cause: '', party: '', fix: '', citations: [], confidence: 'medium', notes: '' },
    submittedResult: null,
  };
}

let sugar = makeSugarState();
let currentScreen = 'title';
let activeQuickLevelId = null;
let extraCaseState = null;
let lbTab = 'solo';
let soundOn = true;

/** Subtle audio feedback */
let audioCtx = null;
function playTone(freq = 480, dur = 0.07, type = 'sine', vol = 0.04) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { }
}
const sfx = {
  click: () => playTone(440, 0.04, 'triangle', 0.025),
  clue: () => { playTone(520, 0.07, 'sine', 0.04); setTimeout(() => playTone(740, 0.12, 'sine', 0.035), 65); },
  win: () => { playTone(523, 0.08, 'sine', 0.045); setTimeout(() => playTone(659, 0.08, 'sine', 0.045), 90); setTimeout(() => playTone(784, 0.16, 'sine', 0.05), 180); },
  error: () => playTone(210, 0.12, 'sawtooth', 0.03),
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

let toastTimer = null;
function toast(msg) {
  const region = $('#toast-region');
  region.innerHTML = `<div class="toast">${msg}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { region.innerHTML = ''; }, 3200);
}

function setupDialogFallbacks() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const d of $$('dialog[closedby="any"]')) {
      let downOut = false;
      d.addEventListener('pointerdown', (e) => { downOut = outside(e, d); });
      d.addEventListener('pointerup', (e) => { if (downOut && outside(e, d)) d.close(); });
    }
  }
}

/* ============ REWARDS & LEADERBOARD SYNC ============ */
function computeConfidenceDelta(confidence, isCorrect) {
  if (isCorrect) {
    if (confidence === 'high') return 100;
    if (confidence === 'medium') return 40;
    return 0;
  }
  return confidence === 'high' ? -40 : 0;
}

function applyConfidenceAdjustment(confidence, isCorrect) {
  const profile = me();
  const delta = computeConfidenceDelta(confidence, isCorrect);
  const before = profile.xp;
  profile.xp = Math.max(0, profile.xp + delta);
  const applied = profile.xp - before;
  syncSoloLeaderboard(profile);
  saveStore();
  updateHUD();
  return { confidence, delta, applied, xpAfter: profile.xp };
}

function buildRedHerringHTML(evList) {
  const herrings = evList.filter(ev => ev?.isRedHerring);
  if (!herrings.length) return '';
  return `
    <div class="rh-box">
      <h3>${t('ec.rhTitle')}</h3>
      <p style="margin:0; font-size:0.86rem; color:var(--ink-soft);">${t('ec.rhSub')}</p>
      ${herrings.map(ev => {
    const keyMap = { 'g-ev-rh-mud': ['l1.ev.mud.title', 'l1.ev.mud.why'] };
    const title = keyMap[ev.id] ? t(keyMap[ev.id][0], null, ev.title) : ev.title;
    const why = keyMap[ev.id] ? t(keyMap[ev.id][1], null, ev.redHerringWhy) : ev.redHerringWhy;
    return `<div class="rh-item"><strong>${title}:</strong> ${why}</div>`;
  }).join('')}
    </div>
  `;
}

function awardLevelRewards({ levelId, stars, score, bonusCoins = 0, extraBadgeId = null, confidence = 'medium' }) {
  const profile = me();
  const lvl = LEVELS.find(l => l.id === levelId);
  const firstTime = !profile.completedLevels[levelId];
  const coinsEarned = firstTime ? lvl.rewardCoins + bonusCoins : Math.round((lvl.rewardCoins + bonusCoins) * 0.35);
  const teamBonusXp = store.team?.active ? 50 : 0;
  const peopleBonus = store.team?.active && store.team.members.some(m => m.role === 'people') ? 25 : 0;
  const confBonus = computeConfidenceDelta(confidence, true);
  const xpEarned = Math.max(0, (firstTime ? lvl.rewardXp : Math.round(lvl.rewardXp * 0.3)) + teamBonusXp + peopleBonus + confBonus);
  const hintsEarned = firstTime ? lvl.rewardHints : 0;
  const inspectorBonus = store.team?.active && store.team.members.some(m => m.role === 'inspector') ? 1 : 0;

  profile.coins += coinsEarned;
  profile.xp += xpEarned;
  profile.hintTokens += hintsEarned + inspectorBonus;

  const prev = profile.completedLevels[levelId];
  profile.completedLevels[levelId] = {
    stars: Math.max(prev?.stars || 0, stars),
    bestScore: Math.max(prev?.bestScore || 0, score),
  };

  // Unlock next level
  const nextId = levelId + 1;
  let unlockedNext = null;
  if (LEVELS.some(l => l.id === nextId) && !profile.unlockedLevels.includes(nextId)) {
    profile.unlockedLevels.push(nextId);
    unlockedNext = LEVELS.find(l => l.id === nextId);
  }

  // Unlock badges
  const newBadges = [];
  const grantBadge = (id) => {
    if (id && BADGES[id] && !profile.badges.includes(id)) {
      profile.badges.push(id);
      newBadges.push(BADGES[id]);
    }
  };
  grantBadge(lvl.badgeId);
  if (extraBadgeId) grantBadge(extraBadgeId);
  if (store.team?.active) grantBadge('badge-team');

  // Update Solo Leaderboard
  syncSoloLeaderboard(profile);
  // Update Team Leaderboard if playing co-op
  if (store.team?.active) {
    syncTeamLeaderboard(xpEarned + score);
  }
  saveStore();
  const totalStars = Object.values(profile.completedLevels).reduce((a, c) => a + c.stars, 0);
  const clearedCount = Object.keys(profile.completedLevels).length;
  saveScore({ name: profile.name, xp: profile.xp, coins: profile.coins, stars: totalStars, cleared: clearedCount })
    .catch(err => console.warn('Leaderboard save failed', err));
  updateHUD();
  return { coinsEarned, xpEarned, confBonus, confidence, hintsEarned: hintsEarned + inspectorBonus, newBadges, unlockedNext, firstTime };
}

function syncSoloLeaderboard(profile) {
  const levelsCleared = Object.keys(profile.completedLevels).length;
  const stars = Object.values(profile.completedLevels).reduce((a, c) => a + c.stars, 0);
  const existing = store.soloBoard.find(p => p.name.toLowerCase() === profile.name.toLowerCase() && !p.isDemo);
  const entry = {
    name: profile.name,
    xp: profile.xp,
    coins: profile.coins,
    levelsCleared,
    stars,
    badgeCount: profile.badges.length,
    isDemo: false,
  };
  if (existing) Object.assign(existing, entry);
  else store.soloBoard.push(entry);
  store.soloBoard.sort((a, b) => b.xp - a.xp || b.stars - a.stars);
}

function syncTeamLeaderboard(addScore) {
  const t = store.team;
  if (!t) return;
  const memberStr = t.members.map(m => m.name).join(' + ');
  const existing = store.teamBoard.find(row => row.code === t.code);
  if (existing) {
    existing.score += addScore;
    existing.levelsCleared = Math.max(existing.levelsCleared, Object.keys(me().completedLevels).length);
    existing.members = memberStr;
  } else {
    store.teamBoard.push({
      team: t.name,
      members: memberStr,
      code: t.code,
      score: addScore,
      levelsCleared: Object.keys(me().completedLevels).length,
      isDemo: false,
    });
  }
  store.teamBoard.sort((a, b) => b.score - a.score);
}

/* ============ HUD & NAVIGATION ============ */
const SUGAR_SCREENS = new Set(['briefing', 'site', 'lab', 'board', 'report', 'consequence']);

function goToScreen(name) {
  currentScreen = name;
  sfx.click();
  $$('.screen').forEach(s => { s.hidden = s.id !== `screen-${name}`; });
  $('#game-hud').hidden = name === 'title';

  const inSugar = SUGAR_SCREENS.has(name);
  $('#sugar-nav').hidden = !inSugar;
  $('#main-nav').hidden = inSugar;
  $('#hud-budget').hidden = !inSugar;
  $('#hud-level-tag').textContent = inSugar ? 'Level 2 · Sugar Mill' : name === 'quick-case' ? `Level ${activeQuickLevelId}` : 'Failure Detective';

  // Team turn bar & Evidence Notebook button visible inside levels
  const inPlayable = inSugar || name === 'quick-case';
  $('#btn-notebook').hidden = !inPlayable;
  $('#team-bar').hidden = !(store.team?.active && inPlayable);
  if (store.team?.active) updateTeamBar();

  $$('#phase-nav .step-btn, #main-nav .step-btn').forEach(b => {
    if (b.dataset.screen === name) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });

  if (name === 'levels') renderLevels();
  if (name === 'leaderboard') renderLeaderboard();
  if (name === 'quick-case') renderQuickCase();
  if (name === 'briefing') renderBriefing();
  if (name === 'site') renderSite();
  if (name === 'lab') renderLab();
  if (name === 'board') renderBoard();
  if (name === 'report') renderReport();
  if (name === 'consequence') renderConsequence();

  updateHUD();
  window.scrollTo({ top: 0, behavior: 'instant' });
  const h = $(`#screen-${name} h2`);
  if (h) h.focus({ preventScroll: true });
}

function updateHUD() {
  const p = me();
  const moneyFmt = formatINR(p.coins);
  $('#hud-coins').textContent = `💰 ${moneyFmt}`;
  $('#hud-hints').textContent = `💡 ${p.hintTokens}`;
  $('#hud-budget').textContent = `Lab: ${formatINR(sugar.budgetLeft)}`;
  $('#hud-budget').classList.toggle('is-low', sugar.budgetLeft < 2000);
  const cov = $('#cover-wallet-pill');
  if (cov) cov.innerHTML = `💰 Your Wallet: <strong>${moneyFmt}</strong>`;
  const tBtn = $('#btn-team-open');
  tBtn.classList.toggle('is-active', !!store.team?.active);
  tBtn.textContent = store.team?.active ? `🤝 ${store.team.name}` : '🤝 Team Up';
  const nbBtn = $('#btn-notebook');
  if (nbBtn) {
    const activeClues = getActiveCaseClues();
    nbBtn.textContent = t('hud.notebook', { n: activeClues.items.length });
  }
  const langBtn = $('#btn-lang-toggle');
  if (langBtn) {
    langBtn.textContent = getLang() === 'hi' ? 'EN' : 'हिंदी';
    langBtn.title = getLang() === 'hi' ? 'Switch to English' : 'हिंदी में बदलें';
  }
  applyStaticTranslations();
}

function applyStaticTranslations() {
  const brand = $('.brand-name');
  if (brand) brand.textContent = t('app.title');
  const lvlNav = $('#main-nav [data-screen="levels"]');
  if (lvlNav) lvlNav.textContent = t('nav.levels');
  const lbNav = $('#main-nav [data-screen="leaderboard"]');
  if (lbNav) lbNav.textContent = t('nav.leaderboard');
  const guideBtn = $('#btn-notes');
  if (guideBtn) guideBtn.textContent = t('hud.guide');
  const soundBtn = $('#btn-sound');
  if (soundBtn) soundBtn.textContent = t('hud.sound');
  const moneyBtn = $('#hud-coins');
  if (moneyBtn) moneyBtn.title = t('hud.walletTitle');

  // Cover text
  const tab = $('.folder-tab');
  if (tab) tab.textContent = t('cover.tab');
  const sub = $('.cover-sub');
  if (sub) sub.textContent = t('cover.sub');
  const lead = $('.cover-lead');
  if (lead) lead.textContent = t('cover.lead');
  const startBtn = $('#btn-start');
  if (startBtn) startBtn.textContent = t('cover.start');
  const guideCov = $('#btn-title-notes');
  if (guideCov) guideCov.textContent = t('cover.guide');
  const nameLbl = $('label[for="cover-player-name"]');
  if (nameLbl) nameLbl.innerHTML = `<strong>${t('cover.nameLabel')}</strong>`;

  // Levels map headings
  const lh = $('#levels-heading');
  if (lh) lh.textContent = t('levels.heading');
  const lTeam = $('#btn-levels-team');
  if (lTeam) lTeam.textContent = t('levels.teamBtn');
  const qcBack = $('#screen-quick-case [data-go="levels"]');
  if (qcBack) qcBack.textContent = t('nav.backLevels');
}

function toggleLanguage() {
  const next = getLang() === 'hi' ? 'en' : 'hi';
  setLang(next);
  store.lang = next;
  saveStore();
  updateHUD();
  if (currentScreen === 'levels') renderLevels();
  if (currentScreen === 'quick-case') renderQuickCase();
  if (currentScreen === 'leaderboard') renderLeaderboard();
  if (currentScreen === 'consequence') renderConsequence();
  toast(t('toast.langSwitched'));
}

function getActiveCaseClues() {
  if (SUGAR_SCREENS.has(currentScreen)) {
    return {
      caseTitle: 'Level 2 · The Sugar Mill Shaft',
      items: sugar.collectedEvidence.map(id => EVIDENCE[id]).filter(Boolean),
    };
  }
  if (currentScreen === 'quick-case' && extraCaseState) {
    const c = FULL_EXTRA_CASES[extraCaseState.levelId];
    return {
      caseTitle: `Level ${c.id} · ${c.title}`,
      items: extraCaseState.collected.map(id => c.evidence[id]).filter(Boolean),
    };
  }
  return { caseTitle: '', items: [] };
}

function openNotebookDialog() {
  const { caseTitle, items } = getActiveCaseClues();
  $('#nb-dialog-kicker').textContent = caseTitle || 'Case Notebook';
  const body = $('#nb-dialog-body');
  if (items.length === 0) {
    body.innerHTML = `<div class="note-strip" style="margin:0;">You haven’t collected any clues yet. Explore the scene or run a lab check to fill your notebook!</div>`;
    $('#dialog-notebook').showModal();
    return;
  }

  let leftId = items[0].id;
  let rightId = items.length > 1 ? items[1].id : items[0].id;

  const renderCard = (ev) => `
    <div class="nb-compare-card">
      <div class="nb-compare-meta">
        <span>${ev.source || 'Case'}</span>
        <span>${ev.category || 'Clue'}</span>
      </div>
      <h4>${ev.title}</h4>
      <p><strong>${ev.summary}</strong></p>
      <p style="color:#4a4439;">${ev.detail || ''}</p>
    </div>
  `;

  const render = () => {
    const leftEv = items.find(i => i.id === leftId) || items[0];
    const rightEv = items.find(i => i.id === rightId) || items[0];
    body.innerHTML = `
      <div class="nb-compare-box">
        <p class="small-heading" style="margin:0 0 0.55rem;">Compare any two clues side by side</p>
        <div class="nb-compare-selectors">
          <div>
            <label for="nb-select-left">Clue A</label>
            <select id="nb-select-left">
              ${items.map(ev => `<option value="${ev.id}" ${ev.id === leftEv.id ? 'selected' : ''}>${ev.title} (${ev.source})</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="nb-select-right">Clue B</label>
            <select id="nb-select-right">
              ${items.map(ev => `<option value="${ev.id}" ${ev.id === rightEv.id ? 'selected' : ''}>${ev.title} (${ev.source})</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="nb-compare-grid">
          ${renderCard(leftEv)}
          ${renderCard(rightEv)}
        </div>
      </div>

      <div>
        <p class="small-heading" style="margin:0 0 0.5rem;">All Collected Clues (${items.length})</p>
        <div class="nb-list">
          ${items.map(ev => `
            <div class="nb-item">
              <div class="nb-item-head">
                <strong>${ev.title}</strong>
                <span class="nb-item-source">Source: ${ev.source}${ev.category ? ` · ${ev.category}` : ''}</span>
              </div>
              <p>${ev.summary}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    $('#nb-select-left', body).addEventListener('change', (e) => {
      leftId = e.target.value;
      sfx.click();
      render();
    });
    $('#nb-select-right', body).addEventListener('change', (e) => {
      rightId = e.target.value;
      sfx.click();
      render();
    });
  };

  render();
  $('#dialog-notebook').showModal();
}

function buyHintWithMoney() {
  const p = me();
  const cost = 100;
  if (p.coins < cost) {
    sfx.error();
    toast(t('toast.buyHintNeed', { amt: formatINR(cost) }));
    return;
  }
  p.coins -= cost;
  p.hintTokens += 1;
  syncSoloLeaderboard(p);
  saveStore();
  updateHUD();
  sfx.clue();
  toast(t('toast.boughtHint', { amt: formatINR(cost), wallet: formatINR(p.coins) }));
  if (currentScreen === 'levels') renderLevels();
  if (currentScreen === 'leaderboard') renderLeaderboard();
}

function openLevelPreview(id) {
  const lvl = LEVELS.find(l => l.id === id);
  if (!lvl) return;
  const unlocked = me().unlockedLevels.includes(id);
  const extra = FULL_EXTRA_CASES[id];
  const imgSrc = id === 2 ? 'assets/site_sugar_mill.jpg' : extra?.sceneImg || 'assets/hero_desk.jpg';
  const clientName = id === 2 ? BRIEFING.speaker : extra?.client.name || '';
  const clientRole = id === 2 ? BRIEFING.role : extra?.client.role || '';
  const storyLines = id === 2 ? BRIEFING.opening : extra?.client.intro || [lvl.blurb];

  $('#prev-dialog-kicker').textContent = `${lvl.tag} · ${lvl.location} · ${unlocked ? 'UNLOCKED' : `CLEAR LEVEL ${id - 1} TO PLAY`}`;
  $('#prev-dialog-title').textContent = lvl.title;
  $('#prev-dialog-body').innerHTML = `
    <img src="${imgSrc}" alt="${lvl.title}" style="width:100%; max-height:240px; object-fit:cover; border:1.5px solid #23211e;">
    <p style="margin:0;"><strong>Client:</strong> ${clientName} (${clientRole})</p>
    ${storyLines.map(line => `<div class="speech-bubble" style="margin:0;">${line}</div>`).join('')}
    <div class="level-reward-row" style="border-top:1px dashed #c7bba2; padding-top:0.55rem;">
      <span>Reward: <strong>${formatINR(lvl.rewardCoins)}</strong></span>
      <span>⚡ +${lvl.rewardXp} XP</span>
      <span>${BADGES[lvl.badgeId].icon} ${BADGES[lvl.badgeId].title}</span>
    </div>
    ${!unlocked ? `<div class="sticky-note"><strong>🔒 Read-only preview:</strong> Anyone can read this story, but you must pass <strong>Level ${id - 1}</strong> first to play and earn its rewards!</div>` : ''}
  `;
  $('#dialog-preview').showModal();
}

function updateTeamBar() {
  const t = store.team;
  if (!t) return;
  const activeMember = t.members[t.turnIdx % t.members.length];
  const roleObj = TEAM_ROLES.find(r => r.id === activeMember.role);
  $('#team-bar-name').textContent = `${t.name} (${t.code})`;
  $('#team-turn-text').textContent = `Turn: ${activeMember.name} · ${roleObj?.icon || ''} ${roleObj?.label || ''}`;
  $('#team-note-count').textContent = String(t.notes.length);
}

function launchLevel(id) {
  const lvl = LEVELS.find(l => l.id === id);
  if (!lvl) return;
  if (!me().unlockedLevels.includes(id)) {
    sfx.error();
    toast(t('toast.locked', { prev: id - 1, id }));
    openLevelPreview(id);
    return;
  }
  if (lvl.type === 'full') {
    sugar = makeSugarState();
    goToScreen('briefing');
  } else {
    activeQuickLevelId = id;
    const labDiscount = store.team?.active && store.team.members.some(m => m.role === 'lab');
    extraCaseState = createExtraCaseState(id, labDiscount);
    goToScreen('quick-case');
  }
}

/* ============ LEVELS MAP ============ */
function renderLevels() {
  const p = me();
  const { current, next } = getRankForXp(p.xp);
  const xpPct = next ? Math.min(100, Math.round(((p.xp - current.minXp) / (next.minXp - current.minXp)) * 100)) : 100;
  const totalStars = Object.values(p.completedLevels).reduce((a, c) => a + c.stars, 0);

  $('#profile-banner').innerHTML = `
    <div class="prof-left">
      <div class="prof-avatar">${current.icon}</div>
      <div>
        <div class="prof-name">${p.name}</div>
        <div class="prof-rank">Rank: <strong>${current.title}</strong> · ${p.xp} XP</div>
      </div>
    </div>
    <div class="prof-xp">
      <div class="budget-top"><span>${next ? `Next: ${next.title}` : 'Max Rank!'}</span><span>${next ? `${next.minXp - p.xp} XP to go` : '🏆'}</span></div>
      <div class="meter-track"><div class="meter-fill" style="width:${xpPct}%;"></div></div>
    </div>
    <div class="prof-stats">
      <span class="money-card-box">💰 ${formatINR(p.coins)} <button type="button" class="btn-buy-hint" id="btn-buy-hint-dash" title="Buy +1 Hint for ₹100">+Hint ₹100</button></span>
      <span class="prof-stat">⭐ ${totalStars}/${LEVELS.length * 3}</span>
      <span class="prof-stat">🏅 ${p.badges.length}/${Object.keys(BADGES).length}</span>
    </div>
  `;
  $('#btn-buy-hint-dash').addEventListener('click', buyHintWithMoney);

  renderDailyCaseCard();

  $('#levels-grid').innerHTML = LEVELS.map(lvl => {
    const unlocked = p.unlockedLevels.includes(lvl.id);
    const done = p.completedLevels[lvl.id];
    const starsStr = done ? '⭐'.repeat(done.stars) + '☆'.repeat(3 - done.stars) : unlocked ? '☆☆☆' : '🔒';
    const title = t(`l${lvl.id}.title`, null, lvl.title);
    const tag = t(`l${lvl.id}.tag`, null, lvl.tag);
    const loc = t(`l${lvl.id}.location`, null, lvl.location);
    const blurb = t(`l${lvl.id}.blurb`, null, lvl.blurb);
    return `
      <article class="level-card ${done ? 'is-cleared' : ''} ${!unlocked ? 'is-locked' : ''}">
        <div class="level-top">
          <span class="level-tag">${done ? t('levels.cleared') : tag}</span>
          <span class="level-stars" aria-label="${done ? done.stars : 0} stars">${starsStr}</span>
        </div>
        <h3>${title}</h3>
        <p class="level-loc">📍 ${loc} · ${lvl.difficulty}</p>
        <p class="level-blurb">${blurb}</p>
        <div class="level-reward-row">
          <span>💰 +${formatINR(lvl.rewardCoins)}</span>
          <span>⚡ +${lvl.rewardXp} XP</span>
          ${lvl.rewardHints ? `<span>💡 +${lvl.rewardHints} hint</span>` : ''}
          <span>${BADGES[lvl.badgeId].icon} Badge</span>
        </div>
        <div class="level-actions">
          <button type="button" class="${done ? 'btn-secondary' : 'btn-primary'}" data-play-level="${lvl.id}" ${!unlocked ? 'disabled' : ''}>
            ${!unlocked ? t('levels.lockedBtn', { prev: lvl.id - 1 }) : done ? t('levels.playAgain') : lvl.type === 'full' ? t('levels.playFull') : t('levels.playLevel')}
          </button>
          <button type="button" class="btn-secondary" data-read-level="${lvl.id}" title="Anyone can read this level's story">${t('levels.readStory')}</button>
        </div>
      </article>
    `;
  }).join('');

  $$('[data-play-level]').forEach(btn => {
    btn.addEventListener('click', () => launchLevel(Number(btn.dataset.playLevel)));
  });
  $$('[data-read-level]').forEach(btn => {
    btn.addEventListener('click', () => openLevelPreview(Number(btn.dataset.readLevel)));
  });
}

/* ============ DAILY MINI-CASE (1 ATTEMPT / PROFILE / DAY) ============ */
function renderDailyCaseCard() {
  const card = $('#daily-case-card');
  if (!card) return;
  const p = me();
  if (!p.daily) p.daily = { lastDate: null, streak: 0, attempts: {} };
  const { dateKey, caseData, dayNumber } = getDailyCaseForDate();
  const attempt = p.daily.attempts[dateKey] || null;
  const streak = getEffectiveStreak(p.daily);

  card.innerHTML = `
    <div class="daily-head">
      <div>
        <span class="level-tag">${t('daily.tag', { num: dayNumber, date: dateKey })}</span>
        <h3 id="daily-case-title">${caseData.title} <span style="font-size:0.84rem; font-weight:400; color:var(--ink-soft);">· ${caseData.location}</span></h3>
      </div>
      <span class="daily-streak">${t('daily.streak', { n: streak })}</span>
    </div>
    <div class="daily-clues">
      <div class="daily-clue"><strong>${t('daily.clue1')}</strong> ${caseData.clues[0]}</div>
      <div class="daily-clue"><strong>${t('daily.clue2')}</strong> ${caseData.clues[1]}</div>
    </div>
    ${attempt ? `
      <div class="note-strip ${attempt.ok ? 'is-ok' : 'is-bad'}" style="margin:0.5rem 0 0;">
        <strong>${attempt.ok ? t('daily.solved') : t('daily.used')}</strong>
        <p style="margin:0.25rem 0 0;">${caseData.explanation}</p>
        <p style="margin:0.25rem 0 0; font-size:0.8rem; color:var(--ink-soft);">${t('daily.tomorrow')}</p>
      </div>
    ` : `
      <p class="small-heading" style="margin:0.35rem 0 0;">${t('daily.pick')}</p>
      <div class="daily-options">
        ${caseData.options.map(o => `<button type="button" class="q-btn" data-daily-opt="${o.id}"><span>${o.label}</span><span class="q-mark">${t('daily.choose')}</span></button>`).join('')}
      </div>
    `}
  `;

  $$('[data-daily-opt]', card).forEach(btn => {
    btn.addEventListener('click', () => {
      if (p.daily.attempts[dateKey]) return;
      const opt = caseData.options.find(o => o.id === btn.dataset.dailyOpt);
      if (!opt) return;
      const yesterday = getYesterdayDateKey();
      const ok = !!opt.ok;
      p.daily.attempts[dateKey] = { pickedId: opt.id, ok };
      if (p.daily.lastDate === yesterday) p.daily.streak = (p.daily.streak || 0) + 1;
      else p.daily.streak = 1;
      p.daily.lastDate = dateKey;
      if (ok) {
        p.xp += 50;
        syncSoloLeaderboard(p);
        sfx.win();
        toast(`🎉 Daily Mini-Case solved! +50 XP · Streak: ${p.daily.streak} day${p.daily.streak === 1 ? '' : 's'}!`);
      } else {
        sfx.error();
        toast(`Daily Mini-Case logged! Streak: ${p.daily.streak} day${p.daily.streak === 1 ? '' : 's'}.`);
      }
      saveStore();
      updateHUD();
      renderLevels();
    });
  });
}

/* ============ FULL INTERACTIVE CASE SCREEN (Levels 1, 3, 4, 5) ============ */
function renderQuickCase() {
  const lvl = FULL_EXTRA_CASES[activeQuickLevelId];
  if (!lvl || !extraCaseState) { goToScreen('levels'); return; }
  $('#qc-kicker').textContent = `${t(`l${activeQuickLevelId}.tag`, null, lvl.tag)} · ${t(`l${activeQuickLevelId}.location`, null, lvl.location)}`;
  $('#qc-heading').textContent = t(`l${activeQuickLevelId}.title`, null, lvl.title);

  renderExtraCase($('#qc-body'), extraCaseState, {
    sfx,
    toast,
    goToScreen,
    launchLevel,
    awardLevelRewards,
    spendHint: () => {
      if (me().hintTokens > 0) {
        me().hintTokens -= 1;
        saveStore();
        updateHUD();
      }
    },
    showClueWithPuzzle: (ev, isUnlocked, onUnlock) => {
      openPuzzleClueDialog(ev, isUnlocked, onUnlock);
    },
    getWalletMoney: () => me().coins,
    updateHUD,
    openNotebook: openNotebookDialog,
    applyConfidenceAdjustment,
    buildRedHerringHTML,
    buildCaseRecapHTML,
    wireCaseRecap,
  });
}

/* ============ LEADERBOARD & BADGES ============ */
function renderLeaderboard() {
  const soloBtn = $('#tab-solo');
  const teamBtn = $('#tab-team');
  soloBtn.classList.toggle('is-active', lbTab === 'solo');
  soloBtn.setAttribute('aria-selected', String(lbTab === 'solo'));
  teamBtn.classList.toggle('is-active', lbTab === 'team');
  teamBtn.setAttribute('aria-selected', String(lbTab === 'team'));

  const wrap = $('#lb-table-wrap');
  const medalFor = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`;

  const drawSolo = (rows) => {
    wrap.innerHTML = `
      <h3 style="margin:0 0 0.65rem; font-family:var(--font-serif);">Top Solo Detectives</h3>
      <table class="lb-table">
        <thead><tr><th>#</th><th>Player</th><th>XP</th><th>Levels</th><th>Stars</th><th>Coins</th></tr></thead>
        <tbody>
          ${rows.map((r, i) => {
            const isYou = !r.isDemo && r.name.toLowerCase() === me().name.toLowerCase();
            return `<tr class="${isYou ? 'is-you' : ''}">
              <td class="lb-rank-medal">${medalFor(i)}</td>
              <td>${r.name} ${isYou ? '(You)' : ''}</td>
              <td class="mono">${r.xp}</td>
              <td class="mono">${r.levelsCleared}/${LEVELS.length}</td>
              <td class="mono">⭐ ${r.stars}</td>
              <td class="mono">🪙 ${r.coins}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <p style="margin:0.75rem 0 0; font-size:0.8rem; color:var(--ink-soft);">Want friends to compete on this device? Click <strong>Switch / Add Player</strong> above!</p>
    `;
  };

  if (lbTab === 'solo') {
    const p = me();
    const yourRow = {
      name: p.name,
      xp: p.xp,
      coins: p.coins,
      levelsCleared: Object.keys(p.completedLevels).length,
      stars: Object.values(p.completedLevels).reduce((a, c) => a + c.stars, 0),
      isDemo: false,
    };
    const demoRows = store.soloBoard.filter(r => r.isDemo);
    const sortRows = (rows) => rows.sort((a, b) => b.xp - a.xp || b.stars - a.stars);

    // 1. Pehle local data turant dikhao
    drawSolo(sortRows([yourRow, ...demoRows]));

    // 2. Phir Supabase se online scores lo
    getTopScores(20).then(online => {
      if (lbTab !== 'solo' || currentScreen !== 'leaderboard') return;
      const me_name = p.name.toLowerCase();
      const onlineRows = online
        .filter(r => r.name.toLowerCase() !== me_name)
        .map(r => ({
          name: r.name, xp: r.xp, coins: r.coins,
          levelsCleared: r.cleared, stars: r.stars, isDemo: false,
        }));
      drawSolo(sortRows([yourRow, ...onlineRows, ...demoRows]));
    }).catch(err => console.warn('Online leaderboard load failed', err));
  } else {
    const rows = [...store.teamBoard].sort((a, b) => b.score - a.score);
    wrap.innerHTML = `
      <h3 style="margin:0 0 0.65rem; font-family:var(--font-serif);">Top Team Up Squads</h3>
      <table class="lb-table">
        <thead><tr><th>#</th><th>Team</th><th>Players</th><th>Code</th><th>Score</th></tr></thead>
        <tbody>
          ${rows.map((r, i) => {
            const isYou = store.team && r.code === store.team.code;
            return `<tr class="${isYou ? 'is-you' : ''}">
              <td class="lb-rank-medal">${medalFor(i)}</td>
              <td>${r.team} ${isYou ? '(Your Team)' : ''}</td>
              <td>${r.members}</td>
              <td class="mono">${r.code}</td>
              <td class="mono">${r.score}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <p style="margin:0.75rem 0 0; font-size:0.8rem; color:var(--ink-soft);">Click <strong>🤝 Team Up</strong> in the top bar to form a 2–3 player squad and climb this board together.</p>
    `;
  }

  const earned = new Set(me().badges);
  $('#badges-grid').innerHTML = Object.values(BADGES).map(b => `
    <div class="badge-tile ${earned.has(b.id) ? 'is-earned' : ''}">
      <span class="badge-ico">${b.icon}</span>
      <div><strong>${b.title}</strong><span>${b.desc}</span></div>
    </div>
  `).join('');
}

/* ============ TEAM UP DIALOG (LOCAL CO-OP) ============ */
function openTeamDialog() {
  const body = $('#team-dialog-body');
  const t = store.team;
  const code = t?.code || `CASE-${Math.floor(100 + Math.random() * 899)}`;
  const m1 = t?.members?.[0] || { name: me().name, role: 'inspector' };
  const m2 = t?.members?.[1] || { name: 'Friend 1', role: 'lab' };
  const m3 = t?.members?.[2] || { name: '', role: 'people' };

  body.innerHTML = `
    <p style="margin:0; font-size:0.92rem;">Play together on the same device! Pick a role for each teammate to unlock <strong>team perks</strong> and earn the <strong>🤝 Dream Team badge</strong> + bonus XP.</p>
    <div class="role-grid">
      ${TEAM_ROLES.map(r => `<div class="role-pill"><strong>${r.icon} ${r.label}</strong><span>${r.perk}</span></div>`).join('')}
    </div>
    <form id="team-setup-form" class="team-form">
      <div class="team-code-box">
        <span>Squad Code: <strong id="team-code-val">${code}</strong></span>
        <button type="button" class="btn-tiny" id="btn-copy-code">Copy Code</button>
      </div>
      <div class="team-field">
        <label for="team-name-in">Team Name</label>
        <input id="team-name-in" type="text" maxlength="22" required value="${t?.name || 'Chai Detectives'}">
      </div>
      <div class="team-row">
        <div class="team-field"><label for="tm1-name">Player 1 Name</label><input id="tm1-name" type="text" maxlength="16" required value="${m1.name}"></div>
        <div class="team-field"><label for="tm1-role">Player 1 Role</label><select id="tm1-role">${TEAM_ROLES.map(r => `<option value="${r.id}" ${m1.role === r.id ? 'selected' : ''}>${r.icon} ${r.label}</option>`).join('')}</select></div>
      </div>
      <div class="team-row">
        <div class="team-field"><label for="tm2-name">Player 2 Name</label><input id="tm2-name" type="text" maxlength="16" required value="${m2.name}"></div>
        <div class="team-field"><label for="tm2-role">Player 2 Role</label><select id="tm2-role">${TEAM_ROLES.map(r => `<option value="${r.id}" ${m2.role === r.id ? 'selected' : ''}>${r.icon} ${r.label}</option>`).join('')}</select></div>
      </div>
      <div class="team-row">
        <div class="team-field"><label for="tm3-name">Player 3 Name (optional)</label><input id="tm3-name" type="text" maxlength="16" placeholder="Leave blank for 2 players" value="${m3.name}"></div>
        <div class="team-field"><label for="tm3-role">Player 3 Role</label><select id="tm3-role">${TEAM_ROLES.map(r => `<option value="${r.id}" ${m3.role === r.id ? 'selected' : ''}>${r.icon} ${r.label}</option>`).join('')}</select></div>
      </div>
      <div style="display:flex; justify-content:space-between; gap:0.6rem; flex-wrap:wrap; margin-top:0.35rem;">
        ${t?.active ? `<button type="button" class="btn-secondary" id="btn-leave-team">Switch to Solo</button>` : '<span></span>'}
        <button type="submit" class="btn-primary">Start Team Up Mode</button>
      </div>
    </form>
  `;

  $('#btn-copy-code', body).addEventListener('click', () => {
    navigator.clipboard?.writeText(code).catch(() => { });
    toast(`Squad code ${code} copied!`);
  });
  const leaveBtn = $('#btn-leave-team', body);
  if (leaveBtn) {
    leaveBtn.addEventListener('click', () => {
      store.team = null;
      sugar.discountFactor = 1;
      saveStore();
      updateHUD();
      $('#team-bar').hidden = true;
      $('#dialog-team').close();
      toast('Switched back to Solo mode.');
    });
  }
  $('#team-setup-form', body).addEventListener('submit', e => {
    e.preventDefault();
    const members = [
      { name: $('#tm1-name', body).value.trim() || 'Player 1', role: $('#tm1-role', body).value },
      { name: $('#tm2-name', body).value.trim() || 'Player 2', role: $('#tm2-role', body).value },
    ];
    const p3 = $('#tm3-name', body).value.trim();
    if (p3) members.push({ name: p3, role: $('#tm3-role', body).value });
    store.team = {
      active: true,
      name: $('#team-name-in', body).value.trim() || 'Chai Detectives',
      code,
      members,
      turnIdx: 0,
      notes: t?.notes || [],
    };
    sugar.discountFactor = members.some(m => m.role === 'lab') ? 0.8 : 1;
    saveStore();
    updateHUD();
    if (SUGAR_SCREENS.has(currentScreen) || currentScreen === 'quick-case') {
      $('#team-bar').hidden = false;
      updateTeamBar();
    }
    sfx.win();
    $('#dialog-team').close();
    toast(`Team "${store.team.name}" is ready! Take turns solving clues.`);
    if (currentScreen === 'title') goToScreen('levels');
    if (currentScreen === 'lab') renderLab();
  });

  $('#dialog-team').showModal();
}

function openTeamNotesDialog() {
  if (!store.team) return;
  const body = $('#tnotes-dialog-body');
  const render = () => {
    const cur = store.team.members[store.team.turnIdx % store.team.members.length];
    body.innerHTML = `
      <div class="tnotes-list">
        ${store.team.notes.length === 0 ? '<p style="margin:0; color:var(--ink-soft);">No team notes yet — leave a clue for your teammates!</p>' : store.team.notes.map(n => `<div class="tnote-item"><strong>${n.from}</strong>${n.text}</div>`).join('')}
      </div>
      <form id="add-tnote-form" style="display:flex; gap:0.5rem;">
        <input id="tnote-input" type="text" placeholder="Note as ${cur.name}..." maxlength="120" required style="flex:1; padding:0.45rem 0.65rem; border:1px solid #9e947f; background:#fffdf7;">
        <button type="submit" class="btn-primary">Post</button>
      </form>
    `;
    $('#add-tnote-form', body).addEventListener('submit', e => {
      e.preventDefault();
      const txt = $('#tnote-input', body).value.trim();
      if (!txt) return;
      store.team.notes.push({ from: cur.name, text: txt });
      saveStore();
      updateTeamBar();
      sfx.clue();
      render();
    });
  };
  render();
  $('#dialog-team-notes').showModal();
}

function openPlayerDialog() {
  const body = $('#player-dialog-body');
  const names = Object.keys(store.profiles);
  body.innerHTML = `
    <p style="margin:0; font-size:0.9rem;">Pass the device to a friend! Every player keeps their own XP, coins, badges, and leaderboard spot.</p>
    <div style="display:grid; gap:0.4rem;">
      ${names.map(n => `
        <button type="button" class="q-btn" data-pick-player="${n}">
          <span><strong>${n}</strong> — ${store.profiles[n].xp} XP · ${Object.keys(store.profiles[n].completedLevels).length}/${LEVELS.length} levels</span>
          <span class="q-mark">${n === store.activePlayer ? 'Active ✓' : 'Play'}</span>
        </button>`).join('')}
    </div>
    <form id="new-player-form" style="display:flex; gap:0.5rem; margin-top:0.4rem;">
      <input id="new-player-name" type="text" maxlength="20" placeholder="Add new player name..." required style="flex:1; padding:0.45rem 0.65rem; border:1px solid #9e947f; background:#fffdf7;">
      <button type="submit" class="btn-primary">Add &amp; Switch</button>
    </form>
  `;
  $$('[data-pick-player]', body).forEach(b => {
    b.addEventListener('click', () => {
      store.activePlayer = b.dataset.pickPlayer;
      saveStore();
      updateHUD();
      $('#dialog-player').close();
      toast(`Switched to ${store.activePlayer}!`);
      if (currentScreen === 'leaderboard') renderLeaderboard();
      if (currentScreen === 'levels') renderLevels();
    });
  });
  $('#new-player-form', body).addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#new-player-name', body).value.trim();
    if (!name) return;
    if (!store.profiles[name]) store.profiles[name] = makeProfile(name);
    store.activePlayer = name;
    saveStore();
    updateHUD();
    $('#dialog-player').close();
    toast(`Welcome, ${name}!`);
    if (currentScreen === 'leaderboard') renderLeaderboard();
    if (currentScreen === 'levels') renderLevels();
  });
  $('#dialog-player').showModal();
}

/* ============ DIALOGS FOR SUGAR MILL & GUIDE ============ */
/** Reusable Clue-Unlock Mini-Puzzle Dialog (used by ALL 5 levels!) */
function openPuzzleClueDialog(ev, alreadyUnlocked, onUnlock) {
  const puzzle = getCluePuzzle(ev.id);
  let unlocked = alreadyUnlocked || !puzzle;
  let pickedId = null;
  let showHint = false;

  const renderBody = () => {
    $('#ev-dialog-source').textContent = `${ev.source} · ${unlocked ? 'UNLOCKED ✓' : 'SOLVE TO UNLOCK'}`;
    $('#ev-dialog-title').textContent = ev.title;
    const extra = ev.chartType === 'ammeter' ? buildAmmeterChartHTML(sugar.meterAnswer) : '';

    if (unlocked) {
      $('#ev-dialog-body').innerHTML = `
        <div class="note-strip is-ok" style="margin:0;"><strong>🔓 Clue Unlocked &amp; Saved!</strong></div>
        <p style="margin:0;"><strong>${ev.summary}</strong></p>
        <p style="margin:0;">${ev.detail}</p>
        ${ev.chartType === 'ammeter' ? buildAmmeterChartHTML('no') : ''}
      `;
      return;
    }

    const pickedOpt = puzzle.options.find(o => o.id === pickedId);
    $('#ev-dialog-body').innerHTML = `
      ${extra ? extra.replace(/<div class="mini-puzzle">[\s\S]*<\/div>/, '') : ''}
      <div class="qc-puzzle-box" style="margin:0;">
        <div class="qc-puzzle-head">
          <strong>🧩 Solve to earn this clue:</strong>
          <button type="button" class="btn-tiny" id="cp-hint-btn">💡 Hint</button>
        </div>
        <p style="margin:0 0 0.65rem; font-size:0.95rem;">${puzzle.prompt}</p>
        <div class="puzzle-btns">
          ${puzzle.options.map(o => {
      let cls = 'btn-chip';
      if (pickedId === o.id) cls += o.ok ? ' is-correct' : ' is-wrong';
      return `<button type="button" class="${cls}" data-cp-opt="${o.id}">${o.label}</button>`;
    }).join('')}
        </div>
        ${pickedOpt && !pickedOpt.ok ? `<p class="puzzle-msg bad"><strong>Not quite:</strong> ${pickedOpt.msg}</p>` : ''}
        ${showHint ? `<p class="puzzle-msg" style="color:#4f4318;"><strong>Hint:</strong> ${puzzle.hint}</p>` : ''}
      </div>
    `;

    const hBtn = $('#cp-hint-btn', $('#ev-dialog-body'));
    if (hBtn) hBtn.addEventListener('click', () => { showHint = true; sfx.click(); renderBody(); });
    $$('[data-cp-opt]', $('#ev-dialog-body')).forEach(b => {
      b.addEventListener('click', () => {
        const opt = puzzle.options.find(o => o.id === b.dataset.cpOpt);
        pickedId = opt.id;
        if (opt.ok) {
          unlocked = true;
          sfx.win();
          if (onUnlock) onUnlock();
          toast(`🔓 Clue unlocked: ${ev.title}!`);
        } else {
          sfx.error();
        }
        renderBody();
      });
    });
  };

  renderBody();
  $('#dialog-evidence').showModal();
}

function openEvidenceDialog(evId) {
  const ev = EVIDENCE[evId];
  if (!ev) return;
  const isOwned = sugar.collectedEvidence.includes(evId);
  openPuzzleClueDialog(ev, isOwned, () => {
    collectEvidence(evId, true);
    if (currentScreen === 'site') renderSite();
    updateHUD();
  });
}

function openInterviewDialog() {
  const body = $('#int-dialog-body');
  const renderInterview = () => {
    const trust = sugar.operatorTrust ?? 50;
    const trustCls = trust >= 75 ? 'is-high' : trust <= 35 ? 'is-low' : '';
    const trustLabel = trust >= 75 ? 'High Trust 🤝' : trust <= 35 ? 'Guarded / Upset' : 'Neutral';
    const bonusUnlocked = trust >= 75 && OPERATOR_INTERVIEW.bonusClue;
    if (bonusUnlocked && !sugar.collectedEvidence.includes(OPERATOR_INTERVIEW.bonusClue.id)) {
      collectEvidence(OPERATOR_INTERVIEW.bonusClue.id, true);
      toast(`🤝 Suresh trusted you! Bonus clue unlocked: ${OPERATOR_INTERVIEW.bonusClue.title}`);
    }
    const askedHTML = sugar.askedOperatorIds.map(qid => {
      const q = OPERATOR_INTERVIEW.questions.find(i => i.id === qid);
      return `<div class="speech-bubble is-q">${q.prompt}</div>
              <div class="speech-bubble is-a">${q.answer}<div class="note-strip ${q.tone === 'blame' ? 'is-bad' : 'is-ok'}" style="margin-top:0.5rem;"><strong>Noted:</strong> ${q.clue}</div></div>`;
    }).join('');
    body.innerHTML = `
      <div class="interview-head">
        <img src="${OPERATOR_INTERVIEW.portrait}" alt="Suresh Pawar, night operator">
        <div><h2 style="margin:0; font-family:var(--font-serif);">${OPERATOR_INTERVIEW.speaker}</h2>
        <p style="margin:0.15rem 0 0; font-size:0.86rem; color:var(--ink-soft);">${OPERATOR_INTERVIEW.role}</p></div>
      </div>
      <div class="trust-box">
        <div class="trust-head"><span>Trust Meter: ${trustLabel}</span><span class="mono">${trust}/100</span></div>
        <div class="trust-track"><div class="trust-fill ${trustCls}" style="width:${trust}%;"></div></div>
      </div>
      <div class="dialogue-log">${OPERATOR_INTERVIEW.opening.map(l => `<div class="speech-bubble">${l}</div>`).join('')}${askedHTML}</div>
      ${bonusUnlocked ? `<div class="trust-bonus-card"><strong>🔓 Bonus Clue Shared: ${OPERATOR_INTERVIEW.bonusClue.title}</strong><p style="margin:0.25rem 0 0;">${OPERATOR_INTERVIEW.bonusClue.detail}</p></div>` : ''}
      <div><p class="small-heading">Ask Suresh:</p><div class="question-list">
        ${OPERATOR_INTERVIEW.questions.map(q => {
      const done = sugar.askedOperatorIds.includes(q.id);
      const tag = q.tone === 'blame' ? `<span class="q-tone is-blame">Blaming</span>` : `<span class="q-tone is-kind">Respectful</span>`;
      return `<button type="button" class="q-btn" data-op-q="${q.id}" ${done ? 'disabled' : ''}><span>${q.prompt}</span><span style="display:flex; gap:0.4rem; align-items:center;">${tag}<span class="q-mark">${done ? 'Asked' : 'Ask'}</span></span></button>`;
    }).join('')}
      </div></div>
    `;
    $$('[data-op-q]', body).forEach(btn => {
      btn.addEventListener('click', () => {
        const q = OPERATOR_INTERVIEW.questions.find(i => i.id === btn.dataset.opQ);
        if (q && !sugar.askedOperatorIds.includes(q.id)) {
          sugar.askedOperatorIds.push(q.id);
          sugar.operatorTrust = Math.max(0, Math.min(100, (sugar.operatorTrust ?? 50) + (q.trustDelta || 0)));
          q.tone === 'blame' ? sfx.error() : sfx.clue();
          renderInterview();
        }
      });
    });
  };
  renderInterview();
  $('#dialog-interview').showModal();
}

function openNotesDialog() {
  $('#notes-dialog-body').innerHTML = SIMPLE_GUIDE_NOTES.map(n => `
    <div class="notes-item"><h3>${n.title}</h3><p>${n.body}</p></div>
  `).join('');
  $('#dialog-notes').showModal();
}

function collectEvidence(evId, silent = false) {
  if (!sugar.collectedEvidence.includes(evId)) {
    sugar.collectedEvidence.push(evId);
    updateHUD();
    if (!silent) { sfx.clue(); toast(`Added to notebook: ${EVIDENCE[evId].title}`); }
  }
}

/* ============ LEVEL 2: SUGAR MILL SCREENS ============ */
function renderBriefing() {
  const askedHTML = sugar.askedBriefingIds.map(id => {
    const q = BRIEFING.questions.find(i => i.id === id);
    return `<div class="speech-bubble is-q">${q.prompt}</div><div class="speech-bubble is-a">${q.answer}</div>`;
  }).join('');
  $('#briefing-log').innerHTML = BRIEFING.opening.map(p => `<div class="speech-bubble">${p}</div>`).join('') + askedHTML;
  $('#briefing-questions').innerHTML = BRIEFING.questions.map(q => {
    const asked = sugar.askedBriefingIds.includes(q.id);
    return `<button type="button" class="q-btn" data-brief-q="${q.id}" ${asked ? 'disabled' : ''}><span>${q.prompt}</span><span class="q-mark">${asked ? 'Noted' : 'Ask'}</span></button>`;
  }).join('');
  $$('[data-brief-q]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!sugar.askedBriefingIds.includes(btn.dataset.briefQ)) {
        sugar.askedBriefingIds.push(btn.dataset.briefQ);
        sfx.clue(); renderBriefing();
      }
    });
  });
  const strip = $('#briefing-notes-strip');
  strip.hidden = sugar.askedBriefingIds.length === 0;
  $('#briefing-hints-list').innerHTML = sugar.askedBriefingIds.map(id => `<li>${BRIEFING.questions.find(i => i.id === id).hint}</li>`).join('');
}

function renderSite() {
  const found = HOTSPOTS.filter(h => sugar.collectedEvidence.includes(h.evidenceId)).length;
  $('#site-progress').textContent = `${found} / ${HOTSPOTS.length} found`;
  $('#hotspot-layer').innerHTML = HOTSPOTS.map((hs, i) => {
    const done = sugar.collectedEvidence.includes(hs.evidenceId);
    const lead = hs.avatar ? `<img src="${hs.avatar}" alt="" class="hs-avatar">` : `<span class="hs-dot">${done ? '✓' : i + 1}</span>`;
    return `<button type="button" class="hotspot-btn ${done ? 'is-collected' : ''}" style="left:${hs.x}%; top:${hs.y}%;" data-hotspot="${hs.id}" aria-label="${hs.label}">${lead}<span class="hotspot-label">${hs.label}</span></button>`;
  }).join('');
  $$('[data-hotspot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const hs = HOTSPOTS.find(h => h.id === btn.dataset.hotspot);
      if (hs.isInterview) {
        collectEvidence(hs.evidenceId);
        renderSite();
        openInterviewDialog();
      } else {
        openEvidenceDialog(hs.evidenceId);
      }
    });
  });
  $('#site-tray').innerHTML = HOTSPOTS.map(hs => {
    const owned = sugar.collectedEvidence.includes(hs.evidenceId);
    const ev = EVIDENCE[hs.evidenceId];
    if (!owned) return `<div class="tray-card is-empty" aria-hidden="true"><span class="tray-icon">${renderEvidenceIcon(ev.icon)}</span><span><span class="tray-title">Not checked</span><span class="tray-sub">${hs.shortTag}</span></span></div>`;
    return `<button type="button" class="tray-card" data-open-ev="${ev.id}"><span class="tray-icon">${renderEvidenceIcon(ev.icon)}</span><span><span class="tray-title">${ev.title}</span><span class="tray-sub">${ev.category}</span></span></button>`;
  }).join('');
  $$('[data-open-ev]').forEach(b => b.addEventListener('click', () => openEvidenceDialog(b.dataset.openEv)));
}

function renderLab() {
  const disc = sugar.discountFactor;
  $('#lab-discount-note').innerHTML = disc < 1
    ? `🧪 <strong>Team Lab Saver active!</strong> 20% discount on every test.`
    : `All 4 checks cost ₹12,000 (11 hrs), so choose smartly. Start with the <strong>Magnifying Glass</strong>!`;

  $('#lab-budget-text').textContent = `${formatINR(sugar.budgetLeft)} / ${formatINR(CASE_CONFIG.budgetTotal)}`;
  $('#lab-time-text').textContent = `${sugar.timeLeft} / ${CASE_CONFIG.timeTotal} hrs`;
  $('#lab-budget-bar').style.width = `${(sugar.budgetLeft / CASE_CONFIG.budgetTotal) * 100}%`;
  $('#lab-time-bar').style.width = `${(sugar.timeLeft / CASE_CONFIG.timeTotal) * 100}%`;

  $('#lab-cards').innerHTML = LAB_TESTS.map(t => {
    const price = Math.round(t.cost * disc);
    const done = sugar.completedTests.includes(t.id);
    const active = sugar.activeTestId === t.id;
    const can = sugar.budgetLeft >= price && sugar.timeLeft >= t.hours;
    return `<article class="lab-card ${done ? 'is-done' : ''} ${active ? 'is-selected' : ''}">
      <span class="lab-tip">${done ? 'Done ✓' : t.tip}</span>
      <h3>${t.name}</h3>
      <p class="lab-sub">${t.subtitle}</p>
      <p class="lab-blurb">${t.blurb}</p>
      <div class="lab-price">${done ? 'Paid' : `${formatINR(price)} · ${t.hours} hrs`}</div>
      <button type="button" class="${done ? 'btn-secondary' : 'btn-primary'}" data-run-test="${t.id}" ${!done && !can ? 'disabled' : ''}>
        ${done ? (active ? 'Open below' : 'Open again') : can ? 'Run check' : 'Over budget'}
      </button>
    </article>`;
  }).join('');

  $$('[data-run-test]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = LAB_TESTS.find(x => x.id === btn.dataset.runTest);
      const price = Math.round(t.cost * disc);
      if (!sugar.completedTests.includes(t.id)) {
        if (sugar.budgetLeft < price || sugar.timeLeft < t.hours) { sfx.error(); toast('Not enough money or time left.'); return; }
        sugar.budgetLeft -= price;
        sugar.timeLeft -= t.hours;
        sugar.completedTests.push(t.id);
        collectEvidence(t.evidenceId, true);
        sfx.clue();
        toast(`${t.name} ready — clue added to board.`);
      }
      sugar.activeTestId = t.id;
      renderLab(); updateHUD();
      $('#lab-bench').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
  renderActiveBench();
}

function renderActiveBench() {
  const bench = $('#lab-bench');
  const t = LAB_TESTS.find(x => x.id === sugar.activeTestId);
  if (!t) { bench.hidden = true; return; }
  bench.hidden = false;
  $('#bench-kicker').textContent = t.subtitle;
  $('#bench-title').textContent = t.name;
  const body = $('#bench-body');

  if (t.id === 'test-visual') {
    body.innerHTML = buildVisualLabHTML(sugar.visualTagged, sugar.visualSlidePct, sugar.visualHintShown ? 1 : 0);
    $$('[data-fracture-pin]', body).forEach(pin => {
      pin.addEventListener('click', () => { sugar.visualTagged[pin.dataset.fracturePin] = true; sfx.clue(); renderActiveBench(); });
    });
    const slider = $('#fillet-overlay-slider', body);
    slider.addEventListener('input', () => {
      sugar.visualSlidePct = Number(slider.value);
      $('#fillet-slide-wrap', body).innerHTML = buildFilletSlideSVG(sugar.visualSlidePct);
      const aligned = sugar.visualSlidePct >= 75;
      const note = $('#fillet-verdict-note', body);
      note.className = `note-strip ${aligned ? 'is-bad' : ''}`;
      note.innerHTML = aligned ? '<strong>Aha! Spotted it!</strong> Real corner is razor-sharp while the blueprint asked for a smooth round curve!' : 'Slide right until both corners stack together.';
    });
    $('#btn-visual-hint', body).addEventListener('click', () => { sugar.visualHintShown = true; sfx.click(); renderActiveBench(); });
  } else if (t.id === 'test-stress') {
    body.innerHTML = buildStressLabHTML(sugar.sliderRadiusMm, sugar.showTechMath);
    const slider = $('#fillet-radius-slider', body);
    slider.addEventListener('input', () => { sugar.sliderRadiusMm = parseFloat(slider.value); updateStressLive(); });
    $$('[data-set-radius]', body).forEach(btn => btn.addEventListener('click', () => { sugar.sliderRadiusMm = parseFloat(btn.dataset.setRadius); sfx.click(); renderActiveBench(); }));
    $('#toggle-tech-math', body).addEventListener('click', () => { sugar.showTechMath = !sugar.showTechMath; sfx.click(); renderActiveBench(); });
  } else if (t.id === 'test-hardness') {
    body.innerHTML = buildHardnessLabHTML(sugar.hrcTested);
    $$('[data-hrc-point]', body).forEach(btn => btn.addEventListener('click', () => { sugar.hrcTested[btn.dataset.hrcPoint] = true; sfx.clue(); renderActiveBench(); }));
  } else if (t.id === 'test-sem') {
    body.innerHTML = buildSEMLabHTML(sugar.semZone);
    $$('[data-sem-zone]', body).forEach(btn => btn.addEventListener('click', () => { sugar.semZone = btn.dataset.semZone; sfx.click(); renderActiveBench(); }));
  }
}

function updateStressLive() {
  const r = sugar.sliderRadiusMm;
  const { nominalStressMPa, enduranceLimitMPa } = CASE_CONFIG.shaftSpecs;
  const { kt, kf, q, sigmaMax, sigmaFatigue } = computeFatigueStress(r);
  const isSafe = sigmaFatigue <= enduranceLimitMPa;
  const lifeCycles = estimateFatigueLifeCycles(sigmaFatigue);
  const mood = isSafe ? 'SAFE FOR YEARS' : sigmaFatigue > 250 ? 'SNAPS IN ~2 WEEKS' : 'STILL RISKY';
  const moodDesc = isSafe ? 'Force spreads smoothly around the curved edge.' : sigmaFatigue > 250 ? 'Like tearing a biscuit packet at the little cut!' : 'Still a bit too sharp for nonstop spinning.';
  $('#corner-visual-slot').innerHTML = buildCornerForceSVG(r, isSafe);
  const st = $('#stress-verdict-stamp');
  st.textContent = mood; st.className = `ink-stamp ${isSafe ? 'is-ok' : 'is-bad'}`;
  $('#stress-mult-line').innerHTML = `Force packed into the corner: <strong>${kt.toFixed(1)}× stronger</strong>`;
  $('#stress-plain-desc').textContent = moodDesc;
  $('#stress-bar-label').textContent = isSafe ? 'Safe' : 'Too high!';
  const fill = $('#stress-danger-fill');
  fill.style.width = `${Math.min(100, Math.round((sigmaFatigue / 320) * 100))}%`;
  fill.className = `danger-fill ${isSafe ? 'ok' : 'bad'}`;
  $('#tech-math-box').innerHTML = `<p class="mono" style="margin:0;">Sharpness push: ${kt.toFixed(2)}× · ${isSafe ? 'Lasts years (safe!)' : `Cracks in ~${(lifeCycles / 1e6).toFixed(2)}M turns (actual was 1.21M turns)`}</p>`;
  $$('[data-set-radius]').forEach(btn => btn.classList.toggle('is-active', Math.abs(r - parseFloat(btn.dataset.setRadius)) < 0.05));
}

function assignCard(evId, slot) {
  if (!evId || !sugar.board[slot]) return;
  for (const k of ['root', 'mechanism', 'failure']) sugar.board[k] = sugar.board[k].filter(id => id !== evId);
  sugar.board[slot].push(evId);
  sugar.selectedCardId = null;
  EVIDENCE[evId].boardSlot === slot ? sfx.clue() : sfx.click();
  renderBoard();
}

function unassignCard(evId) {
  for (const k of ['root', 'mechanism', 'failure']) sugar.board[k] = sugar.board[k].filter(id => id !== evId);
  sfx.click(); renderBoard();
}

function renderBoard() {
  const placed = new Set([...sugar.board.root, ...sugar.board.mechanism, ...sugar.board.failure]);
  const pool = sugar.collectedEvidence.filter(id => !placed.has(id));
  $('#pool-count').textContent = String(pool.length);
  const poolEl = $('#board-pool-list');
  poolEl.innerHTML = sugar.collectedEvidence.length === 0
    ? `<div class="slot-empty">No clues yet — check the mill first!</div>`
    : pool.length === 0
      ? `<div class="slot-empty">All clues placed!</div>`
      : pool.map(id => {
        const ev = EVIDENCE[id];
        return `<button type="button" class="ev-pin-card ${sugar.selectedCardId === id ? 'is-selected' : ''}" draggable="true" data-card-id="${id}">
            <span class="ev-pin-card-head"><span class="ev-pin-cat">${ev.category}</span></span>
            <span class="ev-pin-title">${ev.title}</span>
            <span class="ev-pin-sum">${ev.summary}</span>
          </button>`;
      }).join('');
  $$('.ev-pin-card[data-card-id]', poolEl).forEach(card => {
    card.addEventListener('click', () => { sugar.selectedCardId = sugar.selectedCardId === card.dataset.cardId ? null : card.dataset.cardId; sfx.click(); renderBoard(); });
    card.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', card.dataset.cardId); sugar.selectedCardId = card.dataset.cardId; });
  });
  for (const slot of ['root', 'mechanism', 'failure']) {
    const drop = $(`#slot-${slot}`);
    const ids = sugar.board[slot];
    drop.innerHTML = ids.length === 0 ? `<div class="slot-empty">Drop or pin clues here</div>` : ids.map(id => {
      const ev = EVIDENCE[id];
      const ok = ev.boardSlot === slot;
      return `<div class="ev-pin-card ${ok ? 'fit-good' : 'fit-check'}" draggable="true" data-card-id="${id}">
        <div class="ev-pin-card-head"><span class="ev-pin-cat">${ev.category}</span><button type="button" class="ev-remove-btn" data-remove-card="${id}" aria-label="Remove">✕</button></div>
        <span class="ev-pin-title">${ev.title}</span>
        <span class="ev-fit-note">${ok ? '✓ Nice fit!' : ev.boardSlot === 'red-herring' ? 'Side note — steel was fine.' : 'Try another step?'}</span>
      </div>`;
    }).join('');
    $(`[data-assign-slot="${slot}"]`).hidden = !sugar.selectedCardId;
  }
  $$('[data-remove-card]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); unassignCard(b.dataset.removeCard); }));
  $$('[data-assign-slot]').forEach(b => { b.onclick = () => assignCard(sugar.selectedCardId, b.dataset.assignSlot); });
  $$('.chain-slot').forEach(col => {
    col.ondragover = e => { e.preventDefault(); col.classList.add('is-drag-over'); };
    col.ondragleave = () => col.classList.remove('is-drag-over');
    col.ondrop = e => { e.preventDefault(); col.classList.remove('is-drag-over'); assignCard(e.dataTransfer.getData('text/plain') || sugar.selectedCardId, col.dataset.slot); };
  });
  $('#selected-card-hint').textContent = sugar.selectedCardId ? `Selected “${EVIDENCE[sugar.selectedCardId].title}” — tap “Pin here”.` : 'Tap a card below, then choose a column.';
}

function renderReport() {
  const fillRadios = (id, name, opts, cur) => {
    $(id).innerHTML = opts.map(o => `<label class="option-card"><input type="radio" name="${name}" value="${o.value}" ${cur === o.value ? 'checked' : ''} required><span><span class="option-title">${o.label}</span><span class="option-desc">${o.desc}</span></span></label>`).join('');
    $$(`input[name="${name}"]`).forEach(el => el.addEventListener('change', () => { sugar.reportDraft[name] = el.value; }));
  };
  fillRadios('#cause-options', 'cause', REPORT_OPTIONS.cause, sugar.reportDraft.cause);
  fillRadios('#party-options', 'party', REPORT_OPTIONS.party, sugar.reportDraft.party);
  fillRadios('#fix-options', 'fix', REPORT_OPTIONS.fix, sugar.reportDraft.fix);
  $('#evidence-citations').innerHTML = Object.values(EVIDENCE).map(ev => {
    const owned = sugar.collectedEvidence.includes(ev.id);
    const checked = owned && sugar.reportDraft.citations.includes(ev.id);
    return `<label class="option-card ${owned ? '' : 'is-disabled'}"><input type="checkbox" name="citations" value="${ev.id}" ${checked ? 'checked' : ''} ${owned ? '' : 'disabled'}><span><span class="option-title">${ev.title}</span><span class="option-desc">${owned ? ev.source : 'Not found yet'}</span></span></label>`;
  }).join('');
  $$('input[name="citations"]').forEach(cb => cb.addEventListener('change', () => { sugar.reportDraft.citations = $$('input[name="citations"]:checked').map(el => el.value); }));
  $$('input[name="confidence"]').forEach(r => {
    r.checked = r.value === (sugar.reportDraft.confidence || 'medium');
    r.addEventListener('change', () => { sugar.reportDraft.confidence = r.value; });
  });
  $('#report-notes').value = sugar.reportDraft.notes;
  $('#report-notes').oninput = e => { sugar.reportDraft.notes = e.target.value; };
}

function handleReportSubmit(e) {
  e.preventDefault();
  const { cause, party, fix, citations } = sugar.reportDraft;
  const errs = [];
  if (!cause) errs.push('Pick what really broke the rod.');
  if (!party) errs.push('Pick whose mistake it was.');
  if (!fix) errs.push('Pick how to fix it.');
  if (citations.length < 2) errs.push('Tick at least 2 clues to prove your answer.');
  const box = $('#form-error-summary');
  if (errs.length > 0) {
    sfx.error(); box.hidden = false;
    box.innerHTML = `<strong>Almost there:</strong><ul style="margin:0.3rem 0 0; padding-left:1.2rem;">${errs.map(x => `<li>${x}</li>`).join('')}</ul>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  box.hidden = true;
  const cOk = cause === 'fatigue-stress-conc';
  const pOk = party === 'workshop-and-owner';
  const fOk = fix === 'refillet-and-qc';
  let outcomeKey = 'other';
  if (cOk && pOk && fOk) outcomeKey = 'correct';
  else if (cause === 'operator-overload' || party === 'night-operator') outcomeKey = 'overload';
  else if (cause === 'bad-heat-treatment' || party === 'steel-supplier' || fix === 'harder-steel') outcomeKey = 'material';

  let accuracy = (cOk ? 35 : 0) + (pOk ? 20 : 0) + (fOk ? 25 : 0) + Math.min(12, citations.filter(id => ['ev-visual', 'ev-drawing', 'ev-jobcard', 'ev-stress', 'ev-sem', 'ev-logbook'].includes(id)).length * 4);
  if (sugar.board.root.some(id => ['ev-drawing', 'ev-jobcard', 'ev-logbook'].includes(id)) && sugar.board.mechanism.some(id => ['ev-visual', 'ev-stress', 'ev-sem', 'ev-fracture-sample'].includes(id))) accuracy += 8;
  accuracy = Math.min(100, accuracy);
  const spent = CASE_CONFIG.budgetTotal - sugar.budgetLeft;
  const costScore = Math.max(25, Math.min(100, 100 - Math.round((spent / CASE_CONFIG.budgetTotal) * 35) + (sugar.completedTests.includes('test-visual') ? 5 : 0)));
  let fairness = party === 'night-operator' || cause === 'operator-overload' ? 10 : 100;
  if (fairness === 100 && !sugar.collectedEvidence.includes('ev-operator')) fairness -= 20;
  if (fairness === 100 && !sugar.collectedEvidence.includes('ev-ammeter')) fairness -= 20;

  let rewards = null;
  let stars = 0;
  let confResult = null;
  const conf = sugar.reportDraft.confidence || 'medium';
  if (outcomeKey === 'correct') {
    stars = accuracy >= 88 && fairness >= 80 ? 3 : accuracy >= 70 ? 2 : 1;
    rewards = awardLevelRewards({
      levelId: 2,
      stars,
      score: Math.round((accuracy + costScore + fairness) / 3),
      bonusCoins: sugar.budgetLeft >= 4000 ? 200 : 0,
      extraBadgeId: sugar.budgetLeft >= 4000 ? 'badge-saver' : null,
      confidence: conf,
    });
    confResult = { confidence: conf, applied: rewards.confBonus, xpAfter: me().xp };
    sfx.win();
  } else {
    confResult = applyConfidenceAdjustment(conf, false);
    sfx.error();
  }

  sugar.submittedResult = { outcomeKey, accuracy, costScore, fairness, spent, rewards, stars, confResult };
  goToScreen('consequence');
}

function renderConsequence() {
  const res = sugar.submittedResult;
  if (!res) { goToScreen('report'); return; }
  const out = OUTCOMES[res.outcomeKey];
  const cls = n => n >= 80 ? 'sc-good' : n >= 55 ? 'sc-mid' : 'sc-bad';
  $('#consequence-content').innerHTML = `
    <div class="outcome-head">
      <span class="ink-stamp ${out.tone === 'success' ? 'is-ok' : 'is-bad'}">${out.stamp}</span>
      <h2 id="consequence-heading" tabindex="-1">${out.headline}</h2>
      <p>${out.summary}</p>
      ${res.confResult ? `<span class="conf-pill ${res.confResult.applied < 0 ? 'is-penalty' : res.confResult.applied > 0 ? 'is-bonus' : ''}">${t(res.rewards ? 'conf.pillWin' : 'conf.pillLose', { level: t(`conf.${res.confResult.confidence}`), delta: res.confResult.applied > 0 ? `+${res.confResult.applied}` : res.confResult.applied, total: res.confResult.xpAfter })}</span>` : ''}
    </div>
    ${buildRedHerringHTML(Object.values(EVIDENCE))}
    ${buildCaseRecapHTML(2, Object.values(EVIDENCE).filter(ev => !sugar.collectedEvidence.includes(ev.id)))}
    ${res.rewards ? `
      <div class="reward-banner">
        <h3>🎉 Level 2 Rewards (${'⭐'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)})</h3>
        <div class="reward-pills">
          <span class="reward-pill">🪙 +${res.rewards.coinsEarned} Coins</span>
          <span class="reward-pill">⚡ +${res.rewards.xpEarned} XP</span>
          ${res.rewards.hintsEarned ? `<span class="reward-pill">💡 +${res.rewards.hintsEarned} Hints</span>` : ''}
        </div>
        ${res.rewards.newBadges.map(b => `<div class="reward-badge-pop">${b.icon} Badge Unlocked: ${b.title}!</div>`).join('')}
        ${res.rewards.unlockedNext ? `<p style="margin:0.65rem 0 0; font-weight:600;">🔓 Unlocked Level 3: ${res.rewards.unlockedNext.title}!</p>` : ''}
      </div>
    ` : ''}
    <div class="score-trio">
      <div class="score-box"><div class="score-num ${cls(res.accuracy)}">${res.accuracy}</div><span class="score-title">Right Answer</span></div>
      <div class="score-box"><div class="score-num ${cls(res.costScore)}">${res.costScore}</div><span class="score-title">Money Saved</span><span class="score-sub">Spent ${formatINR(res.spent)}</span></div>
      <div class="score-box"><div class="score-num ${cls(res.fairness)}">${res.fairness}</div><span class="score-title">Fairness</span></div>
    </div>
    <ul class="epilogue-list">${out.epilogue.map(l => `<li>${l}</li>`).join('')}</ul>
    <div class="sticky-note">${out.paperNote}</div>
    <div class="outcome-actions">
      ${res.outcomeKey === 'correct' ? `<button type="button" class="btn-primary" id="btn-go-l3">Play Level 3 →</button>` : ''}
      <button type="button" class="btn-secondary" data-go="leaderboard">🏆 Leaderboard</button>
      <button type="button" class="btn-secondary" data-go="levels">All Levels</button>
      <button type="button" class="btn-secondary" id="btn-replay-l2">Replay Sugar Mill</button>
    </div>`;
  const l3 = $('#btn-go-l3');
  if (l3) l3.addEventListener('click', () => launchLevel(3));
  wireCaseRecap($('#consequence-content'), 2);
  $('#btn-replay-l2').addEventListener('click', () => { sugar = makeSugarState(); goToScreen('briefing'); });
  $$('[data-go]', $('#consequence-content')).forEach(b => b.addEventListener('click', () => goToScreen(b.dataset.go)));
}

/* ============ BOOTSTRAP ============ */
function init() {
  setLang(store.lang || 'en');
  setupDialogFallbacks();
  $('#cover-player-name').value = store.activePlayer === 'Player 1' ? '' : store.activePlayer;

  $('#btn-start').addEventListener('click', () => {
    const typed = $('#cover-player-name').value.trim();
    if (typed) {
      if (!store.profiles[typed]) store.profiles[typed] = makeProfile(typed);
      store.activePlayer = typed;
      saveStore();
    }
    goToScreen('levels');
  });
  $('#btn-cover-team').addEventListener('click', openTeamDialog);
  $('#btn-levels-team').addEventListener('click', openTeamDialog);
  $('#btn-team-open').addEventListener('click', openTeamDialog);
  $('#btn-notebook').addEventListener('click', openNotebookDialog);
  $('#btn-lang-toggle').addEventListener('click', toggleLanguage);
  $('#btn-title-notes').addEventListener('click', openNotesDialog);
  $('#btn-notes').addEventListener('click', openNotesDialog);
  $('#btn-switch-player').addEventListener('click', openPlayerDialog);
  $('#hud-coins').addEventListener('click', buyHintWithMoney);
  $('#btn-sound').addEventListener('click', e => { soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', String(soundOn)); });
  $('#btn-next-turn').addEventListener('click', () => {
    if (!store.team) return;
    store.team.turnIdx = (store.team.turnIdx + 1) % store.team.members.length;
    saveStore(); updateTeamBar(); sfx.click();
    toast(`Now it's ${store.team.members[store.team.turnIdx].name}'s turn!`);
  });
  $('#btn-team-notes').addEventListener('click', openTeamNotesDialog);
  $('#tab-solo').addEventListener('click', () => { lbTab = 'solo'; sfx.click(); renderLeaderboard(); });
  $('#tab-team').addEventListener('click', () => { lbTab = 'team'; sfx.click(); renderLeaderboard(); });
  $('#btn-board-hint').addEventListener('click', () => {
    const box = $('#board-hint-box');
    box.hidden = false;
    box.textContent = BOARD_HINTS[sugar.boardHintIdx % BOARD_HINTS.length];
    sugar.boardHintIdx += 1;
    sfx.click();
  });

  $$('#phase-nav .step-btn, #main-nav .step-btn').forEach(b => b.addEventListener('click', () => goToScreen(b.dataset.screen)));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => goToScreen(b.dataset.go)));
  $('#report-form').addEventListener('submit', handleReportSubmit);
  goToScreen('title');
}

init();

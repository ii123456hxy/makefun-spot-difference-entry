// Twin Postcards: game state, input, timer and rendering.
// Two canvases show the same procedural postcard; the twin has a handful of
// differences switched on (see levels.js / scenes.js). Click either panel on
// a difference to mark it. Find them all before the timer runs out.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { paintScene } from './scenes.js';
import { playFound, playWrong, playHint, playComplete, playTimeout } from './audio.js';

const WRONG_PENALTY_SECONDS = 5;
const HINT_PENALTY_SECONDS = 15;

const els = {
  levelName: document.getElementById('level-name'),
  counter: document.getElementById('counter'),
  dots: document.getElementById('dots'),
  timerText: document.getElementById('timer-text'),
  timerBar: document.getElementById('timer-bar'),
  mistakes: document.getElementById('mistakes'),
  hintBtn: document.getElementById('hint-btn'),
  restartBtn: document.getElementById('restart-btn'),
  levelBtns: [...document.querySelectorAll('.level-btn')],
  panels: [document.getElementById('panel-left'), document.getElementById('panel-right')],
  wraps: [document.getElementById('wrap-left'), document.getElementById('wrap-right')],
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayStars: document.getElementById('overlay-stars'),
  overlayDetail: document.getElementById('overlay-detail'),
  overlayBtn: document.getElementById('overlay-btn'),
  status: document.getElementById('status'),
};
const contexts = els.panels.map((canvas) => canvas.getContext('2d'));

const state = {
  levelIndex: 0,
  found: new Map(), // difference id -> timestamp found (for the pop animation)
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  playing: false,
  frozen: false, // demo/screenshot mode: timer held still
  combo: 0,
  hintTarget: null, // { x, y, until }
  wrongMarks: [], // { x, y, panel, at }
  totalScore: 0,
  starsByLevel: [0, 0, 0],
  lastTick: null,
};

function level() {
  return LEVELS[state.levelIndex];
}

function announce(message) {
  els.status.textContent = message;
}

/* ---------- level flow ---------- */

function startLevel(index, options = {}) {
  state.levelIndex = index;
  state.found = new Map();
  state.mistakes = options.mistakes ?? 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.timeLeft = options.timeLeft ?? level().timeSeconds;
  state.playing = true;
  state.combo = 0;
  state.hintTarget = null;
  state.wrongMarks = [];
  els.overlay.hidden = true;
  els.levelBtns.forEach((btn, i) => btn.classList.toggle('active', i === index));
  buildDots();
  updateHud();
  announce(`${level().name}: find ${level().differences.length} differences.`);
}

function buildDots() {
  els.dots.innerHTML = '';
  for (const diff of level().differences) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.dataset.id = diff.id;
    els.dots.appendChild(dot);
  }
}

function finishLevel(won) {
  state.playing = false;
  const total = level().differences.length;
  const foundCount = state.found.size;
  if (won) {
    playComplete();
    const timeBonus = Math.round(state.timeLeft) * 10;
    const score = foundCount * 100 + timeBonus - state.mistakes * 25 - state.hintsUsed * 40;
    state.totalScore += Math.max(score, foundCount * 100);
    let stars = 1;
    if (state.mistakes <= 3 && state.hintsUsed <= 1) stars = 2;
    if (state.mistakes === 0 && state.hintsUsed === 0 && state.timeLeft > level().timeSeconds * 0.3) stars = 3;
    state.starsByLevel[state.levelIndex] = Math.max(state.starsByLevel[state.levelIndex], stars);
    const isLast = state.levelIndex === LEVELS.length - 1;
    els.overlayTitle.textContent = isLast ? 'All postcards complete!' : 'Postcard complete!';
    els.overlayStars.textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
    els.overlayDetail.textContent = isLast
      ? `Total score ${state.totalScore} · ${state.starsByLevel.reduce((a, b) => a + b, 0)} of 9 stars`
      : `${foundCount} of ${total} found · ${formatTime(state.timeLeft)} to spare · score ${state.totalScore}`;
    els.overlayBtn.textContent = isLast ? 'Play again' : 'Next postcard';
    announce(`Level complete. ${stars} stars.`);
  } else {
    playTimeout();
    els.overlayTitle.textContent = 'Time up!';
    els.overlayStars.textContent = '☆☆☆';
    els.overlayDetail.textContent =
      `You found ${foundCount} of ${total}. ${total - foundCount} ` +
      `${total - foundCount === 1 ? 'difference is' : 'differences are'} still hiding.`;
    els.overlayBtn.textContent = 'Try again';
    announce('Time up.');
  }
  els.overlay.hidden = false;
}

/* ---------- HUD ---------- */

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const total = level().differences.length;
  const foundCount = state.found.size;
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${level().name}`;
  els.counter.textContent = `${foundCount} of ${total} found · ${total - foundCount} remain`;
  els.timerText.textContent = formatTime(state.timeLeft);
  const fraction = Math.max(0, state.timeLeft / level().timeSeconds);
  els.timerBar.style.width = `${fraction * 100}%`;
  els.timerBar.classList.toggle('low', state.timeLeft <= 30);
  els.mistakes.textContent = `Mistakes ${state.mistakes}`;
  els.hintBtn.textContent = `Hint · ${state.hintsLeft}`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.playing;
  for (const dot of els.dots.children) {
    dot.classList.toggle('found', state.found.has(dot.dataset.id));
  }
}

/* ---------- input ---------- */

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

function onPanelClick(event, panelIndex) {
  if (!state.playing) return;
  const { x, y } = panelPoint(event, els.panels[panelIndex]);
  // Nearest unfound difference within its click radius wins.
  let best = null;
  let bestDistance = Infinity;
  for (const diff of level().differences) {
    if (state.found.has(diff.id)) continue;
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  if (best) {
    state.found.set(best.id, performance.now());
    state.combo += 1;
    if (state.hintTarget && state.hintTarget.id === best.id) state.hintTarget = null;
    playFound(state.combo);
    announce(`Found: ${best.label}. ${level().differences.length - state.found.size} remain.`);
    updateHud();
    if (state.found.size === level().differences.length) finishLevel(true);
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SECONDS);
    state.wrongMarks.push({ x, y, panel: panelIndex, at: performance.now() });
    playWrong();
    const wrap = els.wraps[panelIndex];
    wrap.classList.remove('shake');
    void wrap.offsetWidth; // restart the shake animation
    wrap.classList.add('shake');
    announce(`Not a difference. Minus ${WRONG_PENALTY_SECONDS} seconds.`);
    updateHud();
    if (state.timeLeft <= 0) finishLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const remaining = level().differences.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.timeLeft = Math.max(0, state.timeLeft - HINT_PENALTY_SECONDS);
  state.hintTarget = { id: target.id, x: target.x, y: target.y, until: performance.now() + 2600 };
  playHint();
  announce('Hint: look inside the pulsing ring.');
  updateHud();
  if (state.timeLeft <= 0) finishLevel(false);
}

els.panels.forEach((canvas, i) => canvas.addEventListener('pointerdown', (e) => onPanelClick(e, i)));
els.hintBtn.addEventListener('click', useHint);
els.restartBtn.addEventListener('click', () => startLevel(state.levelIndex));
els.levelBtns.forEach((btn) => btn.addEventListener('click', () => startLevel(Number(btn.dataset.level))));
els.overlayBtn.addEventListener('click', () => {
  const won = state.found.size === level().differences.length;
  if (won && state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
  else if (won) startLevel(0);
  else startLevel(state.levelIndex);
});
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'r') startLevel(state.levelIndex);
  else if (key >= '1' && key <= '3') startLevel(Number(key) - 1);
});

/* ---------- rendering ---------- */

function drawMarkers(ctx, now) {
  for (const diff of level().differences) {
    const foundAt = state.found.get(diff.id);
    if (foundAt === undefined) continue;
    // Pop-in: the ring overshoots then settles.
    const age = Math.min(1, (now - foundAt) / 380);
    const scale = 1 + Math.sin(age * Math.PI) * 0.45 * (1 - age * 0.4);
    const radius = 27 * scale;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ff5d47';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    // Little tick badge at the ring's top right.
    const bx = diff.x + radius * 0.72;
    const by = diff.y - radius * 0.72;
    ctx.fillStyle = '#2fae5f';
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by);
    ctx.lineTo(bx - 1.2, by + 3.6);
    ctx.lineTo(bx + 4.8, by - 3.8);
    ctx.stroke();
  }
}

function drawHintPulse(ctx, now) {
  if (!state.hintTarget || now > state.hintTarget.until) return;
  const { x, y } = state.hintTarget;
  const phase = (now % 900) / 900;
  for (const offset of [0, 0.5]) {
    const p = (phase + offset) % 1;
    ctx.strokeStyle = `rgba(255, 179, 64, ${0.95 * (1 - p)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 16 + p * 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWrongMarks(ctx, panelIndex, now) {
  state.wrongMarks = state.wrongMarks.filter((mark) => now - mark.at < 700);
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    const alpha = 1 - (now - mark.at) / 700;
    ctx.strokeStyle = `rgba(224, 72, 62, ${alpha})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r);
    ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r);
    ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
  }
}

function render(now) {
  const allDiffs = new Set(level().differences.map((d) => d.id));
  paintScene(contexts[0], level().id, new Set());
  paintScene(contexts[1], level().id, allDiffs);
  for (let i = 0; i < 2; i++) {
    drawHintPulse(contexts[i], now);
    drawMarkers(contexts[i], now);
    drawWrongMarks(contexts[i], i, now);
  }
}

function frame(now) {
  if (state.lastTick === null) state.lastTick = now;
  const elapsed = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.playing && !state.frozen && !document.hidden) {
    state.timeLeft -= elapsed;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      finishLevel(false);
    } else {
      updateHud();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

/* ---------- demo mode for screenshots (?shot=1..4) ---------- */
// Freezes the timer and pre-marks some finds so a still image shows the game
// mid-play: rings on found differences, several still hiding, HUD live.

function applyShotMode(shot) {
  state.frozen = true;
  const now = performance.now() - 1000; // markers fully settled
  if (shot === '1') {
    startLevel(0, { timeLeft: 132, mistakes: 1 });
    for (const id of ['bird-missing', 'buoy-colour', 'house-window-lit']) state.found.set(id, now);
  } else if (shot === '2') {
    startLevel(1, { timeLeft: 154, mistakes: 0 });
    for (const id of ['moon-crescent', 'scarf-colour']) state.found.set(id, now);
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    const target = level().differences.find((d) => d.id === 'rabbit-missing');
    state.hintTarget = { id: target.id, x: target.x, y: target.y, until: performance.now() + 60000 };
  } else if (shot === '3') {
    startLevel(2, { timeLeft: 187, mistakes: 2 });
    for (const id of ['cat-missing', 'bulb-missing', 'lantern-colour', 'awning-colour']) state.found.set(id, now);
  } else if (shot === '4') {
    startLevel(0, { timeLeft: 96, mistakes: 1 });
    for (const diff of level().differences) state.found.set(diff.id, now);
    finishLevel(true);
  }
  updateHud();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotMode(shot);
else startLevel(0);
requestAnimationFrame(frame);

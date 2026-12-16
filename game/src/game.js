// game.js — Lantern Lane rules and input: guess, streak, hint, timer, levels, overlays.
// Painting lives in scene.js, level data in levels.js, sound in audio.js.
import { LEVELS, differencesFor, SCENE_W, SCENE_H } from './levels.js';
import { drawScene } from './scene.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = { left: $('canvas-left'), right: $('canvas-right') };
const contexts = { left: canvases.left.getContext('2d'), right: canvases.right.getContext('2d') };

const state = {
  mode: 'menu', // menu | playing | won | lost | finished
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  streak: 1,
  mistakes: 0,
  hintsUsed: 0,
  timeLeft: LEVELS[0].seconds,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  floaters: [],
  cursor: { x: 400, y: 300, side: 'left', visible: false },
  demo: false,
};

const level = () => LEVELS[state.levelIndex];
const diffs = () => differencesFor(level());
const remaining = () => diffs().filter((d) => !state.found.has(d.id));

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function say(text) { $('message').textContent = text; }

function refreshHud() {
  const total = diffs().length;
  const left = total - state.found.size;
  $('level-name').textContent = `${level().name} · ${level().blurb}`;
  $('found-count').textContent = `${state.found.size} / ${total}`;
  $('left-count').textContent = left === 1 ? '1 difference left' : `${left} differences left`;
  $('pips').innerHTML = diffs().map((d) => `<i class="${state.found.has(d.id) ? 'found' : ''}"></i>`).join('');
  $('score').textContent = state.score.toLocaleString('en-US');
  $('clock').textContent = formatClock(state.timeLeft);
  $('clock').classList.toggle('low', state.timeLeft <= 20 && state.mode === 'playing');
  $('streak').textContent = `×${state.streak}`;
  $('mistakes').textContent = `Mistakes ${state.mistakes} · Hints ${state.hintsUsed}`;
  $('timefill').style.width = `${Math.max(0, Math.min(100, (state.timeLeft / level().seconds) * 100))}%`;
  $('hint-btn').disabled = state.mode !== 'playing' || remaining().length === 0;
}

function showOverlay({ kicker, title, text, button, showLevels = false }) {
  $('overlay-kicker').textContent = kicker;
  $('overlay-title').textContent = title;
  $('overlay-text').innerHTML = text;
  $('overlay-btn').textContent = button;
  $('level-list').style.display = showLevels ? '' : 'none';
  $('overlay').hidden = false;
}
function hideOverlay() { $('overlay').hidden = true; }

function buildLevelList() {
  $('level-list').innerHTML = LEVELS.map((l) =>
    `<li><b>${l.name}</b><span>${l.diffs.length} differences · ${formatClock(l.seconds)}</span></li>`).join('');
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.found = new Set();
  state.streak = 1;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.timeLeft = level().seconds;
  state.hintId = null;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  state.mode = 'playing';
  hideOverlay();
  say(`${level().name}: find ${diffs().length} differences. Click either painting.`);
  refreshHud();
  draw(performance.now());
}

function burst(x, y) {
  for (const side of ['left', 'right']) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      state.particles.push({
        side, x, y, vx: Math.cos(a) * (0.7 + (i % 5) * 0.35), vy: Math.sin(a) * (0.7 + (i % 5) * 0.35) - 0.6,
        born: performance.now(), life: 750,
      });
    }
  }
}

function winLevel() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  const slips = state.mistakes + state.hintsUsed;
  const stars = slips <= 1 ? '★★★' : slips <= 3 ? '★★☆' : '★☆☆';
  const last = state.levelIndex === LEVELS.length - 1;
  state.mode = last ? 'finished' : 'won';
  sfx.playWin();
  refreshHud();
  showOverlay({
    kicker: `${level().name} · complete`,
    title: last ? 'Market Master!' : 'Every lantern found',
    text: `<span style="font-size:30px;color:#ffd98a">${stars}</span><br>` +
      `All ${diffs().length} differences found with ${formatClock(state.timeLeft)} to spare.<br>` +
      `Time bonus <b>+${bonus}</b> · Score <b>${state.score.toLocaleString('en-US')}</b>` +
      (last ? '<br>You cleared all four market nights.' : ''),
    button: last ? 'Play again from Night 1' : `Next: ${LEVELS[state.levelIndex + 1].short}`,
  });
  say(last ? 'All four nights cleared. The market glows for you.' : 'Level complete — on to the next night.');
}

function loseLevel() {
  state.mode = 'lost';
  state.score = state.levelStartScore;
  sfx.playLose();
  refreshHud();
  showOverlay({
    kicker: `${level().name} · lanterns dimmed`,
    title: 'Out of time',
    text: `${remaining().length} difference${remaining().length === 1 ? '' : 's'} stayed hidden. ` +
      'The stallholders will relight the lane — try the same night again.',
    button: 'Retry this night',
  });
  say('Out of time. Retry the night with fresh lanterns.');
}

export function guess(x, y, side = 'left') {
  if (state.mode !== 'playing') return { result: 'ignored' };
  sfx.unlockAudio();
  const hit = diffs()
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .filter(({ d, dist }) => dist <= d.r)
    .sort((a, b) => a.dist - b.dist)[0];
  if (hit && state.found.has(hit.d.id)) {
    say('Already found — that lantern is lit. Keep hunting.');
    return { result: 'already', id: hit.d.id };
  }
  if (hit) {
    const points = 200 + (state.streak - 1) * 50;
    state.found.add(hit.d.id);
    state.score += points;
    if (state.hintId === hit.d.id) state.hintId = null;
    burst(hit.d.x, hit.d.y);
    state.floaters.push({ side, x: hit.d.x, y: hit.d.y - 34, text: `+${points}`, born: performance.now() });
    say(`Found it — ${hit.d.label}. ${remaining().length} left.`);
    sfx.playFind(state.streak);
    state.streak = Math.min(5, state.streak + 1);
    refreshHud();
    if (remaining().length === 0) winLevel();
    return { result: 'found', id: hit.d.id, points };
  }
  state.mistakes += 1;
  state.streak = 1;
  state.score = Math.max(state.levelStartScore, state.score - 50);
  state.timeLeft = Math.max(0, state.timeLeft - 3);
  state.wrongMarks.push({ side, x, y, born: performance.now() });
  const panel = $(side === 'left' ? 'panel-left' : 'panel-right');
  panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake');
  say('Not there — the twins agree on that spot. −50 points, −3 seconds.');
  sfx.playWrong();
  refreshHud();
  if (state.timeLeft <= 0) loseLevel();
  return { result: 'wrong' };
}

export function useHint() {
  if (state.mode !== 'playing' || remaining().length === 0) return null;
  sfx.unlockAudio();
  const pick = remaining()[Math.floor(Math.random() * remaining().length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2800;
  state.hintsUsed += 1;
  state.score = Math.max(state.levelStartScore, state.score - 150);
  say('A lantern flickers near one hidden difference… (−150)');
  sfx.playHint();
  refreshHud();
  return pick.id;
}

function drawMarker(ctx, d, t) {
  const r = Math.max(30, d.r * 0.74) + Math.sin(t * 0.006) * 2;
  ctx.save();
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(255,180,80,0.95)'; ctx.shadowBlur = 16; ctx.stroke();
  ctx.beginPath(); ctx.arc(d.x, d.y, r + 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232,74,60,0.9)'; ctx.lineWidth = 2.5; ctx.shadowBlur = 0; ctx.stroke();
  ctx.beginPath(); ctx.arc(d.x, d.y - r - 7, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#e84a3c'; ctx.fill();
  ctx.restore();
}

function drawSide(side, t) {
  const ctx = contexts[side];
  drawScene(ctx, level(), side === 'right', state.demo ? 1200 : t);
  for (const d of diffs()) if (state.found.has(d.id)) drawMarker(ctx, d, t);
  if (state.hintId && (state.demo || t < state.hintUntil)) {
    const d = diffs().find((v) => v.id === state.hintId);
    if (d) {
      const r = 52 + Math.sin(t * 0.01) * 10;
      ctx.save();
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.setLineDash([10, 8]); ctx.strokeStyle = '#7ad3c3'; ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(122,211,195,0.9)'; ctx.shadowBlur = 14; ctx.stroke();
      ctx.restore();
    }
  }
  for (const m of state.wrongMarks.filter((v) => v.side === side)) {
    const age = (t - m.born) / 800;
    if (age > 1) continue;
    ctx.save(); ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff5c4d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 16, m.y - 16); ctx.lineTo(m.x + 16, m.y + 16);
    ctx.moveTo(m.x + 16, m.y - 16); ctx.lineTo(m.x - 16, m.y + 16);
    ctx.stroke(); ctx.restore();
  }
  for (const p of state.particles.filter((v) => v.side === side)) {
    const age = t - p.born;
    if (age > p.life) continue;
    ctx.save(); ctx.globalAlpha = 1 - age / p.life;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age * 0.14, p.y + p.vy * age * 0.14 + age * age * 0.00012, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd98a'; ctx.shadowColor = '#ffb84d'; ctx.shadowBlur = 8; ctx.fill();
    ctx.restore();
  }
  for (const f of state.floaters.filter((v) => v.side === side)) {
    const age = t - f.born;
    if (age > 1100) continue;
    ctx.save(); ctx.globalAlpha = 1 - age / 1100;
    ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
    ctx.fillText(f.text, f.x, f.y - age * 0.045);
    ctx.restore();
  }
  if (state.cursor.visible && state.cursor.side === side && state.mode === 'playing') {
    const { x, y } = state.cursor;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3.5;
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 36, y); ctx.lineTo(x - 14, y); ctx.moveTo(x + 14, y); ctx.lineTo(x + 36, y);
    ctx.moveTo(x, y - 36); ctx.lineTo(x, y - 14); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 36);
    ctx.stroke(); ctx.restore();
  }
}

function draw(t) {
  drawSide('left', t);
  drawSide('right', t);
  state.wrongMarks = state.wrongMarks.filter((m) => t - m.born < 850);
  state.particles = state.particles.filter((p) => t - p.born < p.life);
  state.floaters = state.floaters.filter((f) => t - f.born < 1150);
  if (state.hintId && !state.demo && t >= state.hintUntil) state.hintId = null;
}

let lastFrame = 0;
let lastTick = performance.now();
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - lastTick) / 1000);
  lastTick = t;
  if (state.mode === 'playing' && !state.demo) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; refreshHud(); loseLevel(); }
    else if (Math.floor(state.timeLeft) !== Math.floor(state.timeLeft + dt)) refreshHud();
    else $('timefill').style.width = `${Math.max(0, (state.timeLeft / level().seconds) * 100)}%`;
  }
  if (t - lastFrame < 33) return;
  lastFrame = t;
  draw(t);
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}
for (const side of ['left', 'right']) {
  canvases[side].addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event, canvases[side]);
    state.cursor = { ...p, side, visible: false };
    guess(p.x, p.y, side);
    draw(performance.now());
  });
  canvases[side].addEventListener('focus', () => {
    state.cursor.side = side;
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'r' && state.mode !== 'menu') { state.score = state.levelStartScore; startLevel(state.levelIndex); return; }
  if (key === 'm') { toggleSound(); return; }
  const step = event.shiftKey ? 52 : 20;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step] };
  if (moves[key] && state.mode === 'playing') {
    event.preventDefault();
    state.cursor.visible = true;
    if (document.activeElement === canvases.right) state.cursor.side = 'right';
    if (document.activeElement === canvases.left) state.cursor.side = 'left';
    state.cursor.x = Math.max(0, Math.min(SCENE_W, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.max(0, Math.min(SCENE_H, state.cursor.y + moves[key][1]));
    draw(performance.now());
  }
  if ((key === 'enter' || key === ' ') && state.mode === 'playing' &&
      (document.activeElement === canvases.left || document.activeElement === canvases.right)) {
    event.preventDefault();
    state.cursor.side = document.activeElement === canvases.right ? 'right' : 'left';
    guess(state.cursor.x, state.cursor.y, state.cursor.side);
    draw(performance.now());
  }
});

function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  $('sound-btn').innerHTML = sfx.isMuted() ? 'Sound off <kbd>M</kbd>' : 'Sound on <kbd>M</kbd>';
  $('sound-btn').setAttribute('aria-pressed', String(!sfx.isMuted()));
  if (!sfx.isMuted()) sfx.playClick();
}
$('hint-btn').addEventListener('click', () => { useHint(); draw(performance.now()); });
$('restart-btn').addEventListener('click', () => {
  sfx.unlockAudio(); sfx.playClick();
  state.score = state.levelStartScore;
  startLevel(state.levelIndex);
});
$('sound-btn').addEventListener('click', toggleSound);
$('overlay-btn').addEventListener('click', () => {
  sfx.unlockAudio(); sfx.playClick();
  if (state.mode === 'menu' || state.mode === 'finished') startLevel(0, false);
  else if (state.mode === 'won') startLevel(state.levelIndex + 1);
  else if (state.mode === 'lost') startLevel(state.levelIndex);
});

// Screenshot states (?shot=cover|hint|win|menu): the real game, posed mid-hunt so the
// maker's screenshots show markers, unfound differences and the counter. Normal play
// without the parameter is untouched; the timer is frozen only in these poses.
function applyShotPose(shot) {
  state.demo = true;
  if (shot === 'cover') {
    startLevel(3, false);
    state.found = new Set(['moon', 'lantern-teal', 'cat']);
    state.score = 1450; state.streak = 4; state.timeLeft = 68;
    say('Found it — the market cat slipped away. 4 left.');
  } else if (shot === 'hint') {
    startLevel(1, false);
    state.found = new Set(['awning-stripe', 'hat']);
    state.score = 620; state.streak = 3; state.timeLeft = 82;
    state.hintId = 'steam'; state.hintsUsed = 1;
    say('A lantern flickers near one hidden difference… (−150)');
  } else if (shot === 'harbor') {
    startLevel(2, false);
    state.found = new Set(['fish-sign', 'parasol', 'bowl-stack']);
    state.score = 980; state.streak = 2; state.timeLeft = 57; state.mistakes = 1;
    say('Found it — the bowl stack grew taller. 3 left.');
  } else if (shot === 'win') {
    startLevel(0, false);
    state.found = new Set(diffs().map((d) => d.id));
    state.score = 1000; state.timeLeft = 74;
    winLevel();
  } else {
    state.mode = 'menu';
    showOverlay({
      kicker: 'A spot-the-difference night market', title: 'Lantern Lane',
      text: 'Two paintings of the same glowing market — but the twin has been tampered with. ' +
        'Find every difference before the lanterns dim. Wrong guesses cost points and seconds.',
      button: 'Start hunting', showLevels: true,
    });
  }
  refreshHud();
  draw(1200);
}

buildLevelList();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPose(shot);
else {
  state.mode = 'menu';
  refreshHud();
  draw(1200);
}
requestAnimationFrame(loop);

// Small handle for the maker's own play-tests; not used by the game itself.
window.__lanternLane = {
  state, guess, useHint, startLevel,
  snapshot: () => ({
    mode: state.mode, level: level().id, found: [...state.found],
    left: remaining().map((d) => d.id), score: state.score,
    mistakes: state.mistakes, hintsUsed: state.hintsUsed, timeLeft: state.timeLeft,
  }),
};

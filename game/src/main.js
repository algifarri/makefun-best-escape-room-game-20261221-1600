// SPDX-License-Identifier: MIT
// Boot + frame loop for The Clockmaker's Last Hour. Fits the 1280x720
// room to the window, routes pointer/keyboard through input.js, draws
// room -> close-up -> HUD, and announces state to screen readers.

import { W, H, HOTSPOTS } from './config.js';
import { newGame, tick, locksOpen, fmtTime } from './state.js';
import { drawRoom, rr } from './render.js';
import { drawCloseup } from './closeups.js';
import { drawHud, drawTooltip, drawTitle, drawEnd, drawHelp } from './hud.js';
import { hitTest, applyHit, applyKey } from './input.js';
import { play, setMuted, isMuted } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const staged = params.has('shot') ? shotState(params.get('shot')) : null;

let state = staged || newGame('standard');
let chosenDifficulty = 'standard';
let helpOpen = false;
let hover = null;
let mouse = { x: -99, y: -99 };
let focusedIndex = -1;
let lastUi = null;
let announced = '';

const hooks = {
  shift: false,
  dialFocus: 0,
  focusedHotspot: null,
  get helpOpen() { return helpOpen; },
  sound(cue) { play(cue); },
  chooseDifficulty(id) { chosenDifficulty = id; },
  start() {
    state = newGame(chosenDifficulty);
    state.screen = 'play';
    state.message = 'Locked in. Search the room — Elowen left everything you need in plain sight.';
    state.messageAt = 0;
    play('unlock');
  },
  again() {
    state = newGame(state.difficulty.id);
    state.screen = 'title';
    chosenDifficulty = state.difficulty.id;
    play('tap');
  },
  toggleHelp(value) {
    helpOpen = value === undefined ? !helpOpen : value;
    play('tap');
  },
  toggleMute() {
    setMuted(!isMuted());
    if (!isMuted()) play('tap');
  },
  cycleHotspot(dir) {
    focusedIndex = (focusedIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
    hooks.focusedHotspot = HOTSPOTS[focusedIndex].id;
    play('tap');
  },
};

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toLogical(event);
  hover = helpOpen ? null : hitTest(state, mouse.x, mouse.y, lastUi);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  hooks.shift = event.shiftKey;
  if (helpOpen) { helpOpen = false; play('tap'); return; }
  const hit = hitTest(state, p.x, p.y, lastUi);
  applyHit(state, hit, hooks);
  hover = hitTest(state, p.x, p.y, lastUi);
});
addEventListener('keydown', (event) => {
  hooks.shift = event.shiftKey;
  if (applyKey(state, event.key, hooks)) event.preventDefault();
});

function announce() {
  let line = '';
  if (state.screen === 'title') line = 'Title screen. Choose a difficulty and step inside.';
  else if (state.screen === 'win') line = 'You escaped.';
  else if (state.screen === 'lose') line = 'Midnight. The locks reset.';
  else line = `${locksOpen(state)} of 3 locks open. ${fmtTime(state.timeLeft)} to midnight. ${state.message}`;
  if (line !== announced) { announced = line; status.textContent = line; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!staged) {
    const before = state.screen;
    tick(state, dt);
    if (before === 'play' && state.screen === 'lose') play('lose');
  }
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  drawRoom(ctx, state, staged ? 12.5 : t);
  lastUi = state.view !== 'room' && state.screen === 'play'
    ? drawCloseup(ctx, state, staged ? 12.5 : t, hover)
    : null;
  if (state.screen === 'play' || state.screen === 'win' || state.screen === 'lose') {
    drawHud(ctx, state, staged ? 12.5 : t, hover, isMuted());
  }
  // Keyboard focus ring over the Tab-selected secret.
  if (state.screen === 'play' && state.view === 'room' && focusedIndex >= 0 && !staged) {
    const spot = HOTSPOTS[focusedIndex];
    ctx.strokeStyle = 'rgba(244,205,114,0.9)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    drawTooltip(ctx, spot.label, spot.x + spot.w / 2 - 40, spot.y + 6);
  } else if (hover && hover.kind === 'hotspot' && state.view === 'room' && state.screen === 'play') {
    const spot = HOTSPOTS.find((h) => h.id === hover.id);
    if (spot) {
      ctx.strokeStyle = 'rgba(244,205,114,0.55)';
      ctx.lineWidth = 2;
      rr(ctx, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 10);
      ctx.stroke();
    }
    drawTooltip(ctx, hover.label, mouse.x, mouse.y);
  }
  if (state.screen === 'title') drawTitle(ctx, state, t, hover, chosenDifficulty);
  if (state.screen === 'win' || state.screen === 'lose') drawEnd(ctx, state, hover);
  if (helpOpen) drawHelp(ctx);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

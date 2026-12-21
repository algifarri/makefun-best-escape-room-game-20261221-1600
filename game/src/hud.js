// SPDX-License-Identifier: MIT
// Heads-up display: title bar with the midnight countdown and lock
// pips, the objective checklist, the inventory tray of found objects,
// message line, hover tooltip, pickup toast, and the title / win /
// lose / help screens.

import { W, H, PAL, TITLE, SUBTITLE, DIFFICULTIES, ITEMS, OBJECTIVES, INTRO } from './config.js';
import { locksOpen, objectiveDone, score, grade, fmtTime } from './state.js';
import { rr, circle, text, drawKey, drawSymbol } from './render.js';

export const HUD_BUTTONS = [
  { id: 'hint', label: 'HINT (H)', x: 872, y: 10, w: 104, h: 36 },
  { id: 'help', label: 'HELP (?)', x: 986, y: 10, w: 104, h: 36 },
  { id: 'mute', label: 'SOUND (M)', x: 1100, y: 10, w: 116, h: 36 },
];
export const TRAY = { x: 330, y: 642, w: 620, h: 68 };
export function inventorySlots(s) {
  return s.inventory.map((item, i) => ({
    item, x: TRAY.x + 92 + i * 88, y: TRAY.y + 8, w: 76, h: 52,
  }));
}
export function difficultyCards() {
  return DIFFICULTIES.map((d, i) => ({ diff: d, x: 290 + i * 240, y: 468, w: 220, h: 104 }));
}
export const START_BTN = { x: 490, y: 592, w: 300, h: 56 };
export const AGAIN_BTN = { x: 490, y: 556, w: 300, h: 56 };

function button(ctx, b, hot, accent = PAL.brassHi) {
  const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  g.addColorStop(0, hot ? '#4a3a72' : '#2e2450');
  g.addColorStop(1, hot ? '#372a58' : '#1d1638');
  ctx.fillStyle = g; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = hot ? accent : PAL.panelEdge; ctx.lineWidth = hot ? 2.6 : 1.8;
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, PAL.cream, 'center', '700');
}

export function drawItemIcon(ctx, item, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (item === 'iron-key') drawKey(ctx, 0, 0, 1, PAL.iron);
  else if (item === 'brass-key') drawKey(ctx, 0, 0, 1.15, PAL.brassHi);
  else if (item === 'crank') {
    ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(2, 8); ctx.lineTo(2, -10); ctx.lineTo(16, -10); ctx.stroke();
    circle(ctx, -18, 8, 6, PAL.ironDark);
    ctx.fillStyle = PAL.woodLight; rr(ctx, 10, -16, 15, 12, 5); ctx.fill();
  } else if (item === 'note') {
    ctx.save(); ctx.rotate(-0.07);
    ctx.fillStyle = PAL.paper; rr(ctx, -14, -17, 28, 34, 3); ctx.fill();
    ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 1.6; rr(ctx, -14, -17, 28, 34, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-9, -9 + i * 7); ctx.lineTo(9 - i * 2, -9 + i * 7); ctx.stroke();
    }
    circle(ctx, 8, 12, 5, '#7a2e3f');
    ctx.restore();
  } else if (item === 'lens') {
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18);
    g.addColorStop(0, '#e6f4ff'); g.addColorStop(0.55, '#7fb2e0'); g.addColorStop(1, '#2c5282');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
  }
  ctx.restore();
}

export function drawHud(ctx, s, t, hover, muted) {
  // Top bar.
  ctx.fillStyle = 'rgba(12,8,26,0.92)'; ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = PAL.brass; ctx.fillRect(0, 56, W, 2);
  drawSymbol(ctx, 'MOON', 34, 28, 13, PAL.brassHi);
  text(ctx, TITLE, 58, 28, 20, PAL.cream, 'left', '700');
  // Countdown to midnight.
  const urgent = s.timeLeft < 60 && s.screen === 'play';
  const pulse = urgent ? 0.6 + 0.4 * Math.sin(t * 6) : 1;
  ctx.save(); ctx.globalAlpha = pulse;
  text(ctx, '⏳ ' + fmtTime(s.timeLeft), 640, 28, 27,
    urgent ? PAL.bad : PAL.brassHi, 'center', '700', 'ui-monospace, monospace');
  ctx.restore();
  text(ctx, 'to midnight', 640, 49, 10.5, PAL.faint, 'center', '400');
  // Lock pips.
  const f = s.flags;
  [['PADLOCK', f.padlockOpen], ['KEYPAD', f.keypadOpen], ['DIALS', f.dialOpen]].forEach(([label, open], i) => {
    const x = 716 + i * 52;
    circle(ctx, x, 24, 11, open ? '#1d4a2a' : '#33254a');
    ctx.strokeStyle = open ? PAL.good : PAL.brass; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, 24, 11, 0, Math.PI * 2); ctx.stroke();
    text(ctx, open ? '✓' : '🔒', x, 25, open ? 14 : 10, open ? PAL.good : PAL.cream, 'center', '700');
    text(ctx, label, x, 45, 8.5, PAL.faint, 'center', '700');
  });
  for (const b of HUD_BUTTONS) {
    button(ctx, b.id === 'mute' ? { ...b, label: muted ? 'MUTED (M)' : 'SOUND (M)' } : b,
      hover && hover.id === b.id);
  }
  // Objective checklist on the empty wall above the desk, clear of the window.
  const ox = 668, oy = 70, ow = 288, oh = 34 + OBJECTIVES.length * 27;
  ctx.fillStyle = PAL.panel; rr(ctx, ox, oy, ow, oh, 12); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 1.6; rr(ctx, ox, oy, ow, oh, 12); ctx.stroke();
  text(ctx, '✦  ESCAPE PLAN', ox + 16, oy + 20, 14, PAL.brassHi, 'left', '700');
  text(ctx, `${locksOpen(s)}/3 locks`, ox + ow - 16, oy + 20, 13, PAL.dim, 'right', '700');
  OBJECTIVES.forEach((o, i) => {
    const done = objectiveDone(s, o.id);
    const y = oy + 48 + i * 27;
    circle(ctx, ox + 24, y, 8, done ? '#1d4a2a' : 'rgba(255,255,255,0.05)');
    ctx.strokeStyle = done ? PAL.good : PAL.faint; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ox + 24, y, 8, 0, Math.PI * 2); ctx.stroke();
    if (done) text(ctx, '✓', ox + 24, y + 1, 11, PAL.good, 'center', '700');
    text(ctx, o.text, ox + 42, y, 14.5, done ? PAL.good : PAL.cream, 'left', done ? '400' : '600');
    if (done) {
      ctx.strokeStyle = 'rgba(127,208,138,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox + 42, y); ctx.lineTo(ox + 42 + ctx.measureText(o.text).width, y); ctx.stroke();
    }
  });
  // Message line above the tray (room and lock close-ups only).
  if (s.screen === 'play' && ['room', 'keypad', 'dials'].includes(s.view)
      && s.message && s.elapsed - s.messageAt < 9) {
    const mw = Math.min(920, ctx.measureText(s.message).width + 90);
    ctx.font = '600 16.5px Georgia, serif';
    const w2 = Math.min(960, ctx.measureText(s.message).width + 56);
    ctx.fillStyle = 'rgba(12,8,26,0.9)';
    rr(ctx, W / 2 - w2 / 2, 596, w2, 38, 19); ctx.fill();
    ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 1.4;
    rr(ctx, W / 2 - w2 / 2, 596, w2, 38, 19); ctx.stroke();
    text(ctx, s.message, W / 2, 616, 16.5, PAL.cream, 'center', '600');
    void mw;
  }
  // Inventory tray.
  ctx.fillStyle = PAL.panel; rr(ctx, TRAY.x, TRAY.y, TRAY.w, TRAY.h, 14); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 1.8; rr(ctx, TRAY.x, TRAY.y, TRAY.w, TRAY.h, 14); ctx.stroke();
  text(ctx, 'FOUND', TRAY.x + 44, TRAY.y + 26, 12, PAL.brassHi, 'center', '700');
  text(ctx, 'click to hold', TRAY.x + 44, TRAY.y + 46, 10.5, PAL.faint, 'center', '400');
  if (!s.inventory.length) {
    text(ctx, 'Nothing yet — search the room. Everything Elowen left is a clue.',
      TRAY.x + TRAY.w / 2 + 40, TRAY.y + TRAY.h / 2, 15, PAL.dim, 'center', '400');
  }
  for (const slot of inventorySlots(s)) {
    const held = s.selected === slot.item;
    const hot = hover && hover.item === slot.item;
    ctx.fillStyle = held ? '#3d2f1a' : hot ? '#2c2145' : 'rgba(255,255,255,0.045)';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = held ? PAL.brassHi : hot ? PAL.brass : PAL.panelEdge;
    ctx.lineWidth = held ? 2.8 : 1.6;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 20, 0.92);
    text(ctx, ITEMS[slot.item].name.replace('Telescope ', '').replace("Elowen's ", ''),
      slot.x + slot.w / 2, slot.y + 43, 10.5, held ? PAL.brassHi : PAL.cream, 'center', '700');
  }
  // Score + hints, bottom corners.
  text(ctx, `SCORE ${score(s).toLocaleString('en-US')}`, 18, H - 22, 15, PAL.dim, 'left', '700');
  text(ctx, s.hintsUsed ? `hints used ${s.hintsUsed} (−${s.hintsUsed * 75})` : 'no hints used',
    W - 18, H - 22, 13.5, PAL.faint, 'right', '400');
  // Pickup toast.
  if (s.toast && s.elapsed - s.toastAt < 2.6) {
    const a = Math.min(1, (2.6 - (s.elapsed - s.toastAt)) / 0.5);
    ctx.save(); ctx.globalAlpha = a;
    const tw = 360, tx = W / 2 - tw / 2, ty = 120;
    ctx.fillStyle = 'rgba(24,17,8,0.94)'; rr(ctx, tx, ty, tw, 64, 14); ctx.fill();
    ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 2.2; rr(ctx, tx, ty, tw, 64, 14); ctx.stroke();
    drawItemIcon(ctx, s.toast.item, tx + 42, ty + 32, 1.05);
    text(ctx, 'FOUND', tx + 78, ty + 20, 11, PAL.brassHi, 'left', '700');
    text(ctx, ITEMS[s.toast.item].name, tx + 78, ty + 42, 20, PAL.cream, 'left', '700');
    ctx.restore();
  }
}

export function drawTooltip(ctx, label, mx, my) {
  ctx.font = '700 14px Georgia, serif';
  const w = ctx.measureText(label).width + 26;
  const x = Math.min(W - w - 8, Math.max(8, mx + 16));
  const y = Math.max(64, my - 40);
  ctx.fillStyle = 'rgba(12,8,26,0.94)'; rr(ctx, x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 1.6; rr(ctx, x, y, w, 30, 8); ctx.stroke();
  text(ctx, label, x + w / 2, y + 16, 14, PAL.cream, 'center', '700');
}

export function drawTitle(ctx, s, t, hover, chosen) {
  ctx.fillStyle = 'rgba(8,5,18,0.58)'; ctx.fillRect(0, 0, W, H);
  drawSymbol(ctx, 'MOON', W / 2 - 318, 128, 26, PAL.brassHi);
  drawSymbol(ctx, 'STAR', W / 2 + 318, 128, 24, PAL.star);
  text(ctx, TITLE, W / 2, 128, 52, PAL.cream, 'center', '700');
  text(ctx, SUBTITLE, W / 2, 172, 21, PAL.brassHi, 'center', '600');
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 240, 198); ctx.lineTo(W / 2 + 240, 198); ctx.stroke();
  INTRO.forEach((line, i) => text(ctx, line, W / 2, 232 + i * 27, 18.5, '#ddd2f2', 'center', '400'));
  text(ctx, 'Click what catches your eye. Found objects go to your tray — hold one, then use it.',
    W / 2, 392, 16, PAL.dim, 'center', '400');
  text(ctx, 'Keyboard: Tab + Enter searches · H hint · 1–5 hold items · Esc step back · M sound',
    W / 2, 420, 15, PAL.faint, 'center', '400');
  for (const card of difficultyCards()) {
    const sel = chosen === card.diff.id;
    const hot = hover && hover.diff && hover.diff.id === card.diff.id;
    ctx.fillStyle = sel ? 'rgba(61,47,26,0.95)' : 'rgba(18,13,32,0.92)';
    rr(ctx, card.x, card.y, card.w, card.h, 14); ctx.fill();
    ctx.strokeStyle = sel ? PAL.brassHi : hot ? PAL.brass : PAL.panelEdge;
    ctx.lineWidth = sel ? 3 : 1.8;
    rr(ctx, card.x, card.y, card.w, card.h, 14); ctx.stroke();
    text(ctx, card.diff.name, card.x + card.w / 2, card.y + 32, 23, sel ? PAL.brassHi : PAL.cream, 'center', '700');
    text(ctx, card.diff.blurb, card.x + card.w / 2, card.y + 62, 14.5, PAL.dim, 'center', '400');
    text(ctx, `score ×${card.diff.mult}`, card.x + card.w / 2, card.y + 86, 13.5, PAL.faint, 'center', '700');
  }
  button(ctx, { ...START_BTN, label: '🔑  STEP INSIDE' }, hover && hover.id === 'start');
}

export function drawEnd(ctx, s, hover) {
  const won = s.screen === 'win';
  ctx.fillStyle = won ? 'rgba(20,14,4,0.42)' : 'rgba(8,5,18,0.78)';
  ctx.fillRect(0, 0, W, H);
  const pw = 620, ph = 420, px = W / 2 - pw / 2, py = 118;
  ctx.fillStyle = 'rgba(16,11,30,0.94)'; rr(ctx, px, py, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = won ? PAL.brassHi : PAL.panelEdge; ctx.lineWidth = 2.6;
  rr(ctx, px, py, pw, ph, 20); ctx.stroke();
  drawSymbol(ctx, won ? 'STAR' : 'MOON', W / 2, py + 58, 26, won ? PAL.star : PAL.dim);
  text(ctx, won ? 'YOU ESCAPED' : 'MIDNIGHT', W / 2, py + 112, 46, won ? PAL.cream : '#c9bfe8', 'center', '700');
  text(ctx, won
    ? 'The door sighs shut behind you. Somewhere above, three lights keep their line.'
    : 'The bell counts twelve. The locks reset, and the room keeps its secrets — this time.',
    W / 2, py + 152, 16.5, PAL.dim, 'center', '400');
  const rows = [
    ['Locks opened', `${locksOpen(s)} / 3`],
    ['Time', won ? `${fmtTime(s.elapsed)} used · ${fmtTime(s.timeLeft)} to spare` : fmtTime(s.elapsed)],
    ['Hints used', String(s.hintsUsed)],
    ['Objects found', `${s.inventory.length} / 5`],
    ['Difficulty', `${s.difficulty.name} (×${s.difficulty.mult})`],
  ];
  rows.forEach(([k, v], i) => {
    const y = py + 196 + i * 32;
    text(ctx, k, px + 90, y, 16.5, PAL.faint, 'left', '600');
    text(ctx, v, px + pw - 90, y, 16.5, PAL.cream, 'right', '700');
  });
  text(ctx, `SCORE  ${score(s).toLocaleString('en-US')}`, W / 2 - 70, py + 376, 26, PAL.brassHi, 'center', '700');
  if (won) {
    circle(ctx, W / 2 + 118, py + 374, 27, '#3d2f1a');
    ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(W / 2 + 118, py + 374, 27, 0, Math.PI * 2); ctx.stroke();
    text(ctx, grade(s), W / 2 + 118, py + 376, 30, PAL.brassHi, 'center', '700');
  }
  button(ctx, { ...AGAIN_BTN, label: won ? '↻  PLAY AGAIN' : '↻  TRY AGAIN' }, hover && hover.id === 'again');
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8,5,18,0.78)'; ctx.fillRect(0, 0, W, H);
  const pw = 680, ph = 500, px = W / 2 - pw / 2, py = 96;
  ctx.fillStyle = 'rgba(16,11,30,0.97)'; rr(ctx, px, py, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2.4; rr(ctx, px, py, pw, ph, 20); ctx.stroke();
  text(ctx, 'HOW TO ESCAPE', W / 2, py + 46, 30, PAL.cream, 'center', '700');
  const lines = [
    ['Search', 'Click anything that catches your eye — rug, drawer, clock, shelf…'],
    ['Hold & use', 'Found objects land in the tray. Click one to hold it, then click'],
    ['', 'where it belongs. Keys, cranks and lenses all answer at once.'],
    ['Three locks', 'A brass padlock, a 4-digit keypad, and three symbol dials.'],
    ['', 'Each clue is in the room, hidden in plain sight.'],
    ['Keyboard', 'Tab cycles the room’s secrets, Enter examines, 1–5 hold items,'],
    ['', 'digits type on the keypad, ←/→ turn a dial, Esc steps back.'],
    ['Hints', 'Press H when stalled. First a nudge, then the answer. −75 each.'],
    ['Midnight', 'Beat the countdown. Faster and hint-free scores higher.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = py + 104 + i * 38;
    if (k) text(ctx, k, px + 56, y, 16.5, PAL.brassHi, 'left', '700');
    text(ctx, v, px + 196, y, 16, '#ddd2f2', 'left', '400');
  });
  text(ctx, 'Click anywhere or press Esc to return', W / 2, py + ph - 34, 14.5, PAL.faint, 'center', '400');
}

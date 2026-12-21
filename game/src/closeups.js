// SPDX-License-Identifier: MIT
// Close-up views: the keypad, the symbol dials with their lever, the
// telescope's sky, Elowen's note, the clock dial, and the star chart.
// Each is a real game state (state.view), rendered by the same code the
// player uses — the screenshots stage these exact views.

import { W, H, PAL, DIAL_SYMBOLS, NOTE_LINES } from './config.js';
import { rr, circle, text, drawSymbol, prand } from './render.js';

function dimBehind(ctx) {
  ctx.fillStyle = 'rgba(8,5,18,0.72)';
  ctx.fillRect(0, 0, W, H);
}
function panel(ctx, x, y, w, h, title, sub) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, x + 8, y + 12, w, h, 18); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2c2145'); g.addColorStop(1, '#1b1430');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 27, PAL.cream, 'center', '700');
  if (sub) text(ctx, sub, x + w / 2, y + 66, 15, PAL.dim, 'center', '400', 'Georgia, serif');
  // Close button.
  circle(ctx, x + w - 34, y + 34, 17, '#3a2c55');
  ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 17, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '✕', x + w - 34, y + 35, 16, PAL.cream, 'center', '700');
  return { close: { x: x + w - 51, y: y + 17, w: 34, h: 34 } };
}

// Keypad geometry shared with input hit-testing.
export const KEYPAD_BOX = { x: 440, y: 96, w: 400, h: 508 };
export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  return keys.map((key, i) => ({
    key,
    x: KEYPAD_BOX.x + 62 + (i % 3) * 96,
    y: KEYPAD_BOX.y + 196 + Math.floor(i / 3) * 72,
    w: 84, h: 60,
  }));
}

function drawKeypad(ctx, s, t, hover) {
  dimBehind(ctx);
  const { x, y, w, h } = KEYPAD_BOX;
  const ui = panel(ctx, x, y, w, h, 'KEYPAD LOCK', 'Four digits. The hour she left.');
  // Display.
  const err = s.keypadError > 0;
  const shake = err ? Math.sin(t * 60) * 4 : 0;
  ctx.fillStyle = err ? '#4a1d1d' : '#0c2a20';
  rr(ctx, x + 62 + shake, y + 92, w - 124, 76, 12); ctx.fill();
  ctx.strokeStyle = err ? PAL.bad : '#2e7f6a'; ctx.lineWidth = 2.4;
  rr(ctx, x + 62 + shake, y + 92, w - 124, 76, 12); ctx.stroke();
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join('  ');
  text(ctx, err ? '✕ ✕ ✕ ✕' : shown, x + w / 2 + shake, y + 131, 40,
    err ? PAL.bad : '#7fe8c9', 'center', '700', 'ui-monospace, monospace');
  for (const b of keypadButtons()) {
    const hot = hover && hover.key === b.key;
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, hot ? '#4a3a72' : '#342a52');
    g.addColorStop(1, hot ? '#372a58' : '#241b3c');
    ctx.fillStyle = g; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = hot ? PAL.brassHi : PAL.panelEdge; ctx.lineWidth = hot ? 2.6 : 1.8;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    const label = b.key === 'C' ? 'CLEAR' : b.key === 'E' ? 'ENTER' : b.key;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.key.length && 'CE'.includes(b.key) ? 16 : 28,
      b.key === 'E' ? PAL.good : b.key === 'C' ? '#e8a05c' : PAL.cream, 'center', '700',
      'ui-monospace, monospace');
  }
  text(ctx, 'Type digits on your keyboard too · Esc to step back', x + w / 2, y + h - 24, 13.5, PAL.faint, 'center', '400');
  return { ...ui, buttons: keypadButtons() };
}

// Dial geometry shared with input hit-testing.
export const DIAL_BOX = { x: 330, y: 110, w: 620, h: 470 };
export function dialButtons() {
  return [0, 1, 2].map((i) => ({
    index: i,
    cx: DIAL_BOX.x + 140 + i * 170,
    cy: DIAL_BOX.y + 236,
    r: 74,
  }));
}
export const LEVER = { x: DIAL_BOX.x + 216, y: DIAL_BOX.y + 372, w: 188, h: 54 };

function drawDials(ctx, s, t, hover) {
  dimBehind(ctx);
  const { x, y, w, h } = DIAL_BOX;
  const shake = s.dialShake > 0 ? Math.sin(t * 55) * 5 : 0;
  ctx.save(); ctx.translate(shake, 0);
  const ui = panel(ctx, x, y, w, h, 'SYMBOL DIALS', 'Click a dial to turn it · the sky remembers the order');
  const names = s.dials.map((d) => DIAL_SYMBOLS[d]);
  dialButtons().forEach((b, i) => {
    const hot = hover && hover.index === i;
    // Brass ring with notches.
    circle(ctx, b.cx, b.cy, b.r + 12, PAL.brassDark);
    circle(ctx, b.cx, b.cy, b.r + 4, hot ? '#c9973f' : '#a87c2c');
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI / 6;
      ctx.strokeStyle = '#5d4310'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.cx + Math.cos(a) * (b.r - 2), b.cy + Math.sin(a) * (b.r - 2));
      ctx.lineTo(b.cx + Math.cos(a) * (b.r + 6), b.cy + Math.sin(a) * (b.r + 6));
      ctx.stroke();
    }
    const face = ctx.createRadialGradient(b.cx - 18, b.cy - 22, 8, b.cx, b.cy, b.r);
    face.addColorStop(0, '#2e2450'); face.addColorStop(1, '#171126');
    ctx.fillStyle = face;
    ctx.beginPath(); ctx.arc(b.cx, b.cy, b.r - 6, 0, Math.PI * 2); ctx.fill();
    drawSymbol(ctx, names[i], b.cx, b.cy - 8, 34, PAL.brassHi);
    text(ctx, names[i], b.cx, b.cy + 42, 17, PAL.cream, 'center', '700');
    // Pointer at top.
    ctx.fillStyle = PAL.brassHi;
    ctx.beginPath();
    ctx.moveTo(b.cx - 9, b.cy - b.r - 22); ctx.lineTo(b.cx + 9, b.cy - b.r - 22); ctx.lineTo(b.cx, b.cy - b.r - 6);
    ctx.closePath(); ctx.fill();
    text(ctx, ['FIRST', 'SECOND', 'THIRD'][i], b.cx, b.cy + b.r + 30, 12.5, PAL.dim, 'center', '700');
  });
  // Lever button.
  const hot = hover && hover.lever;
  const g = ctx.createLinearGradient(0, LEVER.y, 0, LEVER.y + LEVER.h);
  g.addColorStop(0, hot ? '#a8402f' : '#8a3527'); g.addColorStop(1, '#5d2115');
  ctx.fillStyle = g; rr(ctx, LEVER.x, LEVER.y, LEVER.w, LEVER.h, 14); ctx.fill();
  ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 2.2; rr(ctx, LEVER.x, LEVER.y, LEVER.w, LEVER.h, 14); ctx.stroke();
  text(ctx, 'PULL THE LEVER', LEVER.x + LEVER.w / 2, LEVER.y + LEVER.h / 2 + 1, 17, '#ffe9d2', 'center', '700');
  text(ctx, s.flags.skyRead ? 'You saw them in a line: first the moon…' : 'You have not read the sky yet.',
    x + w / 2, y + h - 24, 14, s.flags.skyRead ? PAL.dim : '#e8a05c', 'center', '400');
  ctx.restore();
  return { ...ui, dials: dialButtons(), lever: LEVER };
}

function drawTelescope(ctx, s, t) {
  dimBehind(ctx);
  const cx = W / 2, cy = 332, r = 238;
  text(ctx, 'THROUGH THE TELESCOPE', cx, 82, 25, PAL.cream, 'center', '700');
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#1d2a52'); sky.addColorStop(0.7, '#10162e'); sky.addColorStop(1, '#0a0f24');
  ctx.fillStyle = sky; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  for (let i = 0; i < 240; i++) {
    const sx = cx - r + prand(i + 600) * r * 2;
    const sy = cy - r + prand(i + 700) * r * 1.7;
    ctx.globalAlpha = 0.3 + prand(i) * 0.7;
    ctx.fillStyle = PAL.star;
    const sr = prand(i + 5) > 0.94 ? 2.6 : 1.4;
    ctx.fillRect(sx, sy, sr, sr);
  }
  ctx.globalAlpha = 1;
  // Rooftops at the bottom of the eyepiece.
  ctx.fillStyle = '#070b1a';
  ctx.beginPath(); ctx.moveTo(cx - r, cy + r);
  const roofs = [[-252, 168], [-170, 168], [-128, 128], [-60, 172], [30, 150], [84, 112], [160, 156], [252, 140]];
  for (const [rx, ry] of roofs) ctx.lineTo(cx + rx, cy + ry);
  ctx.lineTo(cx + r, cy + r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,196,110,0.95)';
  for (let i = 0; i < 14; i++) ctx.fillRect(cx - 210 + prand(i + 80) * 420, cy + 176 + prand(i + 90) * 44, 6, 8);
  // The three lights, in order, joined by a faint line.
  const lights = [
    { name: 'MOON', x: cx - 158, y: cy - 96 },
    { name: 'COMET', x: cx, y: cy - 148 },
    { name: 'STAR', x: cx + 158, y: cy - 96 },
  ];
  ctx.strokeStyle = 'rgba(255,233,168,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
  ctx.beginPath();
  lights.forEach((L, i) => i ? ctx.lineTo(L.x, L.y) : ctx.moveTo(L.x, L.y));
  ctx.stroke(); ctx.setLineDash([]);
  lights.forEach((L, i) => {
    const halo = ctx.createRadialGradient(L.x, L.y, 2, L.x, L.y, 58);
    halo.addColorStop(0, 'rgba(255,240,200,0.55)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = halo; ctx.fillRect(L.x - 58, L.y - 58, 116, 116);
    if (L.name === 'MOON') {
      circle(ctx, L.x, L.y, 27, PAL.moon);
      circle(ctx, L.x + 13, L.y - 7, 22, '#141d3d');
    } else if (L.name === 'COMET') {
      circle(ctx, L.x + 12, L.y - 12, 13, '#dff2ff');
      ctx.strokeStyle = 'rgba(190,225,255,0.85)'; ctx.lineCap = 'round';
      for (const [wdt, off] of [[7, -14], [5, 0], [3.4, 14]]) {
        ctx.lineWidth = wdt;
        ctx.beginPath(); ctx.moveTo(L.x + 4, L.y - 4 + off * 0.4);
        ctx.lineTo(L.x - 66, L.y + 52 + off); ctx.stroke();
      }
    } else {
      drawSymbol(ctx, 'STAR', L.x, L.y, 30, PAL.star);
    }
    text(ctx, `${i + 1} · ${L.name}`, L.x, L.y + 58, 18, PAL.cream, 'center', '700');
  });
  // Crosshair.
  ctx.strokeStyle = 'rgba(220,230,255,0.28)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#5d4310'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r + 13, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'Three lights in a line over the rooftops: MOON, then COMET, then STAR.',
    cx, cy + r + 34, 19, PAL.cream, 'center', '600');
  return { close: { x: 0, y: 0, w: W, h: H } };
}

function drawNote(ctx) {
  dimBehind(ctx);
  const x = 390, y = 118, w = 500, h = 452;
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.rotate(-0.016); ctx.translate(-W / 2, -(y + h / 2));
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, x + 8, y + 12, w, h, 6); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#efe0ba'); g.addColorStop(1, '#dcc491');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 6); ctx.stroke();
  // Wax seal + ruled lines.
  circle(ctx, x + w - 58, y + h - 58, 27, '#7a2e3f');
  circle(ctx, x + w - 58, y + h - 58, 20, '#8f3a4d');
  text(ctx, 'E', x + w - 58, y + h - 57, 24, '#f2d8de', 'center', '700');
  ctx.strokeStyle = 'rgba(140,110,60,0.35)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(x + 44, y + 108 + i * 40); ctx.lineTo(x + w - 44, y + 108 + i * 40); ctx.stroke();
  }
  text(ctx, 'A note, left in the drawer', x + w / 2, y + 52, 16, '#8a6d38', 'center', '700');
  NOTE_LINES.forEach((line, i) => {
    if (line) text(ctx, line, x + 58, y + 96 + i * 40, 25, '#3d2c12', 'left', '600', 'Georgia, serif');
  });
  ctx.restore();
  text(ctx, 'Click anywhere or press Esc to put it back', W / 2, y + h + 34, 14, PAL.faint, 'center', '400');
  return { close: { x: 0, y: 0, w: W, h: H } };
}

function drawClockClose(ctx, s) {
  dimBehind(ctx);
  const x = 400, y = 92, w = 480, h = 516;
  const ui = panel(ctx, x, y, w, h, 'THE GRANDFATHER CLOCK',
    s.flags.clockWound ? 'Wound and ticking. It still shows 11:47.' : 'Stopped. A winding hole waits below the dial.');
  const cx = x + w / 2, cy = y + 268;
  circle(ctx, cx, cy, 150, PAL.brassDark);
  circle(ctx, cx, cy, 138, PAL.cream);
  ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 6 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * 98, cy + Math.sin(a) * 98, 27, '#3a2c14', 'center', '700');
  });
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30;
    ctx.strokeStyle = '#7a6438'; ctx.lineWidth = i % 5 ? 1.4 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 126, cy + Math.sin(a) * 126);
    ctx.lineTo(cx + Math.cos(a) * 134, cy + Math.sin(a) * 134);
    ctx.stroke();
  }
  const hand = (angle, len, width) => {
    ctx.strokeStyle = '#241a0c'; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len); ctx.stroke();
  };
  hand(((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 68, 11);
  hand((47 / 60) * Math.PI * 2 - Math.PI / 2, 104, 7);
  circle(ctx, cx, cy, 11, PAL.brassDark);
  text(ctx, 'E. VANE · 1897', cx, cy + 52, 17, '#7a6438', 'center', '700');
  text(ctx, '11 : 47', cx, cy + 196, 34, PAL.brassHi, 'center', '700', 'ui-monospace, monospace');
  text(ctx, 'The hour the clock forgot — hidden in plain sight.', cx, cy + 232, 16, PAL.dim, 'center', '400');
  return ui;
}

function drawChartClose(ctx) {
  dimBehind(ctx);
  const x = 360, y = 92, w = 560, h = 516;
  const ui = panel(ctx, x, y, w, h, 'THE THREE LIGHTS', 'Elowen’s star chart — the order is smudged away.');
  const cx = x + w / 2, cy = y + 296;
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 210);
  g.addColorStop(0, '#23305e'); g.addColorStop(1, '#101736');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, 198, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 198, 0, Math.PI * 2); ctx.stroke();
  for (const r of [150, 104, 58]) {
    ctx.strokeStyle = 'rgba(217,164,65,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 150; i++) {
    const a = prand(i + 800) * Math.PI * 2, rad = Math.sqrt(prand(i + 900)) * 188;
    ctx.fillStyle = `rgba(255,233,168,${0.3 + prand(i) * 0.7})`;
    ctx.fillRect(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 2.2, 2.2);
  }
  const pts = [[-0.62, 0.3], [-0.3, -0.18], [0.02, 0.12], [0.36, -0.34], [0.64, 0.06]];
  ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach(([px, py], i) => i ? ctx.lineTo(cx + px * 198, cy + py * 198) : ctx.moveTo(cx + px * 198, cy + py * 198));
  ctx.stroke();
  for (const [px, py] of pts) circle(ctx, cx + px * 198, cy + py * 198, 4.5, PAL.star);
  // The three circled symbols, order smudged.
  ['MOON', 'COMET', 'STAR'].forEach((name, i) => {
    const sx = cx - 130 + i * 130;
    ctx.strokeStyle = 'rgba(244,205,114,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(sx, cy + 138, 34, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, name, sx, cy + 130, 17, PAL.brassHi);
    text(ctx, name, sx, cy + 162, 13, PAL.cream, 'center', '700');
    // Smudge over the pencilled number.
    ctx.fillStyle = 'rgba(20,24,52,0.55)';
    ctx.beginPath(); ctx.ellipse(sx, cy + 96, 22, 9, 0.2, 0, Math.PI * 2); ctx.fill();
  });
  text(ctx, 'Circled, but which comes first? Only the sky knows.', cx, y + h - 28, 16, PAL.dim, 'center', '400');
  return ui;
}

export function drawCloseup(ctx, s, t, hover) {
  switch (s.view) {
    case 'keypad': return drawKeypad(ctx, s, t, hover);
    case 'dials': return drawDials(ctx, s, t, hover);
    case 'telescope': return drawTelescope(ctx, s, t);
    case 'note': return drawNote(ctx);
    case 'clock': return drawClockClose(ctx, s);
    case 'chart': return drawChartClose(ctx);
    default: return null;
  }
}

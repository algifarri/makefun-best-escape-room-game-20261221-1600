// SPDX-License-Identifier: MIT
// The room itself: one observatory workroom in a single frame — arched
// window, star chart, bookshelf, grandfather clock stopped at 11:47,
// work desk, telescope, and the triple-locked door. All procedural
// canvas: gradients, grain, lamplight, moonlight. No image assets.

import { W, H, PAL } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function text(ctx, str, x, y, size, color, align = 'left', weight = '600', font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
// Deterministic pseudo-random from an integer seed (stable grain/stars).
export const prand = (n) => {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function wallAndFloor(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PAL.wallTop); g.addColorStop(1, PAL.wallBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
  // Damask diamonds, faint.
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#cbb8ff';
  for (let y = 40; y < 470; y += 56) for (let x = 28; x < W; x += 56) {
    const ox = ((y / 56) % 2) * 28;
    ctx.beginPath();
    ctx.moveTo(x + ox, y - 9); ctx.lineTo(x + ox + 7, y); ctx.lineTo(x + ox, y + 9); ctx.lineTo(x + ox - 7, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Wainscot + picture rail.
  ctx.fillStyle = PAL.wainscot; ctx.fillRect(0, 470, W, 90);
  ctx.fillStyle = '#171126'; ctx.fillRect(0, 466, W, 5);
  ctx.strokeStyle = 'rgba(203,184,255,0.10)'; ctx.lineWidth = 2;
  for (let x = 30; x < W - 60; x += 118) { ctx.strokeRect(x, 486, 92, 58); }
  ctx.fillStyle = '#171126'; ctx.fillRect(0, 556, W, 6);
  // Floorboards in perspective.
  const fg = ctx.createLinearGradient(0, 560, 0, H);
  fg.addColorStop(0, PAL.floorA); fg.addColorStop(1, PAL.floorB);
  ctx.fillStyle = fg; ctx.fillRect(0, 560, W, H - 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath(); ctx.moveTo(i * 80, 562); ctx.lineTo(i * 80 + (i - 8) * 26, H); ctx.stroke();
  }
  for (const y of [592, 632, 680]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = '#ffd9a0';
  for (let i = 0; i < 90; i++) ctx.fillRect(prand(i) * W, 566 + prand(i + 90) * 140, 26, 2);
  ctx.restore();
  // Moonlight shaft from the window.
  const shaft = ctx.createLinearGradient(180, 120, 560, 640);
  shaft.addColorStop(0, 'rgba(190,205,255,0.13)'); shaft.addColorStop(1, 'rgba(190,205,255,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(96, 110); ctx.lineTo(300, 110); ctx.lineTo(640, 660); ctx.lineTo(300, 660);
  ctx.closePath(); ctx.fill();
  // Dust motes drifting in the shaft.
  ctx.save(); ctx.fillStyle = 'rgba(230,235,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = 130 + prand(i + 7) * 420 + Math.sin(t * 0.3 + i) * 6;
    const y = 140 + ((prand(i + 31) * 460 + t * 7 * (0.4 + prand(i))) % 470);
    ctx.globalAlpha = 0.12 + prand(i + 3) * 0.3;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function window_(ctx, t) {
  const x = 66, y = 84, w = 252, h = 372;
  ctx.save();
  // Arch frame.
  ctx.fillStyle = PAL.woodDark;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h); ctx.lineTo(x - 10, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2 + 10, Math.PI, 0);
  ctx.lineTo(x + w + 10, y + h); ctx.closePath(); ctx.fill();
  // Night sky clipped to the arch.
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PAL.nightHi); sky.addColorStop(0.6, PAL.night); sky.addColorStop(1, '#0a0f24');
  ctx.fillStyle = sky; ctx.fillRect(x, y - 40, w, h + 40);
  for (let i = 0; i < 110; i++) {
    const sx = x + prand(i + 200) * w, sy = y - 20 + prand(i + 300) * 330;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
    ctx.globalAlpha = tw * (0.3 + prand(i) * 0.7);
    ctx.fillStyle = PAL.star;
    const r = prand(i + 9) > 0.92 ? 2.2 : 1.2;
    ctx.fillRect(sx, sy, r, r);
  }
  ctx.globalAlpha = 1;
  // Moon with halo and craters.
  const halo = ctx.createRadialGradient(238, 150, 8, 238, 150, 96);
  halo.addColorStop(0, 'rgba(246,236,210,0.5)'); halo.addColorStop(1, 'rgba(246,236,210,0)');
  ctx.fillStyle = halo; ctx.fillRect(130, 44, 216, 216);
  circle(ctx, 238, 150, 34, PAL.moon);
  ctx.fillStyle = 'rgba(190,175,140,0.55)';
  circle(ctx, 226, 138, 7, 'rgba(190,175,140,0.55)');
  circle(ctx, 250, 162, 5, 'rgba(190,175,140,0.5)');
  circle(ctx, 240, 132, 4, 'rgba(190,175,140,0.45)');
  // Rooftops silhouette.
  ctx.fillStyle = '#070b1a';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  const roofs = [[0, 300], [52, 300], [78, 272], [120, 300], [168, 288], [196, 262], [252, 296]];
  for (const [rx, ry] of roofs) ctx.lineTo(x + rx, y + ry);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,196,110,0.9)';
  for (let i = 0; i < 9; i++) ctx.fillRect(x + 18 + prand(i + 50) * 210, y + 306 + prand(i + 60) * 34, 5, 7);
  ctx.restore();
  // Mullions + sill + curtains.
  ctx.strokeStyle = PAL.woodDark; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 32); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  for (const yy of [y + 150, y + 262]) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.fillStyle = PAL.wood; ctx.fillRect(x - 18, y + h, w + 36, 14);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    const cg = ctx.createLinearGradient(cx, 0, cx + (side ? -44 : 44), 0);
    cg.addColorStop(0, PAL.burgundy); cg.addColorStop(1, '#4c1a28');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.quadraticCurveTo(cx + (side ? -40 : 40), y + 180, cx + (side ? -16 : 16), y + h - 30);
    ctx.lineTo(cx, y + h - 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + (side ? -i * 9 : i * 9), y + 10);
      ctx.quadraticCurveTo(cx + (side ? -i * 11 : i * 11), y + 190, cx + (side ? -i * 4 : i * 4), y + h - 34);
      ctx.stroke();
    }
  }
}

function starChart(ctx) {
  const x = 368, y = 128, w = 118, h = 150;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 5, y + 7, w, h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#23305e'); g.addColorStop(1, '#141c3c');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(217,164,65,0.45)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 66, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w / 2, y + 66, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(255,233,168,${0.35 + prand(i + 400) * 0.65})`;
    ctx.fillRect(x + 8 + prand(i + 410) * (w - 16), y + 8 + prand(i + 420) * (h - 40), 2, 2);
  }
  // Constellation polyline.
  const pts = [[0.24, 0.62], [0.4, 0.4], [0.55, 0.52], [0.72, 0.3], [0.82, 0.48]];
  ctx.strokeStyle = 'rgba(255,233,168,0.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  pts.forEach(([px, py], i) => i ? ctx.lineTo(x + px * w, y + py * h) : ctx.moveTo(x + px * w, y + py * h));
  ctx.stroke();
  for (const [px, py] of pts) circle(ctx, x + px * w, y + py * h, 3, PAL.star);
  drawSymbol(ctx, 'MOON', x + 26, y + h - 18, 9, PAL.brassHi);
  drawSymbol(ctx, 'COMET', x + w / 2, y + h - 18, 9, PAL.brassHi);
  drawSymbol(ctx, 'STAR', x + w - 26, y + h - 18, 9, PAL.brassHi);
  text(ctx, 'THE THREE LIGHTS', x + w / 2, y + 16, 10, PAL.cream, 'center', '700');
}

export function drawSymbol(ctx, name, x, y, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r / 5);
  if (name === 'MOON') {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.45, y, r * 0.78, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (name === 'STAR') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (name === 'SUN') {
    circle(ctx, x, y, r * 0.52, color);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  } else { // COMET
    circle(ctx, x + r * 0.35, y - r * 0.35, r * 0.34, color);
    ctx.lineCap = 'round';
    for (const off of [-0.35, 0, 0.35]) {
      ctx.beginPath();
      ctx.moveTo(x + r * 0.2, y - r * 0.2 + off * r * 0.4);
      ctx.lineTo(x - r, y + r * 0.75 + off * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function bookshelf(ctx, lensTaken) {
  const x = 322, y = 300, w = 158, h = 246;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 6, y + 8, w, h);
  ctx.fillStyle = PAL.woodDark; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2c1c0e'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  const spines = ['#7a2e3f', '#2e7f7a', '#c9973f', '#44548c', '#5d3d22', '#6e2438', '#2f5d3a', '#8a5f1e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 16 + shelf * 76;
    let bx = x + 14;
    for (let i = 0; bx < x + w - 26; i++) {
      const bw = 13 + prand(shelf * 40 + i) * 10;
      const bh = 52 + prand(shelf * 40 + i + 9) * 12;
      const hollow = shelf === 1 && i === 4;
      ctx.fillStyle = hollow && lensTaken ? '#1d130a' : spines[(shelf * 3 + i) % spines.length];
      ctx.fillRect(bx, sy + 64 - bh, bw, bh);
      if (!(hollow && lensTaken)) {
        ctx.fillStyle = 'rgba(244,205,114,0.8)';
        ctx.fillRect(bx + 2, sy + 64 - bh + 7, bw - 4, 2);
        ctx.fillRect(bx + 2, sy + 64 - bh + 13, bw - 4, 1.4);
        if (hollow) { ctx.strokeStyle = PAL.brassHi; ctx.lineWidth = 1.6; ctx.strokeRect(bx, sy + 64 - bh, bw, bh); }
      }
      bx += bw + 2.5;
    }
    ctx.fillStyle = PAL.wood; ctx.fillRect(x + 8, sy + 64, w - 16, 8);
  }
  // A brass orrery on top.
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 112, y); ctx.lineTo(x + 112, y - 10); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 112, y - 13, 34, 8, -0.25, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + 112, y - 13, 6, PAL.brassHi);
  circle(ctx, x + 142, y - 20, 4, PAL.teal);
  circle(ctx, x + 84, y - 6, 3.2, PAL.burgundy);
}

function clock(ctx, s, t) {
  const x = 512, y = 118, w = 128, h = 428;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 8, y + 10, w, h);
  const body = ctx.createLinearGradient(x, 0, x + w, 0);
  body.addColorStop(0, '#4c3018'); body.addColorStop(0.5, '#6b4423'); body.addColorStop(1, '#3c2512');
  ctx.fillStyle = body; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#2a1a0b'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 10); ctx.stroke();
  // Hood arch + finials.
  ctx.fillStyle = '#5d3d22';
  ctx.beginPath(); ctx.moveTo(x - 4, y + 26); ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 4, y + 26); ctx.closePath(); ctx.fill();
  for (const fx of [x + 8, x + w / 2, x + w - 8]) { circle(ctx, fx, y - (fx === x + w / 2 ? 26 : 8), 7, PAL.brass); }
  // Dial.
  const cx = x + w / 2, cy = y + 92;
  circle(ctx, cx, cy, 52, PAL.brassDark);
  circle(ctx, cx, cy, 47, PAL.cream);
  circle(ctx, cx, cy, 47, null);
  ctx.strokeStyle = '#b39b62'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 6 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 11, '#3a2c14', 'center', '700');
  });
  // Hands frozen at 11:47 — the clue in plain sight.
  const hand = (angle, len, width) => {
    ctx.strokeStyle = '#241a0c'; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len); ctx.stroke();
  };
  hand(((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 24, 5);   // hour
  hand((47 / 60) * Math.PI * 2 - Math.PI / 2, 36, 3.4);              // minute
  circle(ctx, cx, cy, 4.5, PAL.brassDark);
  // Winding hole.
  circle(ctx, cx, cy + 34, 5, '#241a0c');
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy + 34, 5, 0, Math.PI * 2); ctx.stroke();
  // Glass trunk: pendulum + weights.
  const gx = x + 22, gy = y + 162, gw = w - 44, gh = 196;
  ctx.fillStyle = '#1a1208'; rr(ctx, gx, gy, gw, gh, 6); ctx.fill();
  const swing = s.flags.clockWound ? Math.sin(s.clockSwing) * 0.32 : 0.06;
  ctx.save(); ctx.translate(cx, gy + 8); ctx.rotate(swing);
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 138); ctx.stroke();
  const bob = ctx.createRadialGradient(-6, 132, 3, 0, 142, 24);
  bob.addColorStop(0, PAL.brassHi); bob.addColorStop(1, PAL.brassDark);
  ctx.fillStyle = bob; ctx.beginPath(); ctx.arc(0, 142, 21, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  for (const wx of [gx + 14, gx + gw - 14]) {
    ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(wx, gy + 4); ctx.lineTo(wx, gy + 104); ctx.stroke();
    ctx.fillStyle = PAL.brassDark; rr(ctx, wx - 6, gy + 104, 12, 44, 5); ctx.fill();
  }
  ctx.fillStyle = 'rgba(200,220,255,0.08)';
  ctx.beginPath(); ctx.moveTo(gx + 8, gy + gh); ctx.lineTo(gx + 34, gy); ctx.lineTo(gx + 52, gy); ctx.lineTo(gx + 26, gy + gh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a1a0b'; ctx.lineWidth = 3; rr(ctx, gx, gy, gw, gh, 6); ctx.stroke();
  // Base compartment.
  const by = y + h - 56;
  ctx.fillStyle = s.flags.clockWound && !s.flags.brassTaken ? '#20140a' : '#4c3018';
  rr(ctx, x + 14, by, w - 28, 42, 5); ctx.fill();
  ctx.strokeStyle = '#2a1a0b'; ctx.lineWidth = 2.5; rr(ctx, x + 14, by, w - 28, 42, 5); ctx.stroke();
  if (s.flags.clockWound && !s.flags.brassTaken) {
    drawKey(ctx, cx, by + 21, 1.15, PAL.brassHi);
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.strokeStyle = `rgba(244,205,114,${0.35 + pulse * 0.45})`; ctx.lineWidth = 2;
    rr(ctx, x + 10, by - 4, w - 20, 50, 7); ctx.stroke();
  } else {
    circle(ctx, cx, by + 21, 4, PAL.brass);
  }
}

export function drawKey(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-13, 0, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(17, 0); ctx.stroke();
  ctx.fillRect(10, 0, 3.4, 8); ctx.fillRect(16, 0, 3.4, 11);
  ctx.restore();
}

function desk(ctx, s, t) {
  const x = 664, y = 392;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 6, 540, 252, 10);
  // Legs + body.
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x + 10, y + 60, 14, 96); ctx.fillRect(x + 228, y + 60, 14, 96);
  const body = ctx.createLinearGradient(0, y, 0, y + 92);
  body.addColorStop(0, '#6b4423'); body.addColorStop(1, '#472c15');
  ctx.fillStyle = body; ctx.fillRect(x, y + 14, 252, 78);
  ctx.fillStyle = '#7d5730'; ctx.fillRect(x - 8, y, 268, 16);
  ctx.fillStyle = 'rgba(255,220,170,0.14)'; ctx.fillRect(x - 8, y, 268, 4);
  // Drawer front (opens).
  const dx = 688, dy = 418, dw = 196, dh = 60;
  if (s.flags.drawerOpen) {
    ctx.fillStyle = '#241608'; ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = '#8a683c'; ctx.fillRect(dx - 6, dy + 30, dw + 12, 38);
    ctx.fillStyle = '#a37c46'; ctx.fillRect(dx - 6, dy + 30, dw + 12, 8);
    // Gears + oil bottle inside.
    for (const [gx, gy, gr] of [[dx + 44, dy + 24, 13], [dx + 84, dy + 20, 9], [dx + 150, dy + 22, 11]]) {
      ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * gr * 0.4, gy + Math.sin(a) * gr * 0.4);
        ctx.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr); ctx.stroke();
      }
    }
    text(ctx, 'drawer open', dx + dw / 2, dy + 52, 11, PAL.cream, 'center', '700');
  } else {
    ctx.fillStyle = '#5d3d22'; rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = '#33200f'; ctx.lineWidth = 2.5; rr(ctx, dx, dy, dw, dh, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(244,205,114,0.35)'; ctx.lineWidth = 1.4;
    rr(ctx, dx + 10, dy + 9, dw - 20, dh - 18, 3); ctx.stroke();
    circle(ctx, dx + dw / 2, dy + dh / 2 - 6, 7, PAL.brassDark);
    ctx.fillStyle = '#241a0c'; ctx.fillRect(dx + dw / 2 - 2, dy + dh / 2 - 8, 4, 10);
    text(ctx, 'LOCKED DRAWER', dx + dw / 2, dy + dh - 13, 10, PAL.brassHi, 'center', '700');
  }
  // On the desk: escapement wheels, papers, ink, calipers.
  for (const [gx, gr] of [[700, 15], [742, 11], [776, 18]]) {
    ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(gx, y - 8, gr, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.05;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * 3, y - 8 + Math.sin(a) * 3);
      ctx.lineTo(gx + Math.cos(a) * gr, y - 8 + Math.sin(a) * gr); ctx.stroke();
    }
    circle(ctx, gx, y - 8, 3, PAL.brassHi);
  }
  ctx.save(); ctx.translate(848, y - 4); ctx.rotate(-0.08);
  ctx.fillStyle = PAL.paper; ctx.fillRect(-34, -12, 68, 26);
  ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28, -6 + i * 6); ctx.lineTo(24 - i * 5, -6 + i * 6); ctx.stroke(); }
  ctx.restore();
  circle(ctx, 896, y - 6, 7, '#1c2438');
  ctx.fillStyle = PAL.brass; ctx.fillRect(892, y - 16, 8, 6);
  // Oil lamp with living flame.
  const lx = 833, ly = 378;
  const glow = ctx.createRadialGradient(lx, ly - 34, 4, lx, ly - 34, 150);
  glow.addColorStop(0, `rgba(255,184,92,${0.34 + Math.sin(t * 9) * 0.03})`);
  glow.addColorStop(1, 'rgba(255,184,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 150, ly - 184, 300, 300);
  ctx.fillStyle = PAL.brassDark;
  ctx.beginPath(); ctx.moveTo(lx - 17, ly); ctx.lineTo(lx + 17, ly); ctx.lineTo(lx + 9, ly - 14); ctx.lineTo(lx - 9, ly - 14); ctx.closePath(); ctx.fill();
  ctx.fillRect(lx - 3, ly - 30, 6, 17);
  const flick = Math.sin(t * 11) * 1.6 + Math.sin(t * 23) * 0.8;
  const flame = ctx.createRadialGradient(lx + flick, ly - 42, 1, lx, ly - 40, 17);
  flame.addColorStop(0, '#fff3c4'); flame.addColorStop(0.45, '#ffb85c'); flame.addColorStop(1, 'rgba(230,110,40,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.ellipse(lx + flick * 0.5, ly - 42, 7.5, 15, flick * 0.02, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(lx, ly - 40, 11, 21, 0, 0, Math.PI * 2); ctx.stroke();
}

function telescope(ctx, s) {
  const bx = 958, by = 520;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(bx, by + 22, 86, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Tripod.
  ctx.strokeStyle = '#3c2512'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [fx, fy] of [[bx - 74, by + 20], [bx + 66, by + 20], [bx + 4, by + 26]]) {
    ctx.beginPath(); ctx.moveTo(bx, by - 118); ctx.lineTo(fx, fy); ctx.stroke();
  }
  ctx.strokeStyle = PAL.brassDark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx - 46, by - 40); ctx.lineTo(bx + 42, by - 40); ctx.stroke();
  // Tube aimed up-left toward the window sky.
  ctx.save(); ctx.translate(bx, by - 128); ctx.rotate(0.62);
  const tube = ctx.createLinearGradient(0, -17, 0, 17);
  tube.addColorStop(0, '#e8bc62'); tube.addColorStop(0.5, '#b9832f'); tube.addColorStop(1, '#7d5518');
  ctx.fillStyle = tube; rr(ctx, -118, -16, 196, 32, 9); ctx.fill();
  ctx.fillStyle = '#5d3d22'; rr(ctx, -40, -18, 26, 36, 5); ctx.fill();
  ctx.fillStyle = PAL.brassDark; rr(ctx, -132, -20, 20, 40, 6); ctx.fill();
  // Objective: glass if the lens is fitted, hollow dark if not.
  if (s.flags.lensFitted) {
    const lens = ctx.createRadialGradient(-124, -6, 2, -122, 0, 17);
    lens.addColorStop(0, '#cfe8ff'); lens.addColorStop(0.6, '#5d8fc9'); lens.addColorStop(1, '#274a75');
    ctx.fillStyle = lens;
    ctx.beginPath(); ctx.ellipse(-122, 0, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#120c06';
    ctx.beginPath(); ctx.ellipse(-122, 0, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#33200f'; rr(ctx, 78, -8, 34, 16, 5); ctx.fill();
  circle(ctx, 116, 0, 7, PAL.brassDark);
  ctx.restore();
  circle(ctx, bx, by - 128, 13, PAL.brassDark);
  circle(ctx, bx, by - 128, 7, PAL.brassHi);
  text(ctx, s.flags.lensFitted ? 'LENS FITTED' : 'LENS MISSING', bx, by + 44, 11,
    s.flags.lensFitted ? PAL.good : '#e8a05c', 'center', '700');
}

function armchairAndRug(ctx, s) {
  // Rug with lifted corner.
  const rx = 470, ry = 548, rw = 330, rh = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(rx + rw / 2, ry + rh - 2, rw / 2, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.rug; rr(ctx, rx, ry, rw, rh, 8); ctx.fill();
  ctx.strokeStyle = PAL.rugTrim; ctx.lineWidth = 3; rr(ctx, rx + 9, ry + 9, rw - 18, rh - 18, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,0.5)'; ctx.lineWidth = 1.6;
  rr(ctx, rx + 22, ry + 20, rw - 44, rh - 40, 5); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = PAL.rugTrim;
  for (let i = 0; i < 9; i++) {
    const dx = rx + 46 + i * 30;
    ctx.beginPath();
    ctx.moveTo(dx, ry + rh / 2 - 11); ctx.lineTo(dx + 9, ry + rh / 2); ctx.lineTo(dx, ry + rh / 2 + 11); ctx.lineTo(dx - 9, ry + rh / 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (s.flags.rugLifted) {
    ctx.fillStyle = '#8a4a56';
    ctx.beginPath();
    ctx.moveTo(rx + 4, ry + rh - 6); ctx.lineTo(rx + 96, ry + rh - 6); ctx.lineTo(rx + 30, ry + rh - 52);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PAL.rugTrim; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'key was here', rx + 118, ry + rh - 16, 11, PAL.cream, 'left', '700');
  } else {
    // A suspiciously raised corner with a glint beneath.
    ctx.fillStyle = '#7d2c40';
    ctx.beginPath();
    ctx.moveTo(rx + 4, ry + rh - 6); ctx.lineTo(rx + 62, ry + rh - 6); ctx.lineTo(rx + 4, ry + rh - 44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(244,205,114,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Armchair + side table + cold tea.
  const ax = 92, ay = 452;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(ax + 100, ay + 132, 104, 13, 0, 0, Math.PI * 2); ctx.fill();
  const chair = ctx.createLinearGradient(0, ay, 0, ay + 128);
  chair.addColorStop(0, '#31544f'); chair.addColorStop(1, '#1d3733');
  ctx.fillStyle = chair; rr(ctx, ax + 26, ay, 148, 96, 26); ctx.fill();
  ctx.fillStyle = '#27463f'; rr(ctx, ax + 42, ay + 16, 116, 66, 18); ctx.fill();
  ctx.fillStyle = '#3a635c';
  rr(ctx, ax + 6, ay + 52, 44, 76, 18); ctx.fill();
  rr(ctx, ax + 150, ay + 52, 44, 76, 18); ctx.fill();
  ctx.fillStyle = '#43706a'; rr(ctx, ax + 44, ay + 78, 112, 34, 12); ctx.fill();
  ctx.fillStyle = PAL.burgundy; rr(ctx, ax + 66, ay + 58, 52, 40, 9); ctx.fill();
  ctx.strokeStyle = PAL.rugTrim; ctx.lineWidth = 2; rr(ctx, ax + 66, ay + 58, 52, 40, 9); ctx.stroke();
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(ax + 30, ay + 124, 12, 16); ctx.fillRect(ax + 158, ay + 124, 12, 16);
  // Fern in a brass pot.
  const px = 1008, py = 540;
  ctx.fillStyle = PAL.brassDark;
  ctx.beginPath(); ctx.moveTo(px - 26, py); ctx.lineTo(px + 26, py); ctx.lineTo(px + 18, py - 44); ctx.lineTo(px - 18, py - 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.brass; ctx.fillRect(px - 28, py - 50, 56, 9);
  ctx.strokeStyle = '#2f7a4a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 52 + prand(i + 77) * 34;
    ctx.beginPath(); ctx.moveTo(px, py - 48);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.6, py - 48 + Math.sin(a) * len * 0.8,
      px + Math.cos(a) * len, py - 48 + Math.sin(a) * len + 16);
    ctx.stroke();
  }
}

function door(ctx, s, t) {
  const x = 1078, y = 168, w = 150, h = 372;
  // Frame + step.
  ctx.fillStyle = '#241608'; ctx.fillRect(x - 14, y - 16, w + 28, h + 22);
  ctx.fillStyle = PAL.woodDark; ctx.fillRect(x - 14, y - 16, w + 28, 14);
  // Light beyond, revealed as the door swings.
  if (s.doorSwing > 0 || s.flags.escaped) {
    const lg = ctx.createLinearGradient(x, y, x + w, y + h);
    lg.addColorStop(0, '#ffe9b8'); lg.addColorStop(1, '#f4b95c');
    ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(x + 20, y + h); ctx.lineTo(x + w / 2, y + 40); ctx.lineTo(x + w - 16, y + h); ctx.closePath(); ctx.fill();
    // Hallway beyond: steps down and a hanging lantern.
    ctx.fillStyle = 'rgba(122,74,28,0.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 18 + i * 8, y + h - 58 + i * 15, w - 36 - i * 16, 7);
    ctx.strokeStyle = 'rgba(90,52,16,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + 44); ctx.stroke();
    circle(ctx, x + w / 2, y + 62, 17, 'rgba(255,214,140,0.95)');
    ctx.strokeStyle = 'rgba(90,52,16,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 17, 0, Math.PI * 2); ctx.stroke();
  }
  const swing = s.flags.escaped ? Math.max(s.doorSwing, 0.001) : 0;
  const dw = w * (1 - swing * 0.86);
  ctx.save();
  if (swing > 0) { ctx.translate(x, 0); ctx.transform(1, swing * 0.06, 0, 1, 0, 0); ctx.translate(-x, 0); }
  const dg = ctx.createLinearGradient(x, 0, x + dw, 0);
  dg.addColorStop(0, '#54381d'); dg.addColorStop(0.5, '#6e4a26'); dg.addColorStop(1, '#452c14');
  ctx.fillStyle = dg; ctx.fillRect(x, y, dw, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (dw / 5) * i, y); ctx.lineTo(x + (dw / 5) * i, y + h); ctx.stroke();
  }
  // Raised panels.
  for (const py of [y + 26, y + 150, y + 262]) {
    ctx.strokeStyle = '#33200f'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 18, py, Math.max(10, dw - 36), py === y + 150 ? 84 : 96);
    ctx.strokeStyle = 'rgba(244,205,114,0.22)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x + 24, py + 6, Math.max(8, dw - 48), (py === y + 150 ? 84 : 96) - 12);
  }
  // Iron bands + studs.
  for (const by of [y + 52, y + h - 64]) {
    ctx.fillStyle = PAL.ironDark; ctx.fillRect(x, by, dw, 15);
    ctx.fillStyle = PAL.iron;
    for (let i = 0; i < 6; i++) circle(ctx, x + 14 + i * (dw - 24) / 5, by + 7.5, 3, PAL.iron);
  }
  ctx.restore();
  if (swing > 0.55) return; // locks are behind the open door
  const f = s.flags;
  // Lock 1: brass padlock on a hasp (left).
  ctx.fillStyle = PAL.ironDark; ctx.fillRect(1086, 330, 74, 16);
  ctx.save(); ctx.translate(1123, 392); ctx.rotate(f.padlockOpen ? 0.5 : 0);
  ctx.strokeStyle = PAL.iron; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, -18, 17, Math.PI, f.padlockOpen ? Math.PI * 1.75 : Math.PI * 2); ctx.stroke();
  const pg = ctx.createLinearGradient(0, -14, 0, 34);
  pg.addColorStop(0, '#e8bc62'); pg.addColorStop(1, '#9c6d24');
  ctx.fillStyle = pg; rr(ctx, -24, -14, 48, 48, 8); ctx.fill();
  ctx.strokeStyle = PAL.brassDark; ctx.lineWidth = 2.4; rr(ctx, -24, -14, 48, 48, 8); ctx.stroke();
  circle(ctx, 0, 6, 6, '#3a2a0c');
  ctx.fillStyle = '#3a2a0c'; ctx.fillRect(-2.4, 6, 4.8, 13);
  ctx.restore();
  text(ctx, f.padlockOpen ? 'PADLOCK OPEN ✓' : '1 · PADLOCK', 1123, 448, 11.5,
    f.padlockOpen ? PAL.good : PAL.brassHi, 'center', '700');
  // Lock 2: keypad (right).
  const kx = 1162, ky = 300;
  ctx.fillStyle = '#1a2030'; rr(ctx, kx, ky, 58, 92, 8); ctx.fill();
  ctx.strokeStyle = f.keypadOpen ? PAL.good : PAL.iron; ctx.lineWidth = 2.4;
  rr(ctx, kx, ky, 58, 92, 8); ctx.stroke();
  ctx.fillStyle = f.keypadOpen ? '#1d4a2a' : '#0e2a22';
  rr(ctx, kx + 8, ky + 8, 42, 20, 4); ctx.fill();
  text(ctx, f.keypadOpen ? '1147 ✓' : '• • • •', kx + 29, ky + 18, 13,
    f.keypadOpen ? PAL.good : '#7fe8c9', 'center', '700', 'ui-monospace, monospace');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#2c3550';
    rr(ctx, kx + 8 + c * 15, ky + 36 + r * 14, 12, 11, 3); ctx.fill();
  }
  text(ctx, f.keypadOpen ? 'KEYPAD OPEN ✓' : '2 · KEYPAD', kx + 29, ky + 108, 11.5,
    f.keypadOpen ? PAL.good : PAL.brassHi, 'center', '700');
  // Lock 3: symbol dials (bottom).
  const dx = 1086, dy = 462;
  ctx.fillStyle = '#241a30'; rr(ctx, dx, dy, 138, 54, 9); ctx.fill();
  ctx.strokeStyle = f.dialOpen ? PAL.good : PAL.brass; ctx.lineWidth = 2.4;
  rr(ctx, dx, dy, 138, 54, 9); ctx.stroke();
  const names = ['MOON', 'STAR', 'COMET', 'SUN'];
  s.dials.forEach((d, i) => {
    const cx = dx + 28 + i * 42;
    circle(ctx, cx, dy + 27, 19, '#171126');
    ctx.strokeStyle = PAL.brassDark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, dy + 27, 19, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, names[d], cx, dy + 27, 11, f.dialOpen ? PAL.good : PAL.brassHi);
  });
  text(ctx, f.dialOpen ? 'DIALS OPEN ✓' : '3 · SYMBOL DIALS', dx + 69, dy + 68, 11.5,
    f.dialOpen ? PAL.good : PAL.brassHi, 'center', '700');
  // (No knob: Elowen's three locks are the only way through.)
}

export function drawRoom(ctx, s, t) {
  wallAndFloor(ctx, t);
  window_(ctx, t);
  starChart(ctx);
  bookshelf(ctx, s.inventory.includes('lens'));
  clock(ctx, s, t);
  desk(ctx, s, t);
  telescope(ctx, s);
  armchairAndRug(ctx, s);
  door(ctx, s, t);
  // Vignette.
  const v = ctx.createRadialGradient(W / 2, H / 2 - 40, 340, W / 2, H / 2, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,3,12,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // Sparkle fx.
  for (const p of s.fx) {
    const a = 1 - p.t / 1.1;
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < 10; i++) {
      const ang = i * Math.PI / 5 + p.t * 2;
      const rad = 8 + p.t * 46;
      drawSymbol(ctx, 'STAR', p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad - p.t * 22,
        5, p.kind === 'green' ? PAL.good : PAL.brassHi);
    }
    ctx.restore();
  }
}

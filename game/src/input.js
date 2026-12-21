// SPDX-License-Identifier: MIT
// Mouse + keyboard routing: room hotspots, inventory tray, HUD buttons,
// close-up controls, title cards. Hit shapes come from the same layout
// constants the renderers draw with, so what you see is what you click.

import { HOTSPOTS } from './config.js';
import { interact, keypadPress, dialTurn, pullLever, useHint, selectItem } from './state.js';
import { HUD_BUTTONS, inventorySlots, difficultyCards, START_BTN, AGAIN_BTN } from './hud.js';
import { keypadButtons, dialButtons, LEVER, KEYPAD_BOX, DIAL_BOX } from './closeups.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// What is under the pointer right now? Returns a tagged hit or null.
export function hitTest(s, x, y, ui) {
  if (s.screen === 'title') {
    for (const card of difficultyCards()) if (inRect(x, y, card)) return { kind: 'difficulty', diff: card.diff };
    if (inRect(x, y, START_BTN)) return { kind: 'start', id: 'start' };
    return null;
  }
  if (s.screen === 'win' || s.screen === 'lose') {
    if (inRect(x, y, AGAIN_BTN)) return { kind: 'again', id: 'again' };
    return null;
  }
  // Close-up views sit above the room.
  if (s.view !== 'room') {
    if (s.view === 'keypad') {
      for (const b of keypadButtons()) if (inRect(x, y, b)) return { kind: 'key', key: b.key };
    }
    if (s.view === 'dials') {
      for (const d of dialButtons()) {
        if (Math.hypot(x - d.cx, y - d.cy) <= d.r + 14) return { kind: 'dial', index: d.index };
      }
      if (inRect(x, y, LEVER)) return { kind: 'lever', lever: true };
    }
    if (ui && ui.close && inRect(x, y, ui.close)) return { kind: 'close' };
    // Clicking outside a panel also steps back.
    const box = s.view === 'keypad' ? KEYPAD_BOX : s.view === 'dials' ? DIAL_BOX : null;
    if (box && !inRect(x, y, box)) return { kind: 'close' };
    return null;
  }
  for (const b of HUD_BUTTONS) if (inRect(x, y, b)) return { kind: 'hud', id: b.id };
  for (const slot of inventorySlots(s)) if (inRect(x, y, slot)) return { kind: 'item', item: slot.item };
  for (const spot of HOTSPOTS) if (inRect(x, y, spot)) return { kind: 'hotspot', id: spot.id, label: spot.label };
  return null;
}

// Apply a click. `hooks` lets main.js own screen changes and sound.
export function applyHit(s, hit, hooks) {
  if (!hit) return;
  switch (hit.kind) {
    case 'difficulty': hooks.chooseDifficulty(hit.diff.id); hooks.sound('tap'); break;
    case 'start': hooks.start(); break;
    case 'again': hooks.again(); break;
    case 'close': s.view = 'room'; hooks.sound('tap'); break;
    case 'key': hooks.sound(keypadPress(s, hit.key)); break;
    case 'dial': hooks.sound(dialTurn(s, hit.index, hooks.shift ? -1 : 1)); break;
    case 'lever': hooks.sound(pullLever(s)); break;
    case 'item': hooks.sound(selectItem(s, hit.item)); break;
    case 'hotspot': hooks.sound(interact(s, hit.id)); break;
    case 'hud':
      if (hit.id === 'hint') hooks.sound(useHint(s));
      else if (hit.id === 'help') hooks.toggleHelp();
      else if (hit.id === 'mute') hooks.toggleMute();
      break;
    default: break;
  }
}

// Keyboard: returns true when the key was consumed.
export function applyKey(s, key, hooks) {
  const k = key.toLowerCase();
  if (hooks.helpOpen) {
    if (k === 'escape' || k === '?' || k === 'h') { hooks.toggleHelp(false); return true; }
    return false;
  }
  if (s.screen === 'title') {
    if (k === 'enter' || k === ' ') { hooks.start(); return true; }
    if (['1', '2', '3'].includes(k)) {
      hooks.chooseDifficulty(['relaxed', 'standard', 'midnight'][Number(k) - 1]);
      return true;
    }
    return false;
  }
  if (s.screen === 'win' || s.screen === 'lose') {
    if (k === 'enter' || k === 'r') { hooks.again(); return true; }
    return false;
  }
  if (k === 'escape') {
    if (s.view !== 'room') { s.view = 'room'; hooks.sound('tap'); }
    else if (s.selected) s.selected = null;
    return true;
  }
  if (k === 'm') { hooks.toggleMute(); return true; }
  if (k === '?') { hooks.toggleHelp(true); return true; }
  if (s.view === 'keypad') {
    if (/^[0-9]$/.test(k)) { hooks.sound(keypadPress(s, k)); return true; }
    if (k === 'enter') { hooks.sound(keypadPress(s, 'E')); return true; }
    if (k === 'backspace' || k === 'c') { hooks.sound(keypadPress(s, 'C')); return true; }
    return false;
  }
  if (s.view === 'dials') {
    if (['1', '2', '3'].includes(k)) { hooks.dialFocus = Number(k) - 1; return true; }
    if (k === 'arrowright' || k === 'arrowup') { hooks.sound(dialTurn(s, hooks.dialFocus, 1)); return true; }
    if (k === 'arrowleft' || k === 'arrowdown') { hooks.sound(dialTurn(s, hooks.dialFocus, -1)); return true; }
    if (k === 'enter' || k === ' ') { hooks.sound(pullLever(s)); return true; }
    return false;
  }
  if (s.view !== 'room') return false;
  if (k === 'h') { hooks.sound(useHint(s)); return true; }
  if (k === 'tab') { hooks.cycleHotspot(hooks.shift ? -1 : 1); return true; }
  if ((k === 'enter' || k === ' ') && hooks.focusedHotspot) {
    hooks.sound(interact(s, hooks.focusedHotspot));
    return true;
  }
  if (/^[1-5]$/.test(k)) {
    const item = s.inventory[Number(k) - 1];
    if (item) { hooks.sound(selectItem(s, item)); return true; }
  }
  if (k === 'r') { hooks.again(); return true; }
  return false;
}

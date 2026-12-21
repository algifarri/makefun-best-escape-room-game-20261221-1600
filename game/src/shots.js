// SPDX-License-Identifier: MIT
// Screenshot staging (?shot=cover|keypad|telescope|win). Each scene is
// reached by playing the real puzzle through state.js — no mock state,
// no separate art — so every screenshot is a render of the game's own
// code in a state a player can genuinely reach.

import { newGame, interact, selectItem, keypadPress, dialTurn, pullLever } from './state.js';

function begun() {
  const s = newGame('standard');
  s.screen = 'play';
  return s;
}
// Rug -> iron key -> drawer -> crank + note -> wind clock -> brass key.
function toBrassKey(s) {
  interact(s, 'rug');
  interact(s, 'drawer');
  interact(s, 'clock');   // winds it
  interact(s, 'clock');   // takes the brass key
  return s;
}
function toLens(s) {
  interact(s, 'bookshelf');
  return s;
}

export const SHOTS = {
  // Cover: mid-escape room. Drawer open, clock wound and ticking,
  // padlock already sprung (1 of 3 locks), tray holding four finds,
  // checklist half-ticked, brass key in hand.
  cover() {
    const s = toLens(toBrassKey(begun()));
    interact(s, 'padlock');
    interact(s, 'telescope');   // lens fitted, sky read
    s.view = 'room';
    s.elapsed = 214; s.timeLeft = 600 - 214;
    s.selected = 'lens';
    s.message = 'Padlock open, lens fitted. Now the keypad: the hour she left, in plain sight.';
    s.messageAt = s.elapsed;
    s.toast = null;
    return s;
  },
  // Keypad close-up, three digits of the stopped hour entered.
  keypad() {
    const s = toBrassKey(begun());
    interact(s, 'padlock');
    interact(s, 'keypad');
    for (const d of '114') keypadPress(s, d);
    s.elapsed = 268; s.timeLeft = 600 - 268;
    s.message = 'Four digits. The clock has been showing them all along.';
    s.messageAt = s.elapsed;
    s.toast = null;
    return s;
  },
  // Through the telescope: the three lights in their order.
  telescope() {
    const s = toLens(toBrassKey(begun()));
    interact(s, 'padlock');
    interact(s, 'keypad');
    for (const d of '1147') keypadPress(s, d);
    keypadPress(s, 'E');
    interact(s, 'telescope');   // fits the lens, opens the sky view
    s.elapsed = 331; s.timeLeft = 600 - 331;
    s.toast = null;
    return s;
  },
  // The door wide open, dawn beyond, final tally.
  win() {
    const s = toLens(toBrassKey(begun()));
    interact(s, 'padlock');
    interact(s, 'keypad');
    for (const d of '1147') keypadPress(s, d);
    keypadPress(s, 'E');
    interact(s, 'telescope');
    s.view = 'room';
    interact(s, 'dials');
    // STAR·SUN·MOON -> MOON·COMET·STAR
    dialTurn(s, 0, -1);          // STAR -> MOON
    dialTurn(s, 1, -1);          // SUN -> COMET
    dialTurn(s, 2, 1);           // MOON -> STAR
    pullLever(s);
    s.elapsed = 402; s.timeLeft = 600 - 402;
    interact(s, 'door');
    s.doorSwing = 1;
    s.toast = null;
    return s;
  },
};

export function shotState(name) {
  const make = SHOTS[name];
  if (!make) return null;
  const s = make();
  s.fx = [];        // no frozen sparkles in a still frame
  s.toast = null;
  return s;
}

// Re-exported so main.js can keep the tray selection honest in shots.
export { selectItem };

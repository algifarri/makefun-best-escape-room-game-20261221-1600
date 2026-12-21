// SPDX-License-Identifier: MIT
// Puzzle state machine for The Clockmaker's Last Hour. DOM-free and
// deterministic, so the whole escape can be solved headlessly in a test:
// rug -> iron key -> drawer -> crank + note -> wind clock -> brass key
// -> padlock; clock face 11:47 -> keypad; hollow book -> lens ->
// telescope -> MOON/COMET/STAR dials -> door.

import { DIFFICULTIES, KEYPAD_CODE, DIAL_SYMBOLS, DIAL_SOLUTION, HINTS, ITEMS } from './config.js';

export function newGame(difficultyId = 'standard') {
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[1];
  return {
    screen: 'title',           // title | play | win | lose
    view: 'room',              // room | keypad | dials | telescope | note | clock | chart
    difficulty: diff,
    timeLeft: diff.minutes * 60,
    elapsed: 0,
    inventory: [],             // item ids, in pickup order
    selected: null,            // item id armed for use
    flags: {
      rugLifted: false, drawerOpen: false, clockWound: false,
      brassTaken: false, lensFitted: false, skyRead: false,
      padlockOpen: false, keypadOpen: false, dialOpen: false,
      escaped: false,
    },
    keypadEntry: '',
    keypadError: 0,            // seconds of red flash left
    dials: [1, 3, 0],          // STAR · SUN · MOON — deliberately wrong
    dialShake: 0,
    hintsUsed: 0,
    hintLevel: {},             // stage -> times hinted
    clicks: 0,
    message: '',
    messageAt: -99,
    toast: null,               // { item } pickup banner
    toastAt: -99,
    fx: [],                    // transient sparkles {x,y,t,kind}
    doorSwing: 0,              // 0 shut .. 1 wide open (win animation)
    clockSwing: 0,             // pendulum phase once wound
  };
}

export const has = (s, item) => s.inventory.includes(item);
export const locksOpen = (s) =>
  (s.flags.padlockOpen ? 1 : 0) + (s.flags.keypadOpen ? 1 : 0) + (s.flags.dialOpen ? 1 : 0);

export function objectiveDone(s, id) {
  const f = s.flags;
  switch (id) {
    case 'iron': return f.drawerOpen;
    case 'crank': return f.clockWound;
    case 'brass': return f.padlockOpen;
    case 'keypad': return f.keypadOpen;
    case 'dials': return f.dialOpen;
    case 'escape': return f.escaped;
    default: return false;
  }
}

// Which hint stage the player is on: the first unfinished link in the chain.
export function hintStage(s) {
  const f = s.flags;
  if (!f.drawerOpen) return has(s, 'iron-key') ? 1 : 0;
  if (!f.clockWound) return 2;
  if (!f.padlockOpen) return 3;
  if (!f.keypadOpen) return 4;
  if (!f.dialOpen) return 5;
  return 6;
}

function say(s, text) { s.message = text; s.messageAt = s.elapsed; }
function give(s, item) {
  if (!has(s, item)) s.inventory.push(item);
  s.toast = { item }; s.toastAt = s.elapsed;
  s.selected = item;
}
function sparkle(s, x, y, kind = 'gold') { s.fx.push({ x, y, t: 0, kind }); }

// Every room click funnels through here. Returns a sound cue name or null.
export function interact(s, id) {
  if (s.screen !== 'play') return null;
  s.clicks++;
  const f = s.flags;
  const sel = s.selected;
  switch (id) {
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true; give(s, 'iron-key'); sparkle(s, 560, 590);
        say(s, 'Under the rug corner: a small iron key, still warm from the floorboards.');
        return 'pickup';
      }
      say(s, 'Dust, a bent nail, and the outline where the key lay.'); return 'tap';
    case 'drawer':
      if (f.drawerOpen) { say(s, 'The drawer holds clock oil, spare gears, and Elowen’s tidy handwriting.'); return 'tap'; }
      if (sel === 'iron-key' || has(s, 'iron-key')) {
        f.drawerOpen = true; give(s, 'crank');
        if (!has(s, 'note')) s.inventory.push('note');
        sparkle(s, 786, 450);
        say(s, 'The iron key turns. Inside: a winding crank — and a note in Elowen’s hand.');
        return 'unlock';
      }
      say(s, 'Locked. A small keyhole, polished bright by use.'); return 'locked';
    case 'clock':
      if (!f.clockWound) {
        if (sel === 'crank' || has(s, 'crank')) {
          f.clockWound = true; sparkle(s, 576, 300); sparkle(s, 576, 480);
          say(s, 'The crank bites. Gears wake, the pendulum swings — and the base clicks open.');
          return 'chime';
        }
        s.view = 'clock';
        say(s, 'Stopped at 11:47. A square winding hole waits below the dial.');
        return 'tap';
      }
      if (!f.brassTaken) {
        f.brassTaken = true; give(s, 'brass-key'); sparkle(s, 576, 500);
        say(s, 'In the clock’s base, nested in felt: a heavy brass key.');
        return 'pickup';
      }
      s.view = 'clock';
      say(s, 'Tick. Tock. It remembers 11:47 the way a scar remembers a knife.');
      return 'tap';
    case 'bookshelf':
      if (!has(s, 'lens')) {
        give(s, 'lens'); sparkle(s, 400, 380);
        say(s, 'One “book” is hollow. Inside, wrapped in felt: a telescope lens.');
        return 'pickup';
      }
      say(s, 'Star atlases, gear tables, and a novel with the last page torn out.'); return 'tap';
    case 'telescope':
      if (!f.lensFitted) {
        if (sel === 'lens' || has(s, 'lens')) {
          f.lensFitted = true; s.view = 'telescope'; f.skyRead = true;
          say(s, 'The lens seats with a soft click. The sky snaps into focus…');
          return 'unlock';
        }
        say(s, 'A fine brass telescope — with its lens missing. The eyepiece shows only blur.');
        return 'locked';
      }
      s.view = 'telescope'; f.skyRead = true;
      say(s, 'Through clear glass, three lights burn in a line over the rooftops.');
      return 'tap';
    case 'chart':
      s.view = 'chart';
      say(s, 'Elowen’s star chart. Three symbols are circled, but the order is smudged away.');
      return 'tap';
    case 'window':
      say(s, 'Moonlight, rooftops, and a drop that would end the evening badly.'); return 'tap';
    case 'desk':
      say(s, 'Calipers, a loupe, three escapement wheels in a row like tiny suns.'); return 'tap';
    case 'armchair':
      say(s, 'A cushion, a cold cup of tea, and a shawl that still smells of cedar.'); return 'tap';
    case 'plant':
      say(s, 'A fern, thriving on neglect and moonlight.'); return 'tap';
    case 'lamp':
      say(s, 'The oil lamp burns steady. Elowen trimmed the wick before she left.'); return 'tap';
    case 'padlock':
      if (f.padlockOpen) { say(s, 'The padlock hangs open, its shackle sprung. One lock down.'); return 'tap'; }
      if (sel === 'brass-key' || has(s, 'brass-key')) {
        f.padlockOpen = true; sparkle(s, 1123, 392);
        say(s, 'The brass key turns like it was cut yesterday. CLICK — padlock open.');
        return 'unlock';
      }
      say(s, 'A brass padlock, heavy as a plum. It wants its own key.'); return 'locked';
    case 'keypad':
      if (f.keypadOpen) { say(s, 'The keypad glows green. Whatever hour she left, it was the right one.'); return 'tap'; }
      s.view = 'keypad'; s.keypadEntry = '';
      say(s, 'Four digits. Elowen trusted numbers she could not forget.');
      return 'tap';
    case 'dials':
      if (f.dialOpen) { say(s, 'The dials sit at MOON · COMET · STAR, and the bolt is drawn.'); return 'tap'; }
      s.view = 'dials';
      say(s, 'Three symbol dials and a stiff lever. The sky remembers the order.');
      return 'tap';
    case 'door':
      if (locksOpen(s) === 3) {
        f.escaped = true; s.screen = 'win';
        say(s, 'The door swings wide on oiled hinges. Midnight can keep the room.');
        return 'win';
      }
      say(s, `The door holds fast: ${locksOpen(s)} of 3 locks open.`);
      return 'locked';
    default:
      return null;
  }
}

// Keypad close-up: digits, clear, enter. The code is the stopped hour.
export function keypadPress(s, key) {
  if (s.flags.keypadOpen) return null;
  if (key === 'C') { s.keypadEntry = ''; return 'tap'; }
  if (key === 'E') {
    if (s.keypadEntry === KEYPAD_CODE) {
      s.flags.keypadOpen = true; s.view = 'room'; sparkle(s, 1191, 346, 'green');
      say(s, '11:47. The keypad sighs green and the second bolt slides home.');
      return 'unlock';
    }
    s.keypadError = 0.7; s.keypadEntry = '';
    say(s, 'A flat buzz. Not that hour.');
    return 'error';
  }
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 4) {
    s.keypadEntry += key;
    return 'beep';
  }
  return null;
}

export function dialTurn(s, index, dir = 1) {
  if (s.flags.dialOpen) return null;
  s.dials[index] = (s.dials[index] + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  return 'ratchet';
}

export function pullLever(s) {
  if (s.flags.dialOpen) return null;
  if (s.dials.every((d, i) => d === DIAL_SOLUTION[i])) {
    s.flags.dialOpen = true; s.view = 'room'; sparkle(s, 1155, 483, 'green');
    say(s, 'MOON · COMET · STAR. The lever drops and the third bolt draws back.');
    return 'unlock';
  }
  s.dialShake = 0.5;
  say(s, 'The lever grinds and refuses. The order is wrong.');
  return 'error';
}

export function useHint(s) {
  const stage = hintStage(s);
  const level = Math.min(s.hintLevel[stage] || 0, 1);
  s.hintLevel[stage] = level + 1;
  s.hintsUsed++;
  say(s, 'Hint: ' + HINTS[stage][level]);
  return 'hint';
}

export function selectItem(s, item) {
  if (!has(s, item)) return null;
  if (item === 'note') { s.view = 'note'; say(s, 'Elowen’s note, in a hand like clockwork.'); return 'tap'; }
  s.selected = s.selected === item ? null : item;
  say(s, `${ITEMS[item].name} in hand. ${ITEMS[item].blurb}`);
  return 'tap';
}

export function tick(s, dt) {
  if (s.screen === 'play') {
    s.elapsed += dt;
    s.timeLeft -= dt;
    if (s.timeLeft <= 0) {
      s.timeLeft = 0; s.screen = 'lose'; s.view = 'room';
      say(s, 'Midnight. Somewhere below, a bell counts twelve, and the locks reset.');
    }
  } else if (s.screen === 'win') {
    s.doorSwing = Math.min(1, s.doorSwing + dt * 0.45);
  }
  if (s.flags.clockWound) s.clockSwing += dt * 2.4;
  if (s.keypadError > 0) s.keypadError -= dt;
  if (s.dialShake > 0) s.dialShake -= dt;
  for (const p of s.fx) p.t += dt;
  s.fx = s.fx.filter((p) => p.t < 1.1);
}

export function score(s) {
  const base = locksOpen(s) * 300 + (s.flags.escaped ? 1000 : 0);
  const timeBonus = s.flags.escaped ? Math.round(s.timeLeft) * 2 : 0;
  const hintCost = s.hintsUsed * 75;
  return Math.max(0, (base + timeBonus - hintCost)) * s.difficulty.mult;
}

export function grade(s) {
  if (!s.flags.escaped) return '—';
  const ratio = s.timeLeft / (s.difficulty.minutes * 60);
  if (ratio > 0.55 && s.hintsUsed === 0) return 'S';
  if (ratio > 0.35) return 'A';
  if (ratio > 0.18) return 'B';
  return 'C';
}

export const fmtTime = (sec) => {
  const t = Math.max(0, Math.ceil(sec));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

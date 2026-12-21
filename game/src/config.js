// SPDX-License-Identifier: MIT
// The Clockmaker's Last Hour — palette, layout, puzzle constants, copy.
// One locked observatory workroom, drawn whole in a single 1280x720 frame.

export const W = 1280;
export const H = 720;

export const PAL = {
  ink: '#14101f', wallTop: '#2b2340', wallBot: '#1c1730', wainscot: '#241b38',
  floorA: '#4a3220', floorB: '#3a2718', rug: '#6e2438', rugTrim: '#c9973f',
  wood: '#5d3d22', woodDark: '#412a16', woodLight: '#7d5730',
  brass: '#d9a441', brassHi: '#f4cd72', brassDark: '#8a5f1e',
  iron: '#9aa3b5', ironDark: '#565f73',
  cream: '#f2e4c4', paper: '#e8d9b0', parchment: '#dcc491',
  teal: '#2e7f7a', tealDark: '#1d5754', burgundy: '#7a2e3f',
  moon: '#f6ecd2', star: '#ffe9a8', night: '#10162e', nightHi: '#1d2a52',
  glow: '#ffb85c', glowSoft: 'rgba(255,184,92,0.16)',
  good: '#7fd08a', bad: '#e06c5c', dim: '#a79bc4', faint: '#6f6395',
  panel: 'rgba(18,13,32,0.88)', panelEdge: '#574a7d',
};

export const TITLE = "THE CLOCKMAKER'S LAST HOUR";
export const SUBTITLE = 'One room. Three locks. Midnight is coming.';

export const DIFFICULTIES = [
  { id: 'relaxed', name: 'Candlelight', minutes: 15, mult: 1, blurb: '15:00 · learn the room' },
  { id: 'standard', name: 'Last Hour', minutes: 10, mult: 2, blurb: '10:00 · the intended escape' },
  { id: 'midnight', name: 'Midnight', minutes: 6, mult: 3, blurb: '6:00 · no dawdling' },
];

// The three locks on the door, in the order the room teaches them.
export const KEYPAD_CODE = '1147';            // the hour the stopped clock forgot
export const DIAL_SYMBOLS = ['MOON', 'STAR', 'COMET', 'SUN'];
export const DIAL_SOLUTION = [0, 2, 1];       // MOON · COMET · STAR, read through the telescope

export const ITEMS = {
  'iron-key': { name: 'Iron Key', blurb: 'Small, cold, recently hidden.' },
  'crank': { name: 'Winding Crank', blurb: 'Fits the grandfather clock.' },
  'note': { name: "Elowen's Note", blurb: 'Click it in the tray to read again.' },
  'lens': { name: 'Telescope Lens', blurb: 'Ground glass, wrapped in felt.' },
  'brass-key': { name: 'Brass Key', blurb: 'Heavy. Cut for the door padlock.' },
};
export const ITEM_ORDER = ['iron-key', 'crank', 'note', 'lens', 'brass-key'];

export const NOTE_LINES = [
  '“The clock forgot the hour I left.',
  'Wind it, and it will give back',
  'what it swallowed.',
  '',
  'The sky remembers the rest —',
  'but only through clear glass.”',
  '',
  '— E.',
];

// Clickable regions of the room (logical 1280x720). Order = hit priority.
export const HOTSPOTS = [
  { id: 'padlock', label: 'Brass padlock', x: 1092, y: 356, w: 62, h: 76 },
  { id: 'keypad', label: 'Keypad lock', x: 1162, y: 300, w: 58, h: 92 },
  { id: 'dials', label: 'Symbol dials', x: 1086, y: 452, w: 138, h: 62 },
  { id: 'door', label: 'The door', x: 1078, y: 168, w: 150, h: 372 },
  { id: 'clock', label: 'Grandfather clock', x: 512, y: 118, w: 128, h: 428 },
  { id: 'drawer', label: 'Desk drawer', x: 688, y: 418, w: 196, h: 66 },
  { id: 'desk', label: 'Work desk', x: 664, y: 372, w: 252, h: 52 },
  { id: 'telescope', label: 'Telescope', x: 884, y: 252, w: 168, h: 268 },
  { id: 'chart', label: 'Star chart', x: 368, y: 128, w: 118, h: 150 },
  { id: 'window', label: 'Arched window', x: 66, y: 84, w: 252, h: 372 },
  { id: 'bookshelf', label: 'Bookshelf', x: 322, y: 300, w: 158, h: 246 },
  { id: 'rug', label: 'Rug corner', x: 470, y: 548, w: 330, h: 104 },
  { id: 'armchair', label: 'Armchair', x: 92, y: 452, w: 196, h: 128 },
  { id: 'plant', label: 'Fern', x: 962, y: 452, w: 92, h: 104 },
  { id: 'lamp', label: 'Oil lamp', x: 806, y: 300, w: 54, h: 78 },
];

export const OBJECTIVES = [
  { id: 'iron', text: 'Find a way into the desk drawer' },
  { id: 'crank', text: 'Wind the grandfather clock' },
  { id: 'brass', text: 'Open the brass padlock' },
  { id: 'keypad', text: 'Crack the 4-digit keypad' },
  { id: 'dials', text: 'Set the symbol dials' },
  { id: 'escape', text: 'Walk out before midnight' },
];

// Staged hints: each stage nudges, then tells. A hint costs score, never time.
export const HINTS = [
  ['Something small is hidden where feet never look.',
   'Lift the corner of the rug, centre floor.'],
  ['The drawer wants the little iron key.',
   'Select the Iron Key in your tray, then click the drawer.'],
  ['The clock is not broken. It is unwound, and it swallowed something.',
   'Select the Winding Crank, then click the grandfather clock.'],
  ['The brass key fits the padlock on the door.',
   'Select the Brass Key, then click the padlock.'],
  ['Elowen left at an hour the clock still shows. Four digits.',
   'The clock stopped at 11:47. Try 1147 on the keypad.'],
  ['The dials want the sky, in order. The telescope needs its lens first.',
   'A hollow book on the shelf hides the lens. Fit it, look, then set MOON · COMET · STAR.'],
  ['All three locks are open. The door is only a door now.',
   'Click the door and walk out.'],
];

export const INTRO = [
  'Elowen Vane, clockmaker and amateur astronomer, locked her',
  'observatory workroom from the inside — then vanished. The',
  'door kept her secrets: a brass padlock, a keypad, and three',
  'symbol dials. You have until midnight to read the room the',
  'way she left it, and walk out.',
];

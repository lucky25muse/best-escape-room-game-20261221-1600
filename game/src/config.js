// Layout, palette and puzzle constants for "The Keeper's Lock", a one-room escape game.
// The whole room is drawn on one logical 1280x720 canvas and scaled to the window, so every
// screenshot is framed the same way on any machine.

export const VIEW = { width: 1280, height: 720 };

// The room is split into a wall band and a wooden floor; the HUD (dialogue + inventory) sits over
// the lower part of the frame.
export const ROOM = {
  wallTop: 0,
  wallBottom: 500,
  floorTop: 500,
  floorBottom: 720,
};

// The three locks on the way out, plus the two clues and the desk. Every hotspot is a rectangle over
// a drawn object with the word the cursor shows while it hovers.
export const HOTSPOTS = [
  { id: 'chart', label: 'Framed Chart', rect: { x: 356, y: 58, w: 250, h: 150 } },
  { id: 'keypad', label: 'Keypad', rect: { x: 352, y: 250, w: 128, h: 190 } },
  { id: 'door', label: 'Iron Door', rect: { x: 74, y: 118, w: 250, h: 350 } },
  { id: 'safe', label: 'Wall Safe', rect: { x: 878, y: 246, w: 324, h: 256 } },
  { id: 'desk', label: 'Keeper’s Desk', rect: { x: 556, y: 372, w: 272, h: 116 } },
];

// The four-digit code the keypad wants, and the two numbers the safe dial wants, are fixed: the
// framed chart hides the first, the torn note in the desk holds the second.
export const KEYPAD_CODE = '0314';
export const DIAL_COMBO = { first: 12, second: 7 };
export const CHART_CODE_TEXT = '3 · 1 · 4';
export const NOTE_TEXT = 'Safe — turn LEFT to 12, then RIGHT to 7.';

// The things the player can carry. Each has a display name and an icon key drawn by art.js.
export const ITEMS = {
  note: { name: 'Torn Note', icon: 'note' },
  oil: { name: 'Lamp Oil', icon: 'oil' },
  key: { name: 'Brass Key', icon: 'key' },
};

// One warm palette so the lamp-lit metal and wood read as a single illustration.
export const PALETTE = {
  wallHi: '#243447',
  wallLo: '#0e1720',
  floorHi: '#20242b',
  floorLo: '#0c0f13',
  iron: '#3a4650',
  ironDark: '#232b33',
  ironHi: '#5a6a76',
  wood: '#4a3322',
  woodHi: '#6a4a2e',
  woodLo: '#2f2016',
  brass: '#d8a44a',
  brassHi: '#f4d489',
  lamp: '#ffcf8a',
  moon: '#bcd6ff',
  ink: '#eef0e6',
  inkDim: '#a9b6bf',
  green: '#6ee7a0',
  red: '#e8705f',
  accent: '#f0b95a',
  shadow: 'rgba(3,6,9,0.6)',
};

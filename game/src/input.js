// Pointer input: map the browser's click to logical canvas coordinates, hit-test the keypad
// buttons, the safe dial, the room hotspots and the satchel, and drive small cursor and hover
// feedback so the scene answers at once.

import { VIEW, HOTSPOTS } from './config.js';
import { INVENTORY, SLOT } from './ui.js';
import { keypadButtonRect } from './art.js';
import { clickHotspot, selectItem, pressKey, turnDial } from './state.js';

const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'];
const SAFE = HOTSPOTS.find((h) => h.id === 'safe').rect;
const KEYPAD = HOTSPOTS.find((h) => h.id === 'keypad').rect;
// dial centre mirrors scene.js drawSafe: (safe centre + offset)
const DIAL = { cx: SAFE.x + SAFE.w / 2 + 26, cy: SAFE.y + SAFE.h / 2 + 6, r: 84 };

function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** The keypad button under a point (its label), or null. */
function keypadLabelAt(x, y) {
  if (!inside(KEYPAD, x, y)) return null;
  for (let i = 0; i < KEY_LABELS.length; i += 1) {
    if (inside(keypadButtonRect(KEYPAD, i), x, y)) return KEY_LABELS[i];
  }
  return null;
}

/** The room hotspot (excluding the keypad panel, which is handled button by button). */
function hotspotAt(state, x, y) {
  if (state.view !== 'play') return null;
  for (const hot of HOTSPOTS) {
    if (hot.id === 'keypad') continue;
    if (inside(hot.rect, x, y)) return hot;
  }
  return null;
}

function itemAt(state, x, y) {
  if (state.view !== 'play') return -1;
  const startX = INVENTORY.x + 104;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const boxX = startX + i * (SLOT.size + 14);
    const boxY = INVENTORY.y + (INVENTORY.h - SLOT.size) / 2;
    if (inside({ x: boxX, y: boxY, w: SLOT.size, h: SLOT.size }, x, y)) return i;
  }
  return -1;
}

export function createInput(canvas, state, redraw) {
  function updateHover(event) {
    const { x, y } = toLogical(canvas, event);
    const hot = hotspotAt(state, x, y);
    const item = itemAt(state, x, y);
    const key = keypadLabelAt(x, y);
    const onDial = state.view === 'play' && !state.flags.safeOpen
      && Math.hypot(x - DIAL.cx, y - DIAL.cy) <= DIAL.r;
    state.hover = hot ? hot.id : null;
    canvas.style.cursor = hot || item >= 0 || key || onDial ? 'pointer' : 'default';
  }

  function onClick(event) {
    const { x, y } = toLogical(canvas, event);
    if (state.view === 'title') {
      state.view = 'play';
      state.line = '';
      redraw();
      return;
    }
    if (state.view === 'ending') return;

    const item = itemAt(state, x, y);
    if (item >= 0) {
      selectItem(state, state.inventory[item]);
      redraw();
      return;
    }

    const label = keypadLabelAt(x, y);
    if (label) {
      state.line = pressKey(state, label);
      state.keypadPressT = state.t;
      redraw();
      return;
    }

    // the safe: clicking its dial turns it one notch
    if (inside(SAFE, x, y) && !state.flags.safeOpen
      && (Math.hypot(x - DIAL.cx, y - DIAL.cy) <= DIAL.r || Math.hypot(x - DIAL.cx, y - DIAL.cy) <= DIAL.r * 1.3)) {
      state.line = turnDial(state);
      redraw();
      return;
    }

    const hot = hotspotAt(state, x, y);
    if (hot) {
      state.line = clickHotspot(state, hot.id);
      if (state.flags.doorOpen) state.view = 'ending';
      redraw();
    }
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', onClick);
}

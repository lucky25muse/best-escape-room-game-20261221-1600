// Deterministic scene staging for the four screenshots (?shot=room|keypad|dial|escape, plus title).
// Each one sets the real game state and freezes the clock, so the frame is exactly what a player
// would see at that moment.

import { createState } from './state.js';

const FROZEN_T = 4.2;

/** Put a fresh state into the named screenshot state and return it. */
export function stageShot(name) {
  const state = createState(1);
  state.t = FROZEN_T;
  if (name === 'title') {
    state.view = 'title';
    return state;
  }
  state.view = 'play';
  state.speaker = 'The Keeper';
  if (name === 'room') {
    // cover: mid-escape, two locks open, the brass key in hand, satchel full
    state.flags.readChart = true;
    state.flags.foundNote = true;
    state.flags.foundOil = true;
    state.flags.keypadUnlocked = true;
    state.flags.safeOpen = true;
    state.chartRead = true;
    state.dialStage = 2;
    state.dialValue = 7;
    state.inventory = ['note', 'oil', 'key'];
    state.selected = 'key';
    state.hover = null;
    state.line = 'Two locks open. Select the brass key and turn the deadbolt to get out.';
  } else if (name === 'keypad') {
    // the keypad puzzle: the chart’s date is the code, two digits entered so far
    state.flags.readChart = true;
    state.flags.foundNote = true;
    state.chartRead = true;
    state.keypadEntry = '03';
    state.dialValue = 3;
    state.inventory = ['note'];
    state.hover = null;
    state.line = 'The chart’s date ends in 3 · 1 · 4 — type it on the keypad and press OK.';
  } else if (name === 'dial') {
    // the safe dial: first number set at 12, turning to the second
    state.flags.readChart = true;
    state.flags.foundNote = true;
    state.flags.foundOil = true;
    state.flags.keypadUnlocked = true;
    state.chartRead = true;
    state.dialStage = 1;
    state.dialValue = 12;
    state.inventory = ['note', 'oil'];
    state.hover = 'safe';
    state.line = 'First number set at 12. Now turn the dial the other way to the second number, 7.';
  } else if (name === 'escape') {
    // all three locks beaten, the iron door open onto the night
    state.flags.readChart = true;
    state.flags.foundNote = true;
    state.flags.foundOil = true;
    state.flags.keypadUnlocked = true;
    state.flags.safeOpen = true;
    state.flags.doorOpen = true;
    state.chartRead = true;
    state.dialStage = 2;
    state.dialValue = 7;
    state.inventory = ['note', 'oil', 'key'];
    state.selected = null;
    state.hover = null;
    state.line = 'All three locks are open — the iron door swings wide onto the night.';
  }
  return state;
}

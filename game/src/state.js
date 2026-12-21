// Game state and rules for "The Keeper's Lock". Three locks stand between the player and the door:
// a four-digit keypad, a wall-safe combination dial, and a deadbolt that wants the brass key. The
// clues are the framed chart (the keypad code, hidden in plain sight) and the torn note in the desk
// (the dial combination); the brass key is inside the safe.

import { KEYPAD_CODE, DIAL_COMBO, ITEMS } from './config.js';

/** A fresh state. `seed` fixes the dust motes so two runs draw the same frame. */
export function createState(seed = 1) {
  return {
    seed,
    t: 0,
    view: 'title', // title | play | ending
    inventory: [],
    selected: null, // id of the carried item held in the cursor
    flags: {
      readChart: false,
      foundNote: false,
      foundOil: false,
      keypadUnlocked: false,
      safeOpen: false,
      doorOpen: false,
    },
    // keypad
    keypadEntry: '',
    keypadPress: null, // label currently flashed, for hover feedback
    keypadPressT: 0,
    // dial
    dialValue: 3,
    dialStage: 0, // 0 = turning to the first number, 1 = the second, 2 = open
    dialTurn: 0,
    // scene interaction
    hover: null,
    chartRead: false,
    speaker: 'The Keeper',
    line: 'Three locks on the iron door. The chart on the wall hides the first.',
    ending: '',
  };
}

/** Whether every lock is open and the player is out. */
export function isSolved(state) {
  return state.flags.doorOpen;
}

/** Add an item once; returns true when it was newly added. */
function give(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

/** Whether the player holds an item. */
export function held(state, id) {
  return state.inventory.includes(id);
}

/** The number of locks already open, for the HUD. */
export function locksOpen(state) {
  let n = 0;
  if (state.flags.keypadUnlocked) n += 1;
  if (state.flags.safeOpen) n += 1;
  if (state.flags.doorOpen) n += 1;
  return n;
}

/** Press one keypad button: a digit, CLR, or OK. Returns the line to show. */
export function pressKey(state, label) {
  state.keypadPress = label;
  if (state.flags.keypadUnlocked) return 'The keypad already reads OPEN. The door’s electronic bolt is free.';
  if (label === 'CLR') {
    state.keypadEntry = '';
    return 'You clear the keypad.';
  }
  if (label === 'OK') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.flags.keypadUnlocked = true;
      return 'The keypad chirps and its bolt retracts — the electronic lock is open.';
    }
    const wrong = state.keypadEntry || '----';
    state.keypadEntry = '';
    return `The keypad flashes red at ${wrong} and clears. That is not the code.`;
  }
  if (state.keypadEntry.length < 4) state.keypadEntry += label;
  return `You press ${label}. The display shows ${state.keypadEntry.padEnd(4, '_')}.`;
}

/** Turn the safe dial up by one. The clue wants LEFT to 12, then RIGHT to 7. */
export function turnDial(state) {
  if (state.flags.safeOpen) return 'The safe stands open.';
  state.dialValue = state.dialValue >= 12 ? 1 : state.dialValue + 1;
  state.dialTurn += 1;
  if (state.dialStage === 0 && state.dialValue === DIAL_COMBO.first) {
    state.dialStage = 1;
    return 'First number set at 12. Now turn the other way to the second number.';
  }
  if (state.dialStage === 1 && state.dialValue === DIAL_COMBO.second) {
    state.flags.safeOpen = true;
    state.dialStage = 2;
    give(state, 'key');
    return 'The dial clicks home and the safe door swings open — a brass key lies inside. You take it.';
  }
  return `The dial turns to ${state.dialValue}.`;
}

/** Click a hotspot. `state.selected` is the item currently held in the cursor, if any. */
export function clickHotspot(state, id) {
  const f = state.flags;
  if (id === 'chart') {
    f.readChart = true;
    state.chartRead = true;
    return 'The keeper’s chart. At its foot, engraved small: “EST. 3 · 1 · 4 · 1881.” A date — or a code.';
  }
  if (id === 'desk') {
    if (!f.foundNote) {
      f.foundNote = true;
      give(state, 'note');
      return 'A drawer sticks, then opens: a torn note — “Safe — turn LEFT to 12, then RIGHT to 7.”';
    }
    if (!f.foundOil) {
      f.foundOil = true;
      give(state, 'oil');
      return 'You take a squat tin of lamp oil from the desk. It may matter if the light fails.';
    }
    return 'Just a blotter, a dry pen, and the smell of salt.';
  }
  if (id === 'safe') {
    if (f.safeOpen) return 'The safe is open and empty but for dust.';
    return 'A wall safe with a brass combination dial. You would turn the dial to the numbers on the note.';
  }
  if (id === 'keypad') {
    if (f.keypadUnlocked) return 'The keypad reads OPEN.';
    return 'A door keypad. Four digits, then OK — if you know the code.';
  }
  if (id === 'door') {
    if (!f.keypadUnlocked) return 'The electronic bolt still holds: the keypad beside the door controls it.';
    if (!held(state, 'key')) return 'The bolt is free, but a deadbolt still bars the door — you would need a key.';
    if (state.selected !== 'key') return 'Select the brass key in your satchel, then click the deadbolt.';
    f.doorOpen = true;
    state.selected = null;
    state.chime = 3.0;
    return 'You turn the brass key in the deadbolt. All three locks are open — the iron door swings wide onto the night.';
  }
  return 'Nothing you can use there.';
}

/** Select or put away a carried item. */
export function selectItem(state, id) {
  if (!state.inventory.includes(id)) return;
  state.selected = state.selected === id ? null : id;
}

/** The display definition of a carried item. */
export function itemDef(id) {
  return ITEMS[id] ?? { name: id, icon: 'note' };
}

/** A short prompt line for the current progress, used when no line is pending. */
export function promptLine(state) {
  if (state.flags.doorOpen) return 'The door is open. Step through.';
  if (!state.flags.readChart) return 'Three locks hold the door. The chart on the wall hides the first.';
  if (!state.flags.keypadUnlocked) return 'The chart gave you a number. Try it on the keypad.';
  if (!state.flags.safeOpen) return 'One lock open. The note in the desk names the safe’s numbers.';
  return 'Two locks open. Use the brass key on the deadbolt to get out.';
}

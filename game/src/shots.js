// Deterministic screenshot staging: ?shot=<name> sets the game up in an
// exact state before the first frame, so the screenshots are reproducible
// renders of the real game — same scene, same inventory, same dialogue line,
// every time. Normal play (no ?shot=) is untouched.
//
//   ?shot=cottage  — the cottage, Bram talking, oil can + rag in the satchel
//   ?shot=cliff    — the cliff path, the gull, dried fish + oil can carried
//   ?shot=lamp     — the lamp room, clean lens, flint + oil can carried
//   ?shot=lit      — the lamp lit, beam sweeping, the win line spoken
//
// Shots also freeze the clock (state.time stays put) so fire, waves and the
// beam never differ between runs, and turn hotspot labels on.

import { CLIFF_GROUND_Y, GROUND_Y } from './config.js';
import { say, sayMany } from './dialogue.js';
import { addItem, setFlag } from './state.js';

export function applyShot(state, name) {
  state.shotMode = true;
  state.title = false;
  state.time = 2.5; // frozen: fire and waves hold still
  state.showLabels = true;
  state.startedAt = performance.now() - 4 * 60000;
  // The typewriter runs on state.time, which is frozen in shot mode, so
  // reveal the staged line at once once it is queued (below).

  if (name === 'cottage') {
    state.scene = 'cottage';
    state.wrenX = 640;
    state.wrenY = GROUND_Y;
    setFlag(state, 'metBram');
    addItem(state, 'oilCan');
    addItem(state, 'rag');
    say(state, 'Bram', 'The great lamp is dark, Wren — and the winter fleet sails home tonight. Oil’s on the shelf, rag’s on the table.');
  } else if (name === 'cliff') {
    state.scene = 'cliff';
    state.wrenX = 520;
    state.wrenY = CLIFF_GROUND_Y;
    setFlag(state, 'metBram');
    setFlag(state, 'tookOil');
    addItem(state, 'driedFish');
    addItem(state, 'oilCan');
    say(state, 'Wren', 'The grey gull, queen of the cliff. She guards her nest like it holds the crown jewels — and something glints in there.');
  } else if (name === 'lamp') {
    state.scene = 'lamp';
    state.wrenX = 780; // clear of the lamp bowl, so it stays visible
    state.wrenY = GROUND_Y;
    setFlag(state, 'metBram');
    setFlag(state, 'tookOil');
    setFlag(state, 'fedGull');
    setFlag(state, 'tookFlint');
    setFlag(state, 'doorOiled');
    setFlag(state, 'lensClean');
    addItem(state, 'flint');
    addItem(state, 'oilCan');
    say(state, 'Wren', 'The lens is clean. Now the oil, then the spark — and the whole sea will see us.');
  } else if (name === 'lit') {
    state.scene = 'lamp';
    state.wrenX = 780; // clear of the lamp bowl, so it stays visible
    state.wrenY = GROUND_Y;
    setFlag(state, 'metBram');
    setFlag(state, 'tookOil');
    setFlag(state, 'fedGull');
    setFlag(state, 'tookFlint');
    setFlag(state, 'doorOiled');
    setFlag(state, 'lensClean');
    setFlag(state, 'lampFilled');
    setFlag(state, 'lampLit');
    addItem(state, 'flint');
    addItem(state, 'rag');
    sayMany(state, [
      ['Wren', 'The light is lit. The fleet turns for home.'],
    ]);
    // The win card stays off for this shot: the beam and the dialogue line
    // are the shot. (The `win` shot shows the card itself.)
  } else if (name === 'win') {
    state.scene = 'lamp';
    state.wrenX = 780; // clear of the lamp bowl, so it stays visible
    state.wrenY = GROUND_Y;
    setFlag(state, 'lensClean');
    setFlag(state, 'lampFilled');
    setFlag(state, 'lampLit');
    state.won = true;
    state.winAt = performance.now() - 1500;
    addItem(state, 'flint');
    addItem(state, 'rag');
  }

  // Reveal the staged dialogue line at once (the typewriter is frozen).
  if (state.dialogueOpen && state.dialogue[0]) {
    state.dialogueShown = state.dialogue[0].text;
    state.dialogueDone = true;
  }
}

// The whole game state in one plain object, plus the small helpers that
// change it. Flags are the game's memory: Bram, the gull and the lamp all
// answer differently once a flag is set, so the world remembers what Wren did.

import { GROUND_Y, WREN_HOME_X } from './config.js';

export const ITEMS = {
  oilCan: { id: 'oilCan', name: 'Brass oil can', blurb: 'Heavy, and sloshing. Lamp oil, pressed from whale and wick.' },
  rag: { id: 'rag', name: 'Dry rag', blurb: 'Stiff with salt, but clean enough for glass.' },
  driedFish: { id: 'driedFish', name: 'Dried fish', blurb: 'Hard as a plank. The gull would kill for it.' },
  flint: { id: 'flint', name: 'Flint striker', blurb: 'Cold, sharp, and eager to spark.' },
};

export function freshState() {
  return {
    scene: 'cottage', // cottage | cliff | lamp
    wrenX: WREN_HOME_X,
    wrenY: GROUND_Y,
    walkTarget: null, // {x, then} — walk here, then run the queued action
    facing: 1, // 1 right, -1 left
    walking: false,
    step: 0, // walk-cycle phase, for the leg bob
    inventory: [], // item ids, in pickup order
    selectedItem: null, // item id the player picked from the satchel
    flags: {
      metBram: false,
      tookOil: false,
      tookRag: false,
      tookFish: false,
      fedGull: false,
      tookFlint: false,
      doorOiled: false,
      lensClean: false,
      lampFilled: false,
      lampLit: false,
      lookedSpyglass: false,
      lookedWindow: false,
    },
    dialogue: [], // queued {speaker, text} lines
    dialogueOpen: false,
    dialogueShown: '', // characters revealed so far by the typewriter
    dialogueDone: false,
    title: true, // title card until the first click
    won: false,
    winAt: 0, // performance.now() when the lamp caught
    clicks: 0,
    startedAt: 0,
    muted: false,
    hover: null, // hotspot id under the mouse
    time: 0, // seconds since the game loop started (drives flicker, waves)
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function setFlag(state, name) {
  state.flags[name] = true;
}

// The lamp is lit only when the lens is clean, the lamp is full, and the
// flint strikes. Each step has its own line; the win needs all three.
export function lampReady(state) {
  return state.flags.lensClean && state.flags.lampFilled;
}

export function questProgress(state) {
  const f = state.flags;
  if (f.lampLit) return 'lit';
  if (f.doorOiled) return 'lamp-room';
  if (f.fedGull) return 'flint';
  if (f.tookOil) return 'oil';
  return 'start';
}

// One-line objective shown under the scene title. It moves as the story does.
export function objectiveLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'The light is lit. The fleet is coming home.';
  if (f.doorOiled) return 'Clean the lens, fill the lamp, strike the flint.';
  if (f.fedGull) return 'The lamp-room door is rusted shut. Oil the hinges.';
  if (f.tookOil) return 'The gull guards something shiny in its nest.';
  return 'The great lamp is dark. Talk to Old Bram by the fire.';
}

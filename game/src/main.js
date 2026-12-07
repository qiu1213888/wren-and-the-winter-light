// The game loop and wiring: one requestAnimationFrame that advances time,
// walks Wren, ticks the dialogue typewriter, and draws the scene, the HUD
// and the overlays in order. Nothing here loads over the network; every
// module it imports is a file under game/src/.

import { VIEW_H, VIEW_W } from './config.js';
import { tickDialogue } from './dialogue.js';
import { drawCursor, drawDialogueBar, drawInventory, drawMuteButton, drawTitleBar, drawTitleCard, drawWinCard } from './hud.js';
import { attachInput, tickWalk } from './input.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';
import { freshState } from './state.js';
import { SCENES, openingLines, visibleHotspots } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = freshState();
window.__wren = { state };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

const input = attachInput(canvas, state, {
  startGame() {
    state.title = false;
    state.startedAt = performance.now();
    openingLines(state);
  },
  restart() {
    location.reload();
  },
});

// E uses the nearest hotspot to Wren.
state.nearestHotspot = () => {
  let best = null;
  let bestD = Infinity;
  for (const h of visibleHotspots(state)) {
    const d = Math.abs(h.walkTo - state.wrenX);
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best;
};

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shotMode) state.time += dt;
  state.wrenY = SCENES[state.scene].groundY;

  tickWalk(state, dt);
  input.keyboardWalk(dt);
  tickDialogue(state, dt);

  drawGame(ctx, state, input.mouse, state.showLabels === true);
  if (!state.title) {
    drawTitleBar(ctx, state);
    drawMuteButton(ctx, state);
    drawDialogueBar(ctx, state);
    drawInventory(ctx, state, input.mouse);
  }
  if (state.title) drawTitleCard(ctx, state);
  if (state.won) drawWinCard(ctx, state);
  // No cursor in shot mode: there is no mouse, and its label would sit
  // over the scene title in the screenshots.
  if (!state.title && !state.shotMode) drawCursor(ctx, state, input.mouse);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

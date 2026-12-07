// Input: mouse and keyboard, and the walk-then-act that makes it feel like
// a point-and-click game. Clicking a hotspot sends Wren walking to it; the
// action runs when she arrives. Clicking the satchel picks an item up;
// clicking a hotspot with an item picked uses it there. Arrows / WASD
// walk Wren directly, E uses the nearest hotspot, M mutes, R restarts.

import { VIEW_W, VIEW_H, WALK_SPEED } from './config.js';
import { advanceDialogue } from './dialogue.js';
import { inventorySlotAt } from './hud.js';
import { hotspotAt, useItemOn } from './world.js';
import { playClick, toggleMute, unlockAudio } from './audio.js';

export function attachInput(canvas, state, hooks) {
  const mouse = { x: 0, y: 0, hotspot: null, slotItem: null };
  const keys = new Set();

  function toScene(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW_W / rect.width;
    const scaleY = VIEW_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function refreshHover(p) {
    mouse.x = p.x;
    mouse.y = p.y;
    if (state.title || state.won) {
      mouse.hotspot = null;
      mouse.slotItem = null;
      return;
    }
    mouse.hotspot = hotspotAt(state, p.x, p.y);
    const slot = inventorySlotAt(state, p.x, p.y);
    mouse.slotItem = slot ? slot.item : null;
    state.hover = mouse.hotspot ? mouse.hotspot.id : null;
  }

  canvas.addEventListener('mousemove', (e) => refreshHover(toScene(e)));

  canvas.addEventListener('click', (e) => {
    unlockAudio();
    state.clicks++;
    const p = toScene(e);
    refreshHover(p);
    if (state.title) {
      hooks.startGame();
      return;
    }
    // Dialogue open: advance it, nothing else — even after the win, so the
    // win lines can be read through before the win card takes the clicks.
    if (state.dialogueOpen) {
      advanceDialogue(state);
      playClick();
      return;
    }
    if (state.won) return;
    // Mute button, top right.
    if (p.x >= VIEW_W - 58 && p.x <= VIEW_W - 16 && p.y >= 14 && p.y <= 56) {
      state.muted = toggleMute();
      return;
    }
    // Satchel: pick an item up (or put it back).
    const slot = inventorySlotAt(state, p.x, p.y);
    if (slot && slot.item) {
      state.selectedItem = state.selectedItem === slot.item ? null : slot.item;
      playClick();
      return;
    }
    // A hotspot: walk there, then act (or use the picked item there).
    if (mouse.hotspot) {
      const h = mouse.hotspot;
      state.walkTarget = {
        x: h.walkTo,
        then: () => {
          if (state.selectedItem) {
            useItemOn(state, state.selectedItem, h);
            state.selectedItem = null;
          } else {
            h.act(state);
          }
        },
      };
      return;
    }
    // Empty floor: just walk there.
    state.walkTarget = { x: Math.max(40, Math.min(VIEW_W - 40, p.x)), then: null };
  });

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.key === 'm' || e.key === 'M') {
      state.muted = toggleMute();
      return;
    }
    if (state.title) {
      if (e.key === 'Enter' || e.key === ' ') hooks.startGame();
      return;
    }
    if (state.dialogueOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') advanceDialogue(state);
      return;
    }
    if (state.won) {
      if (e.key === 'r' || e.key === 'R') hooks.restart();
      return;
    }
    if (e.key === 'e' || e.key === 'E') {
      // Use the nearest hotspot.
      const hs = state.nearestHotspot ? state.nearestHotspot() : null;
      if (hs) {
        state.walkTarget = {
          x: hs.walkTo,
          then: () => {
            if (state.selectedItem) {
              useItemOn(state, state.selectedItem, hs);
              state.selectedItem = null;
            } else hs.act(state);
          },
        };
      }
      return;
    }
    keys.add(e.key.toLowerCase());
  });

  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // Keyboard walking, applied every frame by main.js.
  function keyboardWalk(dt) {
    if (state.title || state.won || state.dialogueOpen) return;
    let dir = 0;
    if (keys.has('arrowleft') || keys.has('a')) dir -= 1;
    if (keys.has('arrowright') || keys.has('d')) dir += 1;
    if (dir !== 0) {
      state.walkTarget = null;
      state.facing = dir;
      state.walking = true;
      state.wrenX = Math.max(40, Math.min(VIEW_W - 40, state.wrenX + dir * WALK_SPEED * dt));
      state.step += dt * 9;
    } else if (!state.walkTarget) {
      state.walking = false;
    }
  }

  return { mouse, keyboardWalk };
}

// Walk toward walkTarget; run `then` on arrival. Called every frame.
export function tickWalk(state, dt) {
  const t = state.walkTarget;
  if (!t) return;
  const dx = t.x - state.wrenX;
  if (Math.abs(dx) < 6) {
    state.walkTarget = null;
    state.walking = false;
    if (t.then) t.then();
    return;
  }
  state.facing = dx > 0 ? 1 : -1;
  state.walking = true;
  state.step += dt * 9;
  state.wrenX += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
  if (Math.floor(state.step) % 2 === 0 && Math.abs(dx) > 30) {
    // footstep ticks are quiet on purpose; the loop throttles them.
  }
}

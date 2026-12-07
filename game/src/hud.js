// The HUD: scene title and objective, the dialogue bar, the satchel
// (inventory strip), the title card, the win card, and the cursor label
// that says what will answer back. Everything is drawn on the same canvas
// so a screenshot always shows the whole game at once.

import { DIALOGUE_BAR, INVENTORY_BAR, INVENTORY_SLOTS, PALETTE, VIEW_H, VIEW_W } from './config.js';
import { currentLine } from './dialogue.js';
import { drawItemIcon } from './render.js';
import { ITEMS, objectiveLine } from './state.js';
import { SCENE_TITLES } from './world.js';

export function drawTitleBar(ctx, state) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(12,8,6,0.55)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 560, 58, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(SCENE_TITLES[state.scene], 30, 40);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(objectiveLine(state), 30, 62);
  ctx.restore();
}

export function drawMuteButton(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,8,6,0.55)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 58, 14, 42, 42, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchment;
  ctx.lineWidth = 2;
  ctx.fillStyle = PALETTE.parchment;
  // speaker
  ctx.beginPath();
  ctx.moveTo(VIEW_W - 46, 30);
  ctx.lineTo(VIEW_W - 38, 30);
  ctx.lineTo(VIEW_W - 32, 24);
  ctx.lineTo(VIEW_W - 32, 46);
  ctx.lineTo(VIEW_W - 38, 40);
  ctx.lineTo(VIEW_W - 46, 40);
  ctx.closePath();
  ctx.fill();
  if (state.muted) {
    ctx.strokeStyle = '#ff7a6b';
    ctx.beginPath();
    ctx.moveTo(VIEW_W - 30, 26);
    ctx.lineTo(VIEW_W - 20, 44);
    ctx.moveTo(VIEW_W - 20, 26);
    ctx.lineTo(VIEW_W - 30, 44);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(VIEW_W - 28, 35, 7, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(VIEW_W - 28, 35, 11, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8c9a3';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('M', VIEW_W - 52, 72);
  ctx.restore();
}

export function drawDialogueBar(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const { x, y, w, h } = DIALOGUE_BAR;
  ctx.save();
  ctx.fillStyle = 'rgba(24,16,10,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '700 16px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, x + 18, y + 24);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, state.dialogueShown, x + 18, y + 50, w - 36, 24);
  if (state.dialogueDone) {
    const blink = Math.sin(state.time * 5) > 0 ? 1 : 0.25;
    ctx.globalAlpha = blink;
    ctx.fillStyle = PALETTE.amber;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('▼', x + w - 26, y + h - 12);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

export function drawInventory(ctx, state, mouse) {
  const { x, y, w, h } = INVENTORY_BAR;
  ctx.save();
  ctx.fillStyle = 'rgba(24,16,10,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', x + 14, y + h / 2);
  const slot = 40;
  const startX = x + 92;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const sx = startX + i * (slot + 8);
    const sy = y + 4;
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(201,162,39,0.35)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(sx, sy, slot, slot, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(243,230,200,0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, sx + slot / 2, sy + slot / 2, 30);
  }
  // name of the hovered / selected item, or a hint when the satchel is empty
  ctx.fillStyle = '#d8c9a3';
  ctx.font = '14px Georgia, serif';
  let note = '';
  if (state.selectedItem) {
    note = `${ITEMS[state.selectedItem].name} — click something to use it`;
  } else if (mouse && mouse.slotItem) {
    note = ITEMS[mouse.slotItem].name;
  } else if (state.inventory.length === 0) {
    note = 'Empty — click glowing things to pick them up';
  } else {
    note = 'Click an item, then click where to use it';
  }
  ctx.fillText(note, startX + INVENTORY_SLOTS * (slot + 8) + 10, y + h / 2);
  ctx.restore();
}

// Which inventory slot (if any) the mouse is over, and its item.
export function inventorySlotAt(state, mx, my) {
  const { x, y } = INVENTORY_BAR;
  const slot = 40;
  const startX = x + 92;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const sx = startX + i * (slot + 8);
    if (mx >= sx && mx <= sx + slot && my >= y + 4 && my <= y + 4 + slot) {
      return { index: i, item: state.inventory[i] || null };
    }
  }
  return null;
}

export function drawTitleCard(ctx, state) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, 'rgba(13,36,56,0.88)');
  g.addColorStop(1, 'rgba(10,10,16,0.94)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // a little painted lighthouse above the title
  ctx.fillStyle = '#cbb9a0';
  ctx.beginPath();
  ctx.moveTo(610, 300);
  ctx.lineTo(620, 190);
  ctx.lineTo(660, 190);
  ctx.lineTo(670, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.fillRect(614, 250, 52, 16);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(626, 168, 28, 22);
  const sweep = Math.sin(state.time * 0.6) * 0.4;
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(640, 180);
  ctx.lineTo(240, 150 + sweep * 120);
  ctx.lineTo(240, 210 + sweep * 120);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('Wren and the Winter Light', VIEW_W / 2, 380);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one dark lamp and the girl who climbs to light it.', VIEW_W / 2, 420);
  const pulse = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Click to begin the night', VIEW_W / 2, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#a89a78';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click glowing things to look, take and talk · Click an item, then click where to use it · M mutes', VIEW_W / 2, 560);
  ctx.fillText('An original game — painted, written and sounded by its maker, for make.fun.', VIEW_W / 2, 588);
  ctx.restore();
}

export function drawWinCard(ctx, state) {
  const t = Math.min(1, (performance.now() - state.winAt) / 1200);
  ctx.save();
  ctx.globalAlpha = 0.75 * t;
  ctx.fillStyle = '#0a0a10';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = 1;
  // sweeping beam behind the text
  const sweep = Math.sin(state.time * 0.5) * 0.6;
  ctx.save();
  ctx.globalAlpha = 0.25 * t;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(VIEW_W / 2, 240);
  ctx.lineTo(80, 180 + sweep * 140);
  ctx.lineTo(80, 300 + sweep * 140);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 54px Georgia, serif';
  ctx.globalAlpha = t;
  ctx.fillText('The light is lit.', VIEW_W / 2, 280);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The fleet turns for home — forty lights answering one.', VIEW_W / 2, 330);
  ctx.font = '18px Georgia, serif';
  const mins = Math.max(1, Math.round((performance.now() - state.startedAt) / 60000));
  ctx.fillText(`Wren climbed the tower in about ${mins} minute${mins === 1 ? '' : 's'}, with ${state.clicks} clicks.`, VIEW_W / 2, 380);
  const pulse = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press R to play the night again', VIEW_W / 2, 450);
  ctx.restore();
}

// The cursor says what will answer back: a small dot and a label.
export function drawCursor(ctx, state, mouse) {
  if (!mouse) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,10,0.8)';
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  let label = '';
  if (state.dialogueOpen) label = 'Next';
  else if (mouse.slotItem) label = `Use ${ITEMS[mouse.slotItem].name}`;
  else if (state.selectedItem && mouse.hotspot) label = `Use ${ITEMS[state.selectedItem].name} on ${mouse.hotspot.label}`;
  else if (mouse.hotspot) label = `${mouse.hotspot.verb} ${mouse.hotspot.label}`;
  else if (state.selectedItem) label = `Carrying ${ITEMS[state.selectedItem].name} — click something to use it`;
  if (label) {
    ctx.font = '600 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    const lx = Math.max(8, Math.min(VIEW_W - w - 8, mouse.x + 14));
    const ly = Math.max(8, mouse.y - 30);
    ctx.fillStyle = 'rgba(20,14,10,0.85)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#f3e6c8';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 8, ly + 11);
  }
  ctx.restore();
}

// Painting: every scene, character and item icon is drawn in code with
// layered gradients and seeded brush strokes — a painted look with no
// image files. Each scene re-seeds its generator every frame, so the
// brushwork is identical on every load; only the animated parts (fire,
// waves, the lamp beam) move with state.time.

import { VIEW_W, VIEW_H, PALETTE } from './config.js';
import { brushStroke, glowBlob, grain, mulberry32, range, strokeField, vignette } from './random.js';
import { SCENES } from './world.js';

const SEEDS = { cottage: 101, cliff: 202, lamp: 303 };

// ---- shared painting helpers --------------------------------------------

function wallGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function plankWall(ctx, rng, x, y, w, h, base, dark, light) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const planks = Math.floor(w / 64);
  for (let i = 0; i <= planks; i++) {
    const px = x + i * 64;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  strokeField(ctx, rng, x, y, w, h, 90, light, 0.08, 60);
  strokeField(ctx, rng, x, y, w, h, 60, dark, 0.12, 60);
}

function floorBoards(ctx, rng, y, h) {
  ctx.fillStyle = PALETTE.cottageFloor;
  ctx.fillRect(0, y, VIEW_W, h);
  for (let i = 0; i < 7; i++) {
    const fy = y + i * ((h - 40) / 6) + 8;
    ctx.strokeStyle = 'rgba(20,10,5,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(VIEW_W, fy);
    ctx.stroke();
  }
  strokeField(ctx, rng, 0, y, VIEW_W, h, 70, '#7a5230', 0.15, 80);
}

function windowGlow(ctx, x, y, w, h, night = true) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (night) {
    g.addColorStop(0, '#0e2a44');
    g.addColorStop(0.7, '#274b6d');
    g.addColorStop(1, '#e8804a');
  } else {
    g.addColorStop(0, '#f7c873');
    g.addColorStop(1, '#e8804a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // a star or two, and the sea's dark line
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x + w * 0.25, y + h * 0.2, 2, 2);
  ctx.fillRect(x + w * 0.6, y + h * 0.12, 2, 2);
  ctx.fillRect(x + w * 0.75, y + h * 0.3, 2, 2);
  ctx.fillStyle = 'rgba(8,20,34,0.9)';
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.restore();
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// ---- characters ----------------------------------------------------------

export function drawWren(ctx, state) {
  const x = state.wrenX;
  const y = state.wrenY;
  const bob = state.walking ? Math.abs(Math.sin(state.step)) * 4 : Math.sin(state.time * 2) * 1.2;
  const dir = state.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // cloak
  ctx.fillStyle = '#2e5d5a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, -10, -72);
  ctx.lineTo(10, -72);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.quadraticCurveTo(0, 6, -16, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // cloak folds
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(-6, -68);
  ctx.lineTo(-9, -12);
  ctx.moveTo(6, -68);
  ctx.lineTo(9, -12);
  ctx.stroke();
  // head + hair bun
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -82, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -86, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(9, -94, 5, 0, Math.PI * 2);
  ctx.fill();
  // red scarf — the silhouette that reads at a glance
  ctx.fillStyle = '#c33b2e';
  ctx.beginPath();
  ctx.moveTo(-12, -72);
  ctx.quadraticCurveTo(0, -64, 12, -72);
  ctx.lineTo(10, -64);
  ctx.quadraticCurveTo(0, -58, -10, -64);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(8, -66, 5, 16);
  // hand lantern, warm and glowing
  glowBlob(ctx, 20, -34, 26, 'rgba(255,179,71,0.55)', 0.8);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(16, -46, 9, 18);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(17.5, -44, 6, 14);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, -46, 9, 18);
  // boots
  ctx.fillStyle = '#241812';
  ctx.fillRect(-13, -6, 10, 6);
  ctx.fillRect(3, -6, 10, 6);
  ctx.restore();
}

function drawBram(ctx, state) {
  const flicker = 0.75 + Math.sin(state.time * 7) * 0.08 + Math.sin(state.time * 13) * 0.05;
  const x = 335;
  const y = 560;
  ctx.save();
  ctx.translate(x, y);
  // chair
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(-34, -58, 10, 58);
  ctx.fillRect(24, -58, 10, 58);
  ctx.fillRect(-34, -62, 68, 10);
  // hunched body under a blanket
  ctx.fillStyle = '#7a6a4f';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -66, -8, -78);
  ctx.lineTo(14, -78);
  ctx.quadraticCurveTo(30, -60, 26, 0);
  ctx.closePath();
  ctx.fill();
  // blanket stripes
  ctx.strokeStyle = 'rgba(179,58,44,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.lineTo(24, -30);
  ctx.moveTo(-22, -52);
  ctx.lineTo(22, -52);
  ctx.stroke();
  // head + white beard
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-11, -84);
  ctx.quadraticCurveTo(-12, -58, 0, -56);
  ctx.quadraticCurveTo(12, -58, 11, -84);
  ctx.quadraticCurveTo(0, -78, -11, -84);
  ctx.fill();
  // cap
  ctx.fillStyle = '#4a3b2a';
  ctx.beginPath();
  ctx.arc(0, -92, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -94, 26, 4);
  // pipe smoke curl
  ctx.strokeStyle = `rgba(230,230,230,${0.25 * flicker})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -78);
  ctx.quadraticCurveTo(20, -96, 14, -112);
  ctx.quadraticCurveTo(10, -124, 18, -136);
  ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, state, x, y) {
  const fed = state.flags.fedGull;
  const bob = fed ? Math.sin(state.time * 1.5) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  // nest
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-26 + i * 3, 6);
    ctx.quadraticCurveTo(i * 8, 16 + Math.abs(i), 26 - i * 3, 6);
    ctx.stroke();
  }
  // body
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.ellipse(0, -12, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#b9c0c7';
  ctx.beginPath();
  ctx.ellipse(-4, -14, 14, 7, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // head + beak
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.arc(16, -26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8804a';
  ctx.beginPath();
  ctx.moveTo(22, -28);
  ctx.lineTo(32, -25);
  ctx.lineTo(22, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(18, -28, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // tail
  ctx.strokeStyle = '#b9c0c7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(-30, -4);
  ctx.stroke();
  ctx.restore();
}

// ---- item icons (drawn, not images) --------------------------------------

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oilCan') {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.roundRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.6, 4);
    ctx.fill();
    ctx.fillStyle = '#8a6d1a';
    ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.12);
    ctx.strokeStyle = '#5e4a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.52, -s * 0.3, s * 0.42, -s * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.16);
  } else if (id === 'rag') {
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.2);
    ctx.quadraticCurveTo(0, -s * 0.45, s * 0.4, -s * 0.2);
    ctx.quadraticCurveTo(s * 0.3, s * 0.25, 0, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.25, -s * 0.4, -s * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#a89a78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, 0);
    ctx.quadraticCurveTo(0, -s * 0.15, s * 0.3, 0);
    ctx.stroke();
  } else if (id === 'driedFish') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.36, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, -s * 0.16);
    ctx.lineTo(s * 0.5, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-s * 0.24, -s * 0.03, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#6a6f75';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.2);
    ctx.lineTo(-s * 0.1, -s * 0.35);
    ctx.lineTo(s * 0.3, -s * 0.15);
    ctx.lineTo(s * 0.15, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.35);
    ctx.lineTo(s * 0.3, -s * 0.15);
    ctx.lineTo(s * 0.05, -s * 0.05);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---- scenes ----------------------------------------------------------------

function paintCottage(ctx, state) {
  const rng = mulberry32(SEEDS.cottage);
  ctx.fillStyle = wallGradient(ctx, [[0, '#7d5a38'], [0.6, '#6b4a2f'], [1, '#54371f']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  plankWall(ctx, rng, 0, 0, VIEW_W, 560, '#6b4a2f', '#4a3220', '#8a6a44');
  // ceiling beam
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(0, 0, VIEW_W, 26);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(0, 26, VIEW_W, 6);
  // framed seascape over the fire side
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(300, 150, 110, 84);
  ctx.fillStyle = '#274b6d';
  ctx.fillRect(308, 158, 94, 68);
  ctx.fillStyle = '#e8804a';
  ctx.fillRect(308, 196, 94, 30);
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(380, 178, 8, 0, Math.PI * 2);
  ctx.fill();
  // hanging herbs by the window
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(660, 120);
  ctx.lineTo(660, 150);
  ctx.stroke();
  ctx.strokeStyle = '#5d6b3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(660, 150);
    ctx.quadraticCurveTo(648 + i * 6, 175, 644 + i * 7, 196);
    ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath();
  ctx.ellipse(640, 600, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c85a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 600, 220, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  floorBoards(ctx, rng, 560, 160);
  // window with the night sea
  windowGlow(ctx, 470, 170, 150, 150);
  // shelf with jars + the oil can
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(740, 290, 220, 12);
  ctx.fillStyle = '#8a5a34';
  for (const jx of [760, 830, 900]) {
    ctx.beginPath();
    ctx.roundRect(jx, 238, 34, 52, 6);
    ctx.fill();
  }
  if (!state.inventory.includes('oilCan')) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.roundRect(858, 236, 40, 54, 6);
    ctx.fill();
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(872, 222, 12, 14);
  }
  // table + rag
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(880, 470, 200, 14);
  ctx.fillRect(900, 484, 12, 76);
  ctx.fillRect(1048, 484, 12, 76);
  if (!state.inventory.includes('rag')) {
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(920, 462);
    ctx.quadraticCurveTo(960, 442, 1000, 462);
    ctx.quadraticCurveTo(980, 472, 960, 470);
    ctx.quadraticCurveTo(940, 472, 920, 462);
    ctx.fill();
  }
  // dried fish hanging by the door
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1160, 180);
  ctx.lineTo(1160, 205);
  ctx.stroke();
  if (!state.inventory.includes('driedFish')) {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(1160, 235, 10, 26, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1152, 212);
    ctx.lineTo(1168, 212);
    ctx.lineTo(1160, 222);
    ctx.closePath();
    ctx.fill();
  }
  // door to the cliff
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(1150, 300, 110, 260);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(1162, 312, 86, 248);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1232, 440, 6, 0, Math.PI * 2);
  ctx.fill();
  // fireplace + fire
  ctx.fillStyle = '#5a5a58';
  ctx.fillRect(60, 300, 200, 260);
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(100, 420, 120, 140);
  const flick = 0.8 + Math.sin(state.time * 9) * 0.12 + Math.sin(state.time * 17) * 0.06;
  glowBlob(ctx, 160, 470, 120 * flick, 'rgba(255,122,47,0.5)', 0.7);
  ctx.fillStyle = '#ff7a2f';
  ctx.beginPath();
  ctx.moveTo(130, 540);
  ctx.quadraticCurveTo(120, 480 + Math.sin(state.time * 9) * 6, 160, 450);
  ctx.quadraticCurveTo(200, 480 - Math.sin(state.time * 11) * 6, 190, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(145, 540);
  ctx.quadraticCurveTo(150, 500, 160, 478);
  ctx.quadraticCurveTo(172, 500, 175, 540);
  ctx.closePath();
  ctx.fill();
  // embers
  ctx.fillStyle = 'rgba(255,179,71,0.9)';
  for (let i = 0; i < 5; i++) {
    const ex = 130 + ((i * 17 + Math.floor(state.time * 30)) % 60);
    const ey = 520 - ((state.time * 22 + i * 13) % 60);
    ctx.fillRect(ex, ey, 2.5, 2.5);
  }
  drawBram(ctx, state);
  // Wren's hand-lantern light pools on the floor
  glowBlob(ctx, state.wrenX + 20 * state.facing, state.wrenY - 30, 90, 'rgba(255,179,71,0.28)', 0.6);
}

function paintCliff(ctx, state) {
  const rng = mulberry32(SEEDS.cliff);
  // dusk sky
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#0d2438');
  sky.addColorStop(0.55, '#274b6d');
  sky.addColorStop(0.82, '#e8804a');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 420);
  // stars fading in up high
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const srng = mulberry32(77);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.3 + srng() * 0.6;
    ctx.fillRect(srng() * VIEW_W, srng() * 150, 2, 2);
  }
  ctx.globalAlpha = 1;
  // the moon
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(1050, 90, 26, 0, Math.PI * 2);
  ctx.fill();
  glowBlob(ctx, 1050, 90, 70, 'rgba(243,230,200,0.35)', 0.7);
  // sea
  ctx.fillStyle = '#122f4a';
  ctx.fillRect(0, 420, VIEW_W, 180);
  const waveRng = mulberry32(55);
  for (let i = 0; i < 26; i++) {
    const wy = 430 + waveRng() * 160;
    const wx = waveRng() * VIEW_W;
    const wob = Math.sin(state.time * 0.8 + i) * 8;
    ctx.strokeStyle = `rgba(207,232,255,${0.10 + waveRng() * 0.12})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy + wob);
    ctx.quadraticCurveTo(wx + 30, wy + wob - 4, wx + 60, wy + wob);
    ctx.stroke();
  }
  // the winter fleet: forty little lights on the water
  const frng = mulberry32(909);
  for (let i = 0; i < 40; i++) {
    const fx = 60 + frng() * 760;
    const fy = 440 + frng() * 120;
    ctx.fillStyle = `rgba(255,200,110,${0.5 + frng() * 0.5})`;
    ctx.fillRect(fx, fy, 3, 3);
    ctx.fillStyle = 'rgba(255,200,110,0.18)';
    ctx.fillRect(fx - 2, fy + 3, 7, 8);
  }
  // cliff rock
  ctx.fillStyle = '#3d3230';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(300, 520, 620, 580);
  ctx.quadraticCurveTo(900, 620, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  strokeField(ctx, rng, 0, 540, VIEW_W, 160, 120, '#5a4a42', 0.25, 40);
  strokeField(ctx, rng, 0, 540, VIEW_W, 160, 60, '#2a211e', 0.3, 50);
  // grass tufts swaying
  for (let i = 0; i < 24; i++) {
    const gx = 30 + i * 52 + range(rng, -12, 12);
    const sway = Math.sin(state.time * 1.4 + i) * 4;
    ctx.strokeStyle = '#5d6b3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, 600);
    ctx.quadraticCurveTo(gx + sway, 578, gx + sway * 1.6, 566);
    ctx.stroke();
  }
  // lighthouse tower with the rusted door
  ctx.fillStyle = '#cbb9a0';
  ctx.beginPath();
  ctx.moveTo(1050, 600);
  ctx.lineTo(1075, 120);
  ctx.lineTo(1185, 120);
  ctx.lineTo(1210, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(1058, 420);
  ctx.lineTo(1064, 300);
  ctx.lineTo(1196, 300);
  ctx.lineTo(1202, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(1062, 96, 136, 26);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#274b6d';
  ctx.fillRect(1080, 60, 100, 38);
  glowBlob(ctx, 1130, 80, 60, 'rgba(255,233,168,0.4)', state.flags.lampLit ? 0.9 : 0.15);
  // the door itself
  ctx.fillStyle = state.flags.doorOiled ? '#4a3220' : '#3a2c22';
  ctx.fillRect(1085, 470, 90, 130);
  ctx.strokeStyle = state.flags.doorOiled ? '#c9a227' : '#8a5a34';
  ctx.lineWidth = 3;
  ctx.strokeRect(1085, 470, 90, 130);
  if (!state.flags.doorOiled) {
    ctx.strokeStyle = 'rgba(138,90,52,0.8)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(1095 + i * 8, 480);
      ctx.lineTo(1090 + i * 8, 590);
      ctx.stroke();
    }
  }
  // spyglass on its tripod
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(650, 560);
  ctx.lineTo(630, 500);
  ctx.moveTo(650, 560);
  ctx.lineTo(670, 500);
  ctx.moveTo(650, 560);
  ctx.lineTo(650, 495);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.save();
  ctx.translate(650, 480);
  ctx.rotate(-0.5);
  ctx.fillRect(-34, -7, 68, 14);
  ctx.fillStyle = '#274b6d';
  ctx.fillRect(28, -6, 8, 12);
  ctx.restore();
  // gull + nest on the rock
  drawGull(ctx, state, 365, 540);
  if (state.flags.fedGull && !state.flags.tookFlint) {
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(352, 540);
    ctx.lineTo(362, 528);
    ctx.lineTo(372, 540);
    ctx.closePath();
    ctx.fill();
  }
  // Wren's lantern light on the path
  glowBlob(ctx, state.wrenX + 20 * state.facing, state.wrenY - 30, 90, 'rgba(255,179,71,0.25)', 0.6);
}

function paintLamp(ctx, state) {
  const rng = mulberry32(SEEDS.lamp);
  // round room, deep blue night
  ctx.fillStyle = '#1a2f47';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#24405e');
  wall.addColorStop(1, '#16283d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // riveted iron bands
  ctx.fillStyle = '#0e1c2c';
  ctx.fillRect(0, 120, VIEW_W, 10);
  ctx.fillRect(0, 300, VIEW_W, 10);
  // tower window with the sea
  windowGlow(ctx, 80, 150, 150, 170);
  // pipes and gears on the right
  ctx.strokeStyle = '#8a6d3a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(940, 60);
  ctx.lineTo(940, 560);
  ctx.moveTo(990, 60);
  ctx.lineTo(990, 560);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  for (const gy of [160, 320]) {
    ctx.beginPath();
    ctx.arc(965, gy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d1a';
    ctx.beginPath();
    ctx.arc(965, gy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
  }
  // floor
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 560, VIEW_W, 160);
  strokeField(ctx, rng, 0, 560, VIEW_W, 160, 60, '#4a3a28', 0.2, 70);
  // the great lens: concentric brass rings and glass
  const lx = 640;
  const ly = 330;
  const lit = state.flags.lampLit;
  if (lit) glowBlob(ctx, lx, ly, 260, 'rgba(255,233,168,0.55)', 0.9);
  ctx.fillStyle = '#8a6d1a';
  ctx.beginPath();
  ctx.arc(lx, ly, 150, 0, Math.PI * 2);
  ctx.fill();
  // Lit glass burns warm gold; clean glass is pale blue; soot is near-black.
  ctx.fillStyle = lit ? '#ffe9a8' : state.flags.lensClean ? '#cfe8ff' : '#3a3430';
  ctx.beginPath();
  ctx.arc(lx, ly, 132, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    glowBlob(ctx, lx, ly, 150, 'rgba(255,233,168,0.5)', 0.8);
  }
  if (!state.flags.lensClean) {
    // soot smudges
    ctx.fillStyle = 'rgba(20,16,12,0.55)';
    for (let i = 0; i < 8; i++) {
      const a = range(rng, 0, Math.PI * 2);
      const r = range(rng, 20, 110);
      ctx.beginPath();
      ctx.arc(lx + Math.cos(a) * r, ly + Math.sin(a) * r, range(rng, 12, 30), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // clean glass: bright rings and a star glint
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    for (const r of [44, 88, 120]) {
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(lx - 40, ly - 48, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // brass frame spokes
  ctx.strokeStyle = '#5e4a12';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(lx + Math.cos(a) * 132, ly + Math.sin(a) * 132);
    ctx.lineTo(lx + Math.cos(a) * 150, ly + Math.sin(a) * 150);
    ctx.stroke();
  }
  // the lamp bowl under the lens
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(560, 500, 160, 26);
  ctx.fillStyle = state.flags.lampFilled ? '#e8a83a' : '#3a2c22';
  ctx.beginPath();
  ctx.ellipse(640, 500, 80, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    // the beam sweeping out to sea
    const sweep = Math.sin(state.time * 0.5) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(60, 300 + sweep * 160);
    ctx.lineTo(60, 380 + sweep * 160);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glowBlob(ctx, 640, 500, 120, 'rgba(255,200,110,0.6)', 0.8);
  }
  // stairs down
  ctx.fillStyle = '#3a2c22';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1060 + i * 6, 520 - i * 28, 130 - i * 6, 12);
  }
  // Wren's lantern light
  glowBlob(ctx, state.wrenX + 20 * state.facing, state.wrenY - 30, 90, 'rgba(255,179,71,0.25)', 0.6);
}

// ---- hotspot markers -------------------------------------------------------

function drawHotspotMarkers(ctx, state, showLabels) {
  const hotspots = SCENES[state.scene].hotspots.filter((h) => !h.when || h.when(state));
  const pulse = 0.55 + Math.sin(state.time * 3) * 0.3;
  for (const h of hotspots) {
    const [hx, hy, hw, hh] = h.rect;
    const cx = hx + hw / 2;
    const cy = hy + 6;
    const hovered = state.hover === h.id;
    ctx.save();
    ctx.globalAlpha = hovered ? 1 : pulse;
    ctx.strokeStyle = hovered ? '#ffd98a' : '#f3e6c8';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 10 : 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (hovered || showLabels) {
      ctx.save();
      ctx.font = '600 13px Georgia, serif';
      const label = `${h.verb} ${h.label}`;
      const w = ctx.measureText(label).width + 16;
      const lx = Math.max(8, Math.min(VIEW_W - w - 8, cx - w / 2));
      const ly = Math.max(8, cy - 30);
      ctx.fillStyle = 'rgba(20,14,10,0.85)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#f3e6c8';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 8, ly + 11);
      ctx.restore();
    }
  }
}

// ---- main entry ------------------------------------------------------------

export function drawGame(ctx, state, mouse, showLabels) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'cottage') paintCottage(ctx, state);
  else if (state.scene === 'cliff') paintCliff(ctx, state);
  else paintLamp(ctx, state);
  drawHotspotMarkers(ctx, state, showLabels);
  drawWren(ctx, state);
  grain(ctx, VIEW_W, VIEW_H, 0.045);
  vignette(ctx, VIEW_W, VIEW_H, 0.3);
}

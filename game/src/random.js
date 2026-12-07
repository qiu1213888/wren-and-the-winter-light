// Seeded randomness and painted-stroke helpers.
// Every brush stroke the game draws comes from a seeded generator, so a scene
// looks the same on every load (and every screenshot) for a given seed.
// Nothing here touches the network or the DOM: pure numbers and paths.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A loose, hand-painted stroke: a slightly wobbly line with a soft edge.
// ctx: canvas context, rng: seeded generator, x/y: start, len: length,
// angle: direction, wobble: how far the middle may wander, width: stroke width.
export function brushStroke(ctx, rng, x, y, len, angle, wobble, width, color, alpha = 1) {
  const mx = x + Math.cos(angle) * len * 0.5 + range(rng, -wobble, wobble);
  const my = y + Math.sin(angle) * len * 0.5 + range(rng, -wobble, wobble);
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx, my, ex, ey);
  ctx.stroke();
  ctx.restore();
}

// Scatter n short strokes inside a rectangle, for wood grain, grass or sea chop.
export function strokeField(ctx, rng, x, y, w, h, n, color, alpha, maxLen = 26) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sx = range(rng, x, x + w);
    const sy = range(rng, y, y + h);
    const ang = range(rng, -0.5, 0.5) + (rng() < 0.5 ? 0 : Math.PI);
    const len = range(rng, 6, maxLen);
    ctx.lineWidth = range(rng, 1, 3);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

// A soft round blob, used for lamplight, fire glow and clouds.
export function glowBlob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Film grain: one small noise canvas, tiled over the scene at low alpha.
let grainCanvas = null;
export function grain(ctx, w, h, alpha = 0.05) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(160, 160);
    const rng = mulberry32(20261206);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  const pattern = ctx.createPattern(grainCanvas, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Darken the corners so the eye stays on the middle of the scene.
export function vignette(ctx, w, h, strength = 0.32) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(10,6,4,${strength})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

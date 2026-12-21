// Low-level drawing helpers and the game's signature widgets (the door keypad, the safe dial, the
// padlock and the framed clue chart). Everything is vector-drawn on the canvas, so the game ships
// no image or font files and every frame is deterministic.

import { PALETTE, CHART_CODE_TEXT } from './config.js';

/** A rounded rectangle path, filled or stroked by the caller. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Fill a vertical gradient between two colours inside a rectangle. */
export function vertical(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial glow centred at (cx, cy). */
export function glow(ctx, cx, cy, radius, inner, outer) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Horizontal wood-grain strokes so panels read as planks rather than flat colour. */
export function woodGrain(ctx, x, y, w, h, rows) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  for (let i = 1; i < rows; i += 1) {
    const yy = y + (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.bezierCurveTo(x + w * 0.3, yy - 2, x + w * 0.6, yy + 2, x + w, yy);
    ctx.stroke();
  }
  ctx.restore();
}

/** Drifting dust motes in the lamplight. `t` is seconds; deterministic for a fixed seed. */
export function dust(ctx, motes, t) {
  ctx.save();
  for (const m of motes) {
    const x = m.x + Math.sin(t * 0.25 + m.phase) * 14;
    const y = m.y - ((t * 6 + m.phase * 20) % 130);
    const a = 0.16 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.8 + m.phase));
    ctx.fillStyle = `rgba(255,214,150,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A little domed rivet on the ironwork. */
function rivet(ctx, x, y, r) {
  glow(ctx, x - r * 0.3, y - r * 0.3, r * 1.7, 'rgba(150,170,185,0.5)', 'rgba(150,170,185,0)');
  ctx.fillStyle = PALETTE.ironHi;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** A riveted iron plate: the door and the safe body are built from this. */
export function ironPlate(ctx, x, y, w, h, base, edge) {
  vertical(ctx, x, y, w, h, base, edge);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 6);
  ctx.stroke();
  const step = 46;
  for (let ry = y + 16; ry < y + h - 6; ry += step) {
    for (let rx = x + 16; rx < x + w - 6; rx += step) rivet(ctx, rx, ry, 3.2);
  }
}

// ---------------------------------------------------------------------------------------------
// The door keypad: a wall panel with a lit display and a 3x4 keypad the player actually presses.
// ---------------------------------------------------------------------------------------------

/** Geometry of one keypad button, given its index in the 3x4 grid. */
export function keypadButtonRect(rect, index) {
  const pad = 12;
  const gap = 6;
  const cols = 3;
  const displayH = 40;
  const gridTop = rect.y + pad + displayH + 8;
  const gridH = rect.h - pad * 2 - displayH - 8;
  const bw = (rect.w - pad * 2 - gap * (cols - 1)) / cols;
  const rows = 4;
  const bh = (gridH - gap * (rows - 1)) / rows;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { x: rect.x + pad + col * (bw + gap), y: gridTop + row * (bh + gap), w: bw, h: bh };
}

const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'];

/** Draw the keypad panel: bezel, display (the digits typed so far) and the twelve buttons. */
export function drawKeypad(ctx, rect, state) {
  // bezel
  ctx.fillStyle = '#1b2229';
  roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
  ctx.stroke();

  // display
  const dW = rect.w - 24;
  const dH = 40;
  const dX = rect.x + 12;
  const dY = rect.y + 12;
  const unlocked = state.flags.keypadUnlocked;
  ctx.fillStyle = unlocked ? 'rgba(20,60,40,0.95)' : 'rgba(10,26,18,0.95)';
  roundRect(ctx, dX, dY, dW, dH, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,231,160,0.4)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, dX, dY, dW, dH, 6);
  ctx.stroke();
  const shown = unlocked ? 'OPEN' : (state.keypadEntry.padEnd(4, '_'));
  ctx.fillStyle = unlocked ? PALETTE.green : '#8ef0b6';
  ctx.font = '700 26px "Consolas", "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shown, dX + dW / 2, dY + dH / 2 + 1);

  // buttons
  for (let i = 0; i < KEY_LABELS.length; i += 1) {
    const b = keypadButtonRect(rect, i);
    const label = KEY_LABELS[i];
    const isFn = label === 'CLR' || label === 'OK';
    const hot = state.keypadPress === label;
    ctx.fillStyle = hot ? 'rgba(240,185,90,0.85)' : isFn ? '#2b3a30' : '#2a343d';
    roundRect(ctx, b.x, b.y, b.w, b.h, 5);
    ctx.fill();
    ctx.strokeStyle = hot ? PALETTE.brassHi : 'rgba(120,140,155,0.55)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 5);
    ctx.stroke();
    ctx.fillStyle = hot ? '#101418' : isFn ? PALETTE.accent : PALETTE.ink;
    ctx.font = `${isFn ? '700 14px' : '700 20px'} "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// ---------------------------------------------------------------------------------------------
// The wall-safe dial: a brass ring of numbers 1..12 with a pointer you turn to the combination.
// ---------------------------------------------------------------------------------------------

/** Draw the safe door and its combination dial. `value` is the number the pointer sits on. */
export function drawDial(ctx, cx, cy, r, value, open) {
  ctx.save();
  // dial face
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  face.addColorStop(0, '#cfd8dd');
  face.addColorStop(1, '#7d8992');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = open ? PALETTE.green : PALETTE.brass;
  ctx.stroke();

  // numbers 1..12 around the rim; 12 at the top, clockwise
  for (let n = 1; n <= 12; n += 1) {
    const a = ((n === 12 ? 0 : n) / 12) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * r * 0.78;
    const ny = cy + Math.sin(a) * r * 0.78;
    ctx.fillStyle = '#1a222a';
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), nx, ny);
    // tick
    ctx.strokeStyle = 'rgba(20,30,40,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
    ctx.lineTo(cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.97);
    ctx.stroke();
  }

  // pointer at the current value
  const va = ((value === 12 ? 0 : value) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(va) * r * 0.82, cy + Math.sin(va) * r * 0.82);
  ctx.stroke();
  // hub
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  // knob grip
  ctx.strokeStyle = 'rgba(30,20,10,0.4)';
  ctx.lineWidth = 2;
  for (let g = 0; g < 8; g += 1) {
    const ga = (g / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ga) * r * 0.2, cy + Math.sin(ga) * r * 0.2);
    ctx.lineTo(cx + Math.cos(ga) * r * 0.42, cy + Math.sin(ga) * r * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// A padlock that reads as a lock at a glance, open or shut.
// ---------------------------------------------------------------------------------------------

export function drawPadlock(ctx, cx, cy, s, open) {
  ctx.save();
  // shackle
  ctx.strokeStyle = PALETTE.ironHi;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (open) {
    ctx.arc(cx - s * 0.12, cy - s * 0.55, s * 0.28, Math.PI, Math.PI * 2.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.4, cy - s * 0.55);
    ctx.lineTo(cx - s * 0.4, cy - s * 0.2);
    ctx.stroke();
  } else {
    ctx.arc(cx, cy - s * 0.5, s * 0.3, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, cy - s * 0.5);
    ctx.lineTo(cx - s * 0.3, cy - s * 0.18);
    ctx.moveTo(cx + s * 0.3, cy - s * 0.5);
    ctx.lineTo(cx + s * 0.3, cy - s * 0.18);
    ctx.stroke();
  }
  // body
  ctx.fillStyle = open ? PALETTE.green : PALETTE.brass;
  roundRect(ctx, cx - s * 0.42, cy - s * 0.18, s * 0.84, s * 0.72, s * 0.12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,28,12,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // keyhole
  ctx.fillStyle = 'rgba(20,14,6,0.8)';
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.12, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - s * 0.03, cy + s * 0.12, s * 0.06, s * 0.22);
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// The framed clue chart on the wall: a sea chart whose engraving hides the keypad code in plain
// sight ("EST. 3 · 1 · 4").
// ---------------------------------------------------------------------------------------------

export function drawFramedChart(ctx, rect, state) {
  const { x, y, w, h } = rect;
  // frame
  ctx.fillStyle = '#5a4326';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 6);
  ctx.stroke();
  // aged paper
  vertical(ctx, x, y, w, h, '#e9dfc2', '#cdbf98');
  // coastline
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = 'rgba(120,150,160,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.62);
  ctx.bezierCurveTo(x + w * 0.3, y + h * 0.5, x + w * 0.5, y + h * 0.78, x + w, y + h * 0.66);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,80,90,0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i += 1) {
    const yy = y + 24 + i * 15;
    ctx.beginPath();
    ctx.moveTo(x + 10, yy);
    ctx.lineTo(x + w - 10, yy);
    ctx.stroke();
  }
  // title
  ctx.fillStyle = '#3a3020';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE KEEPER’S CHART', x + w / 2, y + 24);
  // the hidden code, engraved as a foundling date at the foot of the chart
  ctx.fillStyle = state && state.chartRead ? '#8a2f2b' : '#5a4a30';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(`EST.  ${CHART_CODE_TEXT}  ·  1881`, x + w / 2, y + h - 18);
  ctx.textAlign = 'left';
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// Inventory icons.
// ---------------------------------------------------------------------------------------------

export function itemIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = PALETTE.brassHi;
  ctx.fillStyle = PALETTE.brass;
  if (kind === 'key') {
    ctx.beginPath();
    ctx.arc(-s * 0.34, 0, s * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, 0);
    ctx.lineTo(s * 0.52, 0);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.26);
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.26, s * 0.2);
    ctx.stroke();
  } else if (kind === 'note') {
    ctx.beginPath();
    ctx.rect(-s * 0.34, -s * 0.42, s * 0.68, s * 0.84);
    ctx.fillStyle = '#e9dfc2';
    ctx.fill();
    ctx.strokeStyle = '#b3a077';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60,50,30,0.6)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.24 + i * s * 0.16);
      ctx.lineTo(s * 0.22, -s * 0.24 + i * s * 0.16);
      ctx.stroke();
    }
  } else {
    // oil can
    ctx.fillStyle = '#8a6a3a';
    roundRect(ctx, -s * 0.32, -s * 0.12, s * 0.56, s * 0.5, s * 0.08);
    ctx.fill();
    ctx.strokeStyle = '#4a3418';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.24, -s * 0.02);
    ctx.lineTo(s * 0.5, -s * 0.34);
    ctx.strokeStyle = PALETTE.brassHi;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

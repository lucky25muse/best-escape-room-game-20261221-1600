// The painted room: a stone lighthouse lamp room at night with an iron door (its keypad and a
// deadbolt), a wall safe with a combination dial, the keeper's framed chart (the first clue) and a
// desk (the torn note and an oil tin). Everything is drawn from primitives, so the scene ships no
// art files and the same seed always paints the same frame.

import { PALETTE, ROOM, VIEW, HOTSPOTS } from './config.js';
import { makeRandom } from './random.js';
import {
  roundRect, vertical, glow, woodGrain, dust, ironPlate,
  drawKeypad, drawDial, drawPadlock, drawFramedChart,
} from './art.js';

const moteCache = new Map();
function motesFor(seed) {
  if (moteCache.has(seed)) return moteCache.get(seed);
  const rnd = makeRandom(seed * 7919 + 13);
  const motes = [];
  for (let i = 0; i < 44; i += 1) {
    motes.push({ x: 240 + rnd() * 840, y: 110 + rnd() * 360, r: 0.8 + rnd() * 1.7, phase: rnd() * 6.28 });
  }
  moteCache.set(seed, motes);
  return motes;
}

function drawWall(ctx) {
  vertical(ctx, 0, ROOM.wallTop, VIEW.width, ROOM.wallBottom - ROOM.wallTop, PALETTE.wallHi, PALETTE.wallLo);
  // stone courses
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1.5;
  for (let y = 40; y < ROOM.wallBottom; y += 58) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = 40; x < VIEW.width; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, ROOM.wallBottom);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
  }
  ctx.restore();
  // floor
  vertical(ctx, 0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop, PALETTE.floorHi, PALETTE.floorLo);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  for (let y = ROOM.floorTop + 26; y < ROOM.floorBottom; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPorthole(ctx) {
  const cx = 1130;
  const cy = 128;
  const r = 60;
  glow(ctx, cx, cy, r * 1.7, 'rgba(150,190,255,0.28)', 'rgba(150,190,255,0)');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  vertical(ctx, cx - r, cy - r, r * 2, r * 2, '#0e1a30', '#12233f');
  const rnd = makeRandom(51);
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = 'rgba(200,220,255,0.7)';
    ctx.beginPath();
    ctx.arc(cx - r + rnd() * r * 2, cy - r + rnd() * r * 2, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e9f1ff';
  ctx.beginPath();
  ctx.arc(cx + 16, cy - 12, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // brass ring + rivets
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawLamp(ctx) {
  const cx = 640;
  ctx.save();
  ctx.strokeStyle = '#0c1014';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, 84);
  ctx.stroke();
  glow(ctx, cx, 190, 380, 'rgba(255,201,120,0.20)', 'rgba(255,201,120,0)');
  ctx.fillStyle = '#1b2229';
  ctx.beginPath();
  ctx.moveTo(cx - 44, 84);
  ctx.lineTo(cx + 44, 84);
  ctx.lineTo(cx + 28, 120);
  ctx.lineTo(cx - 28, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.95)';
  ctx.beginPath();
  ctx.ellipse(cx, 120, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, cx, 120, 48, 'rgba(255,224,160,0.9)', 'rgba(255,224,160,0)');
  ctx.restore();
}

/** Three little lock icons over the door show how many of the locks are open. */
function drawLockStatus(ctx, state) {
  const x0 = 120;
  const y = 96;
  const defs = [
    { on: state.flags.keypadUnlocked },
    { on: state.flags.safeOpen },
    { on: state.flags.doorOpen },
  ];
  ctx.save();
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.textAlign = 'left';
  ctx.fillText('LOCKS', x0 - 54, y + 6);
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.globalAlpha = defs[i].on ? 1 : 0.5;
    drawPadlock(ctx, x0 + i * 26, y, 20, defs[i].on);
    ctx.restore();
  }
  ctx.restore();
}

function drawDoor(ctx, state) {
  const rect = { x: 74, y: 118, w: 250, h: 350 };
  // stone frame
  ctx.fillStyle = '#39424a';
  roundRect(ctx, rect.x - 14, rect.y - 14, rect.w + 28, rect.h + 28, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (state.flags.doorOpen) {
    // the way out: bright night beyond, the leaf swung to the left
    const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
    g.addColorStop(0, '#8fb6e6');
    g.addColorStop(0.5, '#cfe2ff');
    g.addColorStop(1, '#25415e');
    ctx.fillStyle = g;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    glow(ctx, rect.x + rect.w * 0.6, rect.y + rect.h * 0.45, 200, 'rgba(230,244,255,0.7)', 'rgba(230,244,255,0)');
    // distant sea horizon
    ctx.fillStyle = 'rgba(40,70,100,0.55)';
    ctx.fillRect(rect.x, rect.y + rect.h * 0.7, rect.w, rect.h * 0.3);
    // door leaf on the left
    ctx.fillStyle = PALETTE.ironDark;
    ctx.fillRect(rect.x - 34, rect.y, 34, rect.h);
    ctx.strokeStyle = PALETTE.ironHi;
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x - 34, rect.y, 34, rect.h);
  } else {
    ironPlate(ctx, rect.x, rect.y, rect.w, rect.h, PALETTE.iron, PALETTE.ironDark);
    // handle
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 34, rect.y + rect.h * 0.52, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2a10';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ironHi;
    roundRect(ctx, rect.x + rect.w - 46, rect.y + rect.h * 0.5 - 4, 22, 8, 3);
    ctx.fill();
    // deadbolt plate
    const bx = rect.x + rect.w - 96;
    const by = rect.y + rect.h * 0.34;
    ctx.fillStyle = '#2b343c';
    roundRect(ctx, bx, by, 44, 64, 5);
    ctx.fill();
    ctx.strokeStyle = state.flags.doorOpen ? PALETTE.green : PALETTE.ironHi;
    ctx.lineWidth = 2;
    roundRect(ctx, bx, by, 44, 64, 5);
    ctx.stroke();
    // keyhole
    ctx.fillStyle = '#0a0d10';
    ctx.beginPath();
    ctx.arc(bx + 22, by + 26, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx + 20, by + 26, 4, 16);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEADBOLT', bx + 22, by + 58);
    ctx.textAlign = 'left';
    // door number / label
    ctx.fillStyle = 'rgba(240,185,90,0.85)';
    ctx.font = '700 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAMP ROOM', rect.x + rect.w / 2, rect.y + 44);
    ctx.textAlign = 'left';
  }
  drawLockStatus(ctx, state);
}

function drawSafe(ctx, state) {
  const rect = { x: 878, y: 246, w: 324, h: 256 };
  ironPlate(ctx, rect.x, rect.y, rect.w, rect.h, '#39434c', '#202830');
  // inner recess when open
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#0c1116';
    roundRect(ctx, rect.x + 26, rect.y + 26, rect.w - 52, rect.h - 52, 6);
    ctx.fill();
    // the key already taken: just an empty hook
    ctx.strokeStyle = 'rgba(120,140,155,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h * 0.42, 10, Math.PI * 0.2, Math.PI * 1.1);
    ctx.stroke();
  }
  drawDial(ctx, rect.x + rect.w / 2 + 26, rect.y + rect.h / 2 + 6, 78, state.dialValue, state.flags.safeOpen);
  // label
  ctx.fillStyle = 'rgba(240,185,90,0.8)';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WALL SAFE', rect.x + 18, rect.y + 26);
}

function drawDesk(ctx, state) {
  const rect = { x: 556, y: 372, w: 272, h: 116 };
  // top
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, rect.x, rect.y, rect.w, 24, 5);
  ctx.fill();
  woodGrain(ctx, rect.x, rect.y, rect.w, 24, 3);
  // legs
  ctx.fillStyle = PALETTE.woodLo;
  ctx.fillRect(rect.x + 16, rect.y + 24, 16, rect.h - 24);
  ctx.fillRect(rect.x + rect.w - 32, rect.y + 24, 16, rect.h - 24);
  // drawer front
  ctx.fillStyle = PALETTE.woodHi ? PALETTE.woodHi : '#5a3d26';
  roundRect(ctx, rect.x + 52, rect.y + 30, rect.w - 104, 40, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(rect.x + rect.w / 2, rect.y + 50, 4, 0, Math.PI * 2);
  ctx.fill();
  // the torn note glowing on the desk before it is taken
  if (!state.flags.foundNote) {
    glow(ctx, rect.x + 70, rect.y + 8, 26, 'rgba(255,224,160,0.45)', 'rgba(255,224,160,0)');
    ctx.fillStyle = '#e9dfc2';
    ctx.save();
    ctx.translate(rect.x + 70, rect.y + 6);
    ctx.rotate(-0.12);
    ctx.fillRect(-16, -6, 32, 20);
    ctx.strokeStyle = '#b3a077';
    ctx.lineWidth = 1;
    ctx.strokeRect(-16, -6, 32, 20);
    ctx.restore();
  }
  // lamp-oil tin before it is taken
  if (!state.flags.foundOil) {
    ctx.fillStyle = '#8a6a3a';
    roundRect(ctx, rect.x + rect.w - 84, rect.y + 2, 26, 20, 3);
    ctx.fill();
    ctx.strokeStyle = '#4a3418';
    ctx.stroke();
  }
}

/** A pulsing marker and label over a hotspot, brighter while hovered. */
function drawHotspot(ctx, hot, hovered, t) {
  const cx = hot.rect.x + hot.rect.w / 2;
  const cy = hot.rect.y + 16;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  const r = 11 + pulse * 3;
  ctx.save();
  ctx.globalAlpha = hovered ? 1 : 0.8;
  glow(ctx, cx, cy, 30, `rgba(255,214,150,${0.24 + pulse * 0.16})`, 'rgba(255,214,150,0)');
  ctx.strokeStyle = hovered ? '#ffe6b0' : 'rgba(255,220,160,0.8)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe6b0';
  ctx.fill();
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  const text = hot.label;
  const tw = ctx.measureText(text).width;
  const chipW = tw + 18;
  const chipX = cx - chipW / 2;
  const chipY = cy + r + 7;
  ctx.fillStyle = hovered ? 'rgba(24,16,10,0.94)' : 'rgba(24,16,10,0.62)';
  roundRect(ctx, chipX, chipY, chipW, 21, 6);
  ctx.fill();
  ctx.fillStyle = hovered ? '#ffe6b0' : '#d9c6a4';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, chipX + 9, chipY + 11);
  ctx.restore();
}

/** Draw the whole room for the current state. */
export function drawScene(ctx, state) {
  drawWall(ctx);
  drawPorthole(ctx);
  drawLamp(ctx);
  drawFramedChart(ctx, HOTSPOTS[0].rect, state);
  drawDoor(ctx, state);
  drawKeypad(ctx, HOTSPOTS[1].rect, state);
  drawSafe(ctx, state);
  drawDesk(ctx, state);
  dust(ctx, motesFor(state.seed), state.t);
  if (state.view === 'play') {
    for (const hot of HOTSPOTS) {
      // the keypad and its buttons are their own interactive surface; skip its generic marker so it
      // does not cover the digits
      if (hot.id === 'keypad') continue;
      drawHotspot(ctx, hot, state.hover === hot.id, state.t);
    }
  }
}

export { VIEW };

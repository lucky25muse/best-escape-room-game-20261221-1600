// The interface over the scene: the dialogue panel, the satchel of things found, a small lock
// counter, and the title and ending cards. Kept apart from the room art so each file has one job.

import { PALETTE, VIEW } from './config.js';
import { roundRect, itemIcon } from './art.js';
import { itemDef, promptLine, locksOpen } from './state.js';

export const DIALOGUE = { x: 40, y: 548, w: 1200, h: 78 };
export const INVENTORY = { x: 40, y: 636, w: 1200, h: 64 };
export const SLOT = { size: 54 };

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The speaker and the current line on a warm panel. */
export function drawDialogue(ctx, state) {
  const { x, y, w, h } = DIALOGUE;
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,20,0.9)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,185,90,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, x + 22, y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '400 18px "Segoe UI", Georgia, serif';
  const lines = wrap(ctx, state.line || '', w - 44).slice(0, 2);
  for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], x + 22, y + 54 + i * 22);
  ctx.restore();
}

/** The satchel: one chip per item found, the held one ringed in brass. */
export function drawInventory(ctx, state) {
  const { x, y, w, h } = INVENTORY;
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,20,0.78)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,185,90,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', x + 16, y + h / 2);
  const startX = x + 104;
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(169,182,191,0.65)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('empty — search the room', startX, y + h / 2);
  }
  for (let i = 0; i < state.inventory.length; i += 1) {
    const id = state.inventory[i];
    const boxX = startX + i * (SLOT.size + 14);
    const boxY = y + (h - SLOT.size) / 2;
    const heldNow = state.selected === id;
    ctx.fillStyle = heldNow ? 'rgba(240,185,90,0.22)' : 'rgba(44,52,60,0.85)';
    roundRect(ctx, boxX, boxY, SLOT.size, SLOT.size, 8);
    ctx.fill();
    ctx.strokeStyle = heldNow ? PALETTE.brassHi : 'rgba(240,185,90,0.4)';
    ctx.lineWidth = heldNow ? 3 : 1.5;
    roundRect(ctx, boxX, boxY, SLOT.size, SLOT.size, 8);
    ctx.stroke();
    itemIcon(ctx, itemDef(id).icon, boxX + SLOT.size / 2, boxY + SLOT.size / 2 - 5, SLOT.size * 0.6);
    ctx.fillStyle = heldNow ? PALETTE.ink : PALETTE.inkDim;
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemDef(id).name, boxX + SLOT.size / 2, boxY + SLOT.size - 7);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

/** A small "LOCKS OPEN n/3" chip in the top-right corner. */
export function drawLockCounter(ctx, state) {
  const n = locksOpen(state);
  const w = 168;
  const h = 34;
  const x = VIEW.width - w - 32;
  const y = 26;
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,20,0.8)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,185,90,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('LOCKED DOOR', x + 14, y + h / 2);
  ctx.fillStyle = n >= 3 ? PALETTE.green : PALETTE.accent;
  ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${n} / 3 OPEN`, x + w - 14, y + h / 2);
  ctx.restore();
}

/** The title card over a dimmed room. */
export function drawTitle(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,11,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d489';
  ctx.font = '700 72px Georgia, "Times New Roman", serif';
  ctx.fillText('The Keeper’s Lock', VIEW.width / 2, 258);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('escape one lamp room, three locks, a single night', VIEW.width / 2, 306);
  ctx.fillStyle = 'rgba(238,240,230,0.92)';
  ctx.font = '500 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Click to begin', VIEW.width / 2, 428);
  ctx.strokeStyle = 'rgba(240,185,90,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW.width / 2 - 96, 448);
  ctx.lineTo(VIEW.width / 2 + 96, 448);
  ctx.stroke();
  ctx.restore();
}

/** The closing card once the door is open. */
export function drawEnding(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,13,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d489';
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText('Out into the night.', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText('Keypad, safe and deadbolt — all three locks beaten. The light stays lit for the next keeper.', VIEW.width / 2, 308);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('— THE END —', VIEW.width / 2, 400);
  ctx.restore();
}

/** Draw the interface for the current view. */
export function drawHUD(ctx, state) {
  if (state.view === 'title') {
    drawTitle(ctx);
    return;
  }
  if (state.view === 'ending') {
    drawEnding(ctx);
    return;
  }
  if (!state.line) state.line = promptLine(state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawLockCounter(ctx, state);
  if (state.selected) {
    ctx.save();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Holding: ${itemDef(state.selected).name} — click a lock to use it`, VIEW.width - 52, 540);
    ctx.restore();
  }
}

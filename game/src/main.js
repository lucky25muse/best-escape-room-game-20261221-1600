// Boot and the single render loop for "The Keeper's Lock". The canvas stays at the logical
// 1280x720 aspect and is scaled to the window; the scene is repainted each frame so the lamp,
// dust and dial breathe. ?shot=... freezes a scene for the screenshots.

import { VIEW } from './config.js';
import { createState, promptLine } from './state.js';
import { drawScene } from './scene.js';
import { drawHUD } from './ui.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

/** Fit the fixed-aspect canvas inside the window and centre it. */
function fit() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

function render(state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawScene(ctx, state);
  drawHUD(ctx, state);
}

if (shot) {
  const state = stageShot(shot);
  let painted = 0;
  function paint() {
    render(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  const state = createState(Math.floor(Math.random() * 4294967296));
  state.view = 'title';
  const redraw = () => render(state);
  createInput(canvas, state, redraw);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    state.t += dt;
    if (state.chime > 0) state.chime = Math.max(0, state.chime - dt);
    if (state.keypadPress && state.t - state.keypadPressT > 0.32) state.keypadPress = null;
    if (state.view === 'play' && !state.line) state.line = promptLine(state);
    render(state);
    requestAnimationFrame(frame);
  }
  status.textContent = 'The Keeper’s Lock. A one-room escape game. Click to begin.';
  requestAnimationFrame(frame);
}

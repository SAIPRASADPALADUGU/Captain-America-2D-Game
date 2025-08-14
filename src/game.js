import { state } from './state.js';
import { resizeCanvas, rects } from './utils.js';
import { G } from './constants.js';
import { Player } from './entities/player.js';
import { updateDrones } from './entities/drone.js';
import { buildLevel } from './level.js';
import { drawBg, drawSolids, drawFlag, drawDrones, drawBullets, drawMovers } from './render.js';
import { runTests } from './tests.js';

// HUD
const elHearts = document.getElementById('hearts');
const elLeft   = document.getElementById('left');
const elShots  = document.getElementById('shots');

// Overlay
const ov      = document.getElementById('overlay');
const ovTitle = document.getElementById('ovTitle');
const ovBody  = document.getElementById('ovBody');
const ovBtn   = document.getElementById('ovBtn');
const skullArt= document.getElementById('skullArt');

// Canvas
state.cvs = document.getElementById('game');
state.ctx = state.cvs.getContext('2d');

// Inject gravity to state for shared usage
state.g = G;

// HUD update
function updateHUD() {
  const p = state.player;
  elHearts.textContent = '❤️'.repeat(p.hearts) + '🤍'.repeat(Math.max(0, p.maxHearts - p.hearts));
  elLeft.textContent = String(state.drones.filter(d => d.alive).length);
  elShots.textContent = String(p.shots);
}

// Overlay helpers
function showOverlay(title, body, btnText, onContinue, showSkull=false) {
  ovTitle.textContent = title;
  ovBody.textContent = body;
  ovBtn.textContent = btnText || 'Continue';
  skullArt.style.display = showSkull ? 'block' : 'none';
  ov.style.display = 'grid';
  state.paused = true;
  ov.setAttribute('aria-hidden','false');
  ovBtn.onclick = () => { hideOverlay(); onContinue && onContinue(); };
}
function hideOverlay() {
  ov.style.display = 'none';
  state.paused = false;
  ov.setAttribute('aria-hidden','true');
  skullArt.style.display = 'none';
}

// Game flow
function win()  { showOverlay('Mission Complete', 'All drones neutralized.', 'Play Again', () => start(), false); }
function lose() { showOverlay('Mission Failed', 'Touched a cyan moving box.', 'Retry', () => start(), true); }

function start() {
  buildLevel();
  state.player = new Player({ onLose: lose, onHUD: updateHUD });
  state.paused = false;
  state.lastTime = performance.now();
  updateHUD();
}

// Resize behavior
function onResize() {
  resizeCanvas(state);
  buildLevel();
  if (state.player) { state.player.y = state.H - 64 - state.player.h; state.camX = 0; }
}
window.addEventListener('resize', onResize);

// Loop
function update(dt, t) {
  state.now = t;

  // Gravity application here (keeps order explicit)
  state.player.vy += state.g * dt;

  state.player.update(dt);
  updateDrones(dt, state.player);

  // Bullets
  for (const b of state.bullets) {
    if (!b.alive) continue;
    b.x += b.vx * dt;
    for (const s of state.solids) { if (rects(b, s)) { b.alive = false; break; } }
    for (const d of state.drones) { if (d.alive && rects(b, d)) { d.alive = false; b.alive = false; break; } }
    if (b.x < state.camX - 100 || b.x > state.camX + state.W + 100) b.alive = false;
  }

  // Movers (cyan hazards)
  for (const m of state.movers) {
    m.x += m.vx * dt;
    if (m.x < m.minX) { m.x = m.minX; m.vx =  Math.abs(m.vx); }
    else if (m.x + m.w > m.maxX) { m.x = m.maxX - m.w; m.vx = -Math.abs(m.vx); }
  }

  // Win check
  if (state.flag && rects(state.player.rect, state.flag)) win();

  updateHUD();
}

function draw() {
  drawBg();
  drawSolids();
  drawFlag();
  drawDrones();
  drawBullets();
  drawMovers();
  state.player.draw();

  // Ground baseline guide
  state.ctx.fillStyle = '#0ea5e9';
  state.ctx.fillRect(-state.camX, state.H - 64, state.levelWidth, 2);
}

function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min((t - state.lastTime) / 1000, 0.033);
  state.lastTime = t;
  if (!state.paused) update(dt, t);
  draw();
}

// Boot
onResize();
start();

// Run tests (kept as before)
runTests({
  start: () => start(),
  playerRef: () => state.player
});

requestAnimationFrame(frame);

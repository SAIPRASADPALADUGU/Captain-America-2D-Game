import { state, clearWorld } from './state.js';
import { TILE } from './constants.js';

// World builders (SAFE solids)
export const ground   = (x, y, w)       => state.solids.push({ x, y, w, h: 64,      type: 'ground' });
export const platform = (x, y, tiles)   => state.solids.push({ x, y, w: tiles*TILE, h: 16, type: 'plat'   });
export const block    = (x, y)          => state.solids.push({ x, y, w: TILE,       h: TILE, type: 'block' });

// Cyan moving hazards (lethal + block)
export function mbox(x, y, w, h, vx, minX, maxX) {
  state.movers.push({ x, y, w, h, vx, minX, maxX, type: 'mblock' });
}

// Enemies
export function spawnDrone(x, y, vx) {
  state.drones.push({ x, y, w: 40, h: 38, vx, vy: 0, alive: true });
}

// Build the level for current screen size
export function buildLevel() {
  clearWorld();
  state.levelWidth = Math.max(2600, Math.floor(state.W * 3));

  // Ground (SAFE)
  ground(0,    state.H - 64, Math.min(900, state.levelWidth / 3));
  ground(980,  state.H - 64, Math.min(700, state.levelWidth / 3));
  ground(1780, state.H - 64, Math.min(820, state.levelWidth / 3));

  // SAFE airborne platforms
  platform(360,  state.H - 220, 4);
  platform(720,  state.H - 280, 3);
  platform(1280, state.H - 260, 4);
  platform(1620, state.H - 220, 2);
  platform(2100, state.H - 260, 4);

  // SAFE static boxes
  block(600,  state.H - 112);
  block(1450, state.H - 112);
  block(1900, state.H - 112);

  // CYAN moving hazards
  mbox(1050, state.H - 64 - 48, 44, 44,  90,  980, 1180);
  mbox(1550, state.H - 64 - 48, 44, 44, -120, 1480, 1660);
  mbox(2250, state.H - 64 - 48, 44, 44, 110, 2100, 2350);

  // Flag
  state.flag = { x: state.levelWidth - 90, y: state.H - 64 - 220, w: 10, h: 220 };

  // Drones
  spawnDrone(520,  state.H - 64 - 38,  80);
  spawnDrone(880,  state.H - 64 - 38, -60);
  spawnDrone(1400, state.H - 64 - 38,  70);
  spawnDrone(1700, state.H - 64 - 38, -90);
  spawnDrone(2150, state.H - 64 - 38,  60);
}

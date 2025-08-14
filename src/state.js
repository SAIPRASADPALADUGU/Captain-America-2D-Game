// Central mutable state shared across modules.
export const state = {
  // canvas
  cvs: null,
  ctx: null,
  W: window.innerWidth,
  H: window.innerHeight,

  // timing
  now: performance.now(),
  lastTime: performance.now(),
  paused: false,

  // world
  camX: 0,
  levelWidth: Math.max(2600, Math.floor(window.innerWidth * 3)),
  solids: [],
  drones: [],
  bullets: [],
  movers: [],
  flag: null,

  // player instance
  player: null,
};

// Simple helpers to clear world arrays
export function clearWorld() {
  state.solids.length = 0;
  state.drones.length = 0;
  state.bullets.length = 0;
  state.movers.length = 0;
  state.flag = null;
  state.camX = 0;
}

import { rects } from '../utils.js';
import { state } from '../state.js';

// Simple walker drones (can be stomped)
export function updateDrones(dt, player) {
  for (const d of state.drones) {
    if (!d.alive) continue;

    d.vy += state.g;         // gravity injected by game.js
    d.x  += d.vx * dt;
    d.y  += d.vy * dt;

    // Collide with safe solids
    for (const s of state.solids) {
      if (!rects(d, s)) continue;
      const fromTop = (d.y + d.h) - s.y <= 14 && d.vy > 0;
      if (fromTop) { d.y = s.y - d.h; d.vy = 0; }
      else {
        if (d.x + d.w/2 < s.x + s.w/2) { d.x = s.x - d.w; d.vx = -Math.abs(d.vx); }
        else { d.x = s.x + s.w; d.vx =  Math.abs(d.vx); }
      }
    }

    // Edge turn
    const aheadX = d.x + (d.vx > 0 ? d.w + 2 : -2);
    const foot = { x: aheadX, y: d.y + d.h + 2, w: 2, h: 2 };
    let onEdge = true; for (const s of state.solids) if (rects(foot, s)) { onEdge = false; break; }
    if (onEdge) d.vx *= -1;

    // Player interaction
    if (rects(d, player.rect)) {
      if (player.vy > 0 && player.y + player.h - d.y < 18) { d.alive = false; player.vy = -520; }
      else player.damage();
    }
  }
}

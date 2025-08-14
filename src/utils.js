export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rects = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x &&
  a.y < b.y + b.h && a.y + a.h > b.y;

// Resolves AABB vs AABB; mutates entity x/y/vx/vy/onGround
export function resolveRect(ent, solid) {
  const a = { x: ent.x, y: ent.y, w: ent.w, h: ent.h };
  const b = solid;

  const dx1 = b.x + b.w - a.x; // from left
  const dx2 = a.x + a.w - b.x; // from right
  const dy1 = b.y + b.h - a.y; // from top
  const dy2 = a.y + a.h - b.y; // from bottom
  const minX = Math.min(dx1, dx2);
  const minY = Math.min(dy1, dy2);

  if (minX < minY) {
    if (dx1 < dx2) ent.x = b.x + b.w; else ent.x = b.x - a.w;
    ent.vx = 0;
  } else {
    if (dy1 < dy2) { ent.y = b.y + b.h; ent.vy = 10; }
    else { ent.y = b.y - a.h; ent.vy = 0; ent.onGround = true; }
  }
}

// Resize canvas to device pixels (keeps it sharp)
export function resizeCanvas(state) {
  state.W = window.innerWidth;
  state.H = window.innerHeight;
  state.cvs.width = state.W;
  state.cvs.height = state.H;
}

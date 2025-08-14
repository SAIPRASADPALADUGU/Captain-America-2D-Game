import { state } from './state.js';

export function drawBg() {
  const { ctx, W, H } = state;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#16233e');
  g.addColorStop(1, '#0b0f16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function drawSolids() {
  const { ctx, camX } = state;
  for (const s of state.solids) {
    const c = s.type === 'ground' ? '#334155' :
              s.type === 'plat'   ? '#1e3a8a' :
              '#475569';
    ctx.fillStyle = c;
    ctx.fillRect(s.x - camX, s.y, s.w, s.h);
  }
}

export function drawFlag() {
  const { ctx, camX } = state;
  if (!state.flag) return;
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(state.flag.x - camX, state.flag.y, state.flag.w, state.flag.h);
}

export function drawDrones() {
  const { ctx, camX } = state;
  ctx.fillStyle = '#7dd3fc';
  for (const d of state.drones) if (d.alive) ctx.fillRect(d.x - camX, d.y, d.w, d.h);
}

export function drawBullets() {
  const { ctx, camX } = state;
  ctx.fillStyle = '#fbbf24';
  for (const b of state.bullets) if (b.alive) ctx.fillRect(b.x - camX, b.y, b.w, b.h);
}

export function drawMovers() {
  const { ctx, camX } = state;
  ctx.fillStyle = '#06b6d4'; // cyan lethal
  for (const m of state.movers) ctx.fillRect(m.x - camX, m.y, m.w, m.h);
}

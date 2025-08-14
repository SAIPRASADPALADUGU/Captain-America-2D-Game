import { AIR, RUN, MAXV, BOOST, BULLET_SPEED, BULLET_COOLDOWN,
         PLAYER_W, PLAYER_H, SPRITE_W, SPRITE_H } from '../constants.js';
import { clamp, rects, resolveRect } from '../utils.js';
import { keys } from '../input.js';
import { capImg, capReady } from '../assets.js';
import { state } from '../state.js';

export class Player {
  constructor({ onLose, onHUD }) {
    this.onLose = onLose;   // callback to trigger lose overlay
    this.onHUD  = onHUD;    // callback to refresh HUD
    this.reset();
  }
  reset() {
    this.x = 80; this.y = state.H - 64 - PLAYER_H;
    this.vx = 0; this.vy = 0; this.onGround = false;
    this.hearts = 3; this.maxHearts = 5;
    this.facing = 1; this.lastShot = -1e9; this.shots = 0; this.invUntil = 0;
  }
  get w() { return PLAYER_W; } get h() { return PLAYER_H; }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }

  damage() {
    if (state.now < this.invUntil) return;
    this.hearts--;
    this.invUntil = state.now + 700;
    if (this.hearts <= 0) this.onLose();
    this.onHUD();
  }

  tryShoot() {
    if (state.now - this.lastShot < BULLET_COOLDOWN) return;
    const dir = this.facing >= 0 ? 1 : -1;
    state.bullets.push({
      x: this.x + this.w/2 + dir*18,
      y: this.y + this.h*0.45, w: 14, h: 6,
      vx: dir * BULLET_SPEED, alive: true
    });
    this.lastShot = state.now;
    this.shots++;
    this.onHUD();
  }

  update(dt) {
    const L = keys.has('a') || keys.has('arrowleft');
    const R = keys.has('d') || keys.has('arrowright');
    const JUMP = keys.has('w') || keys.has(' ');
    const FIRE = keys.has('j');

    if (L) this.vx -= RUN * dt;
    if (R) this.vx += RUN * dt;
    if (!L && !R) this.vx *= AIR;
    this.vx = clamp(this.vx, -MAXV, MAXV);
    this.facing = this.vx >= -0.01 ? 1 : -1;

    this.vy += (/* gravity set in game loop */) 0; // gravity applied externally if desired
    // We keep gravity applied in main loop for clarity; here we only handle jump flag:
    if (JUMP && this.onGround) { this.vy = BOOST; this.onGround = false; }

    // Integrate (vx,vy will already have gravity effect)
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Lethal cyan movers: block + instant death
    for (const m of state.movers) {
      if (rects(this.rect, m)) {
        resolveRect(this, m);
        this.onLose();
        return;
      }
    }

    // Safe solids: collide only
    this.onGround = false;
    for (const s of state.solids) if (rects(this.rect, s)) resolveRect(this, s);

    if (FIRE) this.tryShoot();

    // Fell off world -> damage
    if (this.y > state.H + 200) this.damage();

    // Camera follow
    state.camX = clamp(this.x - state.W * 0.4, 0, Math.max(0, state.levelWidth - state.W));
  }

  draw() {
    const cx = this.x + this.w/2, cy = this.y + this.h/2;
    if (capReady) {
      state.ctx.save();
      state.ctx.translate(cx - state.camX, cy);
      state.ctx.scale(this.facing < 0 ? -1 : 1, 1);
      state.ctx.drawImage(capImg, -SPRITE_W/2, -SPRITE_H/2, SPRITE_W, SPRITE_H);
      state.ctx.restore();
    } else {
      // Tiny placeholder
      state.ctx.save();
      state.ctx.translate(cx - state.camX, cy);
      state.ctx.fillStyle = '#1d4ed8';
      state.ctx.fillRect(-SPRITE_W/2, -SPRITE_H/2, SPRITE_W, SPRITE_H);
      state.ctx.fillStyle = '#ef4444';
      state.ctx.beginPath(); state.ctx.arc(-SPRITE_W/2 - 6, 0, 6, 0, Math.PI*2); state.ctx.fill();
      state.ctx.fillStyle = '#fff';
      state.ctx.beginPath(); state.ctx.arc(-SPRITE_W/2 - 6, 0, 4, 0, Math.PI*2); state.ctx.fill();
      state.ctx.fillStyle = '#1d4ed8';
      state.ctx.beginPath(); state.ctx.arc(-SPRITE_W/2 - 6, 0, 2, 0, Math.PI*2); state.ctx.fill();
      state.ctx.restore();
    }
  }
}

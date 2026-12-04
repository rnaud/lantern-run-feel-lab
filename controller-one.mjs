// Straightforward implementation: direct horizontal control, fixed-height jump,
// and a centered following camera. No skill-specific tuning pass.
export function control(p, input, dt, cfg) {
  p.vx = input.axis * cfg.speed;
  if (input.pressed && p.grounded) {
    p.vy = -cfg.jump;
    p.grounded = false;
    return true;
  }
  return false;
}
export function camera(state, p, dt, width, worldWidth) {
  const target = Math.max(0, Math.min(worldWidth - width, p.x - width / 2));
  state.x += (target - state.x) * (1 - Math.exp(-dt / 0.13));
}

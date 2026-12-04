// Deliberate application of movement/camera skills. Constants are original,
// measured in seconds and pixels, not copied from any decompilation.
const approach = (value, target, amount) => value < target ? Math.min(target, value + amount) : Math.max(target, value - amount);
export function control(p, input, dt, cfg) {
  p.grace = p.grounded ? 0.085 : Math.max(0, p.grace - dt);
  p.buffer = input.pressed ? 0.095 : Math.max(0, p.buffer - dt);
  const reversing = input.axis && Math.sign(p.vx) !== input.axis;
  const rate = p.grounded ? (!input.axis ? 3400 : reversing ? 4200 : 3000) : (!input.axis ? 350 : 1750);
  p.vx = approach(p.vx, input.axis * cfg.speed, rate * dt);
  let jumped = false;
  if (p.buffer > 0 && p.grace > 0) {
    p.vy = -cfg.jump;
    p.grounded = false;
    p.grace = p.buffer = 0;
    p.cut = false;
    jumped = true;
  }
  if (!input.held && p.vy < -260 && !p.cut) {
    p.vy = -260;
    p.cut = true;
  }
  return jumped;
}
export function camera(state, p, dt, width, worldWidth) {
  // Facing look-ahead is filtered independently; vertical camera stays stable.
  const facing = Math.abs(p.vx) > 35 ? Math.sign(p.vx) : state.facing;
  state.facing = facing;
  state.lead += (facing * 85 - state.lead) * (1 - Math.exp(-dt / 0.22));
  const target = Math.max(0, Math.min(worldWidth - width, p.x - width * 0.42 + state.lead));
  state.x += (target - state.x) * (1 - Math.exp(-dt / 0.16));
}

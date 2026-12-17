import { MAX_FRAME_DELTA, RUN_SPEED, WALK_SPEED } from "./movement";

// Measured in metres per full left/right cycle in lage-17.glb.
const strides = { walk: 1.5, jog: 2.414, sprint: 3.36 };
const ramp = (value: number, start: number, end: number) => {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

export function createGait() {
  return { phase: 0, idle: 1, walk: 0, jog: 0, sprint: 0, turn: 0 };
}

// All three locomotion clips start with the same foot planting. Preserve this
// phase when accelerating so that changing gaits doesn't restart a step.
export function stepGait(
  gait: ReturnType<typeof createGait>,
  distance: number,
  speed: number,
  angle: number,
  dt: number,
) {
  if (dt <= 0) return;
  if (distance > RUN_SPEED * MAX_FRAME_DELTA + 0.01) {
    Object.assign(gait, createGait());
    return;
  }
  const response = 1 - Math.exp(-19 * dt);
  const cadence = distance ? speed : 0;
  const moving = ramp(cadence, 0.025, 0.62);
  const jogging = ramp(cadence, 1.65, WALK_SPEED);
  const sprinting = ramp(cadence, WALK_SPEED, RUN_SPEED);

  gait.walk += (moving * (1 - jogging) - gait.walk) * response;
  gait.jog += (moving * (jogging - sprinting) - gait.jog) * response;
  gait.sprint += (moving * sprinting - gait.sprint) * response;
  gait.idle = Math.max(0, 1 - gait.walk - gait.jog - gait.sprint);
  const stride = gait.walk * strides.walk + gait.jog * strides.jog + gait.sprint * strides.sprint;
  gait.phase = (gait.phase + distance / Math.max(stride, strides.walk * 0.5)) % 1;
  const turn = Math.max(-1, Math.min(1, angle / (dt * 4)));
  gait.turn += (turn * moving - gait.turn) * (1 - Math.exp(-10 * dt));
}

import type { Collider, MovementInput, PlayerState, Vec3, WorldBounds } from "./types";

export const WALK_SPEED = 3.4;
export const RUN_SPEED = 6;
export const ACCELERATION = 12;
export const DRAG = 15;
// Catch up ordinary frame stalls without integrating a full tab suspension.
export const MAX_FRAME_DELTA = 0.1;
export const PLAYER_RADIUS = 0.42;
export const WORLD_BOUNDS: WorldBounds = { minX: -21, maxX: 21, minZ: -20, maxZ: 20 };
export const START_POSITION: Vec3 = { x: 0, y: 0, z: 15 };

export function createPlayerState(position: Vec3 = START_POSITION): PlayerState {
  return { position: { ...position }, velocity: { x: 0, y: 0, z: 0 }, heading: Math.PI };
}

function clampAxis(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function intersects(x: number, z: number, collider: Collider) {
  return (
    x > collider.minX - PLAYER_RADIUS &&
    x < collider.maxX + PLAYER_RADIUS &&
    z > collider.minZ - PLAYER_RADIUS &&
    z < collider.maxZ + PLAYER_RADIUS
  );
}

function blocked(x: number, z: number, colliders: Collider[]) {
  for (const collider of colliders) {
    if (intersects(x, z, collider)) return true;
  }
  return false;
}

export function stepPlayer(
  state: PlayerState,
  input: MovementInput,
  cameraYaw: number,
  delta: number,
  colliders: Collider[],
  bounds: WorldBounds = WORLD_BOUNDS,
) {
  const dt = Math.min(Math.max(delta, 0), MAX_FRAME_DELTA);
  let forward = clampAxis(input.forward, -1, 1);
  let strafe = clampAxis(input.strafe, -1, 1);
  const inputLength = Math.hypot(forward, strafe);
  if (inputLength > 1) {
    forward /= inputLength;
    strafe /= inputLength;
  }

  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  const directionX = strafe * cos - forward * sin;
  const directionZ = -strafe * sin - forward * cos;
  const speed = input.running ? RUN_SPEED : WALK_SPEED;
  const targetX = directionX * speed;
  const targetZ = directionZ * speed;
  // Integrate the exponential velocity response exactly. Short sweeps keep
  // the collision test stable even when several frames were missed.
  const rate = inputLength > 0.01 ? ACCELERATION : DRAG;
  const steps = Math.max(1, Math.ceil(dt * 60));
  const h = dt / steps;
  const response = -Math.expm1(-rate * h);
  for (let i = 0; i < steps; i++) {
    const changeX = (targetX - state.velocity.x) * response;
    const changeZ = (targetZ - state.velocity.z) * response;
    const x = state.position.x + targetX * h - changeX / rate;
    const z = state.position.z + targetZ * h - changeZ / rate;
    if (blocked(x, state.position.z, colliders)) {
      state.velocity.x = 0;
    } else {
      state.position.x = clampAxis(x, bounds.minX, bounds.maxX);
      state.velocity.x = state.position.x === x ? state.velocity.x + changeX : 0;
    }
    if (blocked(state.position.x, z, colliders)) {
      state.velocity.z = 0;
    } else {
      state.position.z = clampAxis(z, bounds.minZ, bounds.maxZ);
      state.velocity.z = state.position.z === z ? state.velocity.z + changeZ : 0;
    }
  }

  if (Math.hypot(state.velocity.x, state.velocity.z) > 0.08) {
    state.heading = Math.atan2(state.velocity.x, state.velocity.z);
  }
  return state;
}

export function distance2D(a: Vec3, b: Vec3) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

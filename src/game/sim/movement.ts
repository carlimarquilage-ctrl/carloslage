import type { Collider, MovementInput, PlayerState, Vec3, WorldBounds } from "./types";

export const WALK_SPEED = 3.4;
export const RUN_SPEED = 6;
export const ACCELERATION = 12;
export const DRAG = 15;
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

export function stepPlayer(
  state: PlayerState,
  input: MovementInput,
  cameraYaw: number,
  delta: number,
  colliders: Collider[],
  bounds: WorldBounds = WORLD_BOUNDS,
) {
  const dt = Math.min(Math.max(delta, 0), 0.05);
  let forward = clampAxis(input.forward, -1, 1);
  let strafe = clampAxis(input.strafe, -1, 1);
  const inputLength = Math.hypot(forward, strafe);
  if (inputLength > 1) {
    forward /= inputLength;
    strafe /= inputLength;
  }

  const directionX = strafe * Math.cos(cameraYaw) - forward * Math.sin(cameraYaw);
  const directionZ = -strafe * Math.sin(cameraYaw) - forward * Math.cos(cameraYaw);
  const speed = input.running ? RUN_SPEED : WALK_SPEED;
  const targetX = directionX * speed;
  const targetZ = directionZ * speed;
  const response = 1 - Math.exp(-(inputLength > 0.01 ? ACCELERATION : DRAG) * dt);

  state.velocity.x += (targetX - state.velocity.x) * response;
  state.velocity.z += (targetZ - state.velocity.z) * response;

  const nextX = clampAxis(state.position.x + state.velocity.x * dt, bounds.minX, bounds.maxX);
  if (!colliders.some((collider) => intersects(nextX, state.position.z, collider))) {
    state.position.x = nextX;
  } else {
    state.velocity.x = 0;
  }

  const nextZ = clampAxis(state.position.z + state.velocity.z * dt, bounds.minZ, bounds.maxZ);
  if (!colliders.some((collider) => intersects(state.position.x, nextZ, collider))) {
    state.position.z = nextZ;
  } else {
    state.velocity.z = 0;
  }

  if (Math.hypot(state.velocity.x, state.velocity.z) > 0.08) {
    state.heading = Math.atan2(state.velocity.x, state.velocity.z);
  }
  return state;
}

export function distance2D(a: Vec3, b: Vec3) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

import { describe, expect, it } from "vitest";
import { mapMovement } from "./input-mapping";
import { createPlayerState, RUN_SPEED, stepPlayer, WALK_SPEED } from "./movement";
import type { Collider } from "./types";

const noColliders: Collider[] = [];

describe("Career Mode input mapping", () => {
  it("maps W and Up to camera-forward movement", () => {
    expect(mapMovement(new Set(["KeyW"]), { x: 0, y: 0 }).forward).toBe(1);
    expect(mapMovement(new Set(["ArrowUp"]), { x: 0, y: 0 }).forward).toBe(1);
  });

  it("maps A and D to screen-left and screen-right", () => {
    expect(mapMovement(new Set(["KeyA"]), { x: 0, y: 0 }).strafe).toBe(-1);
    expect(mapMovement(new Set(["ArrowRight"]), { x: 0, y: 0 }).strafe).toBe(1);
  });

  it("uses the same axes for the touch joystick and runs near its edge", () => {
    expect(mapMovement(new Set(), { x: 0, y: 1 }).forward).toBe(1);
    expect(mapMovement(new Set(), { x: -1, y: 0 }).strafe).toBe(-1);
    expect(mapMovement(new Set(), { x: 0, y: 0.95 }).running).toBe(true);
  });
});

describe("Career Mode movement", () => {
  it("moves W toward where the camera looks", () => {
    const state = createPlayerState({ x: 0, y: 0, z: 10 });
    for (let index = 0; index < 60; index += 1) stepPlayer(state, { forward: 1, strafe: 0, running: false }, 0, 1 / 60, noColliders);
    expect(state.position.z).toBeLessThan(7);
    expect(Math.abs(state.position.x)).toBeLessThan(0.001);
  });

  it("rotates forward movement with the camera", () => {
    const state = createPlayerState({ x: 0, y: 0, z: 0 });
    for (let index = 0; index < 60; index += 1) stepPlayer(state, { forward: 1, strafe: 0, running: false }, Math.PI / 2, 1 / 60, noColliders);
    expect(state.position.x).toBeLessThan(-2);
    expect(Math.abs(state.position.z)).toBeLessThan(0.001);
  });

  it("runs faster than walking", () => {
    const walking = createPlayerState({ x: 0, y: 0, z: 10 });
    const running = createPlayerState({ x: 0, y: 0, z: 10 });
    for (let index = 0; index < 120; index += 1) {
      stepPlayer(walking, { forward: 1, strafe: 0, running: false }, 0, 1 / 60, noColliders);
      stepPlayer(running, { forward: 1, strafe: 0, running: true }, 0, 1 / 60, noColliders);
    }
    expect(Math.hypot(walking.velocity.x, walking.velocity.z)).toBeCloseTo(WALK_SPEED, 1);
    expect(Math.hypot(running.velocity.x, running.velocity.z)).toBeCloseTo(RUN_SPEED, 1);
  });

  it("slides along a building instead of passing through it", () => {
    const wall = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    const state = createPlayerState({ x: 0, y: 0, z: 2 });
    for (let index = 0; index < 120; index += 1) stepPlayer(state, { forward: 1, strafe: 0, running: true }, 0, 1 / 60, [wall]);
    expect(state.position.z).toBeGreaterThanOrEqual(1.42);
    expect(state.position.z).toBeLessThan(1.5);
  });

  it("normalizes diagonal movement so it is not faster", () => {
    const state = createPlayerState({ x: 0, y: 0, z: 10 });
    for (let index = 0; index < 120; index += 1) stepPlayer(state, { forward: 1, strafe: 1, running: false }, 0, 1 / 60, noColliders);
    expect(Math.hypot(state.velocity.x, state.velocity.z)).toBeCloseTo(WALK_SPEED, 1);
  });
});

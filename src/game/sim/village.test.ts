import { describe, expect, it } from "vitest";
import { destinations, INTERACTION_DISTANCE, worldColliders } from "../data/destinations";
import { createPlayerState, distance2D, stepPlayer } from "./movement";

describe("Village navigation", () => {
  it.each(destinations)("can approach $venue from its spawn", ({ position, spawn }) => {
    const state = createPlayerState(spawn);
    const yaw = Math.atan2(spawn.x - position.x, spawn.z - position.z);
    for (let i = 0; i < 120 && distance2D(position, state.position) >= INTERACTION_DISTANCE; i++) {
      stepPlayer(state, { forward: 1, strafe: 0, running: false }, yaw, 1 / 60, worldColliders);
    }
    expect(distance2D(position, state.position)).toBeLessThan(INTERACTION_DISTANCE);
  });
  it("keeps the entrance between the stands clear through midfield", () => {
    const state = createPlayerState();
    for (let i = 0; i < 180; i++)
      stepPlayer(state, { forward: 1, strafe: 0, running: false }, 0, 1 / 60, worldColliders);
    expect(state.position.z).toBeLessThan(6);
  });
});

import { describe, expect, it } from "vitest";
import { createGait, stepGait } from "./avatar";
import { RUN_SPEED, WALK_SPEED } from "./movement";

describe("football avatar", () => {
  it.each([
    ["walk", 1.5, 1.5],
    ["jog", WALK_SPEED, 2.414],
    ["sprint", RUN_SPEED, 3.36],
  ] as const)("keeps %s phase tied to distance at different frame rates", (key, speed, stride) => {
    for (const fps of [24, 60, 120]) {
      const gait = createGait();
      for (let i = 0; i < fps; i++) stepGait(gait, speed / fps, speed, 0, 1 / fps);
      expect(gait[key]).toBeCloseTo(1);
      const start = gait.phase;
      for (let i = 0; i < fps; i++) stepGait(gait, speed / fps, speed, 0, 1 / fps);
      expect((1 + gait.phase - start) % 1).toBeCloseTo((speed / stride) % 1, 5);
    }
  });

  it("blends through acceleration, lean and a blocked stop without advancing the feet", () => {
    const gait = createGait();
    for (let i = 0; i < 120; i++) {
      const speed = i / 20;
      stepGait(gait, speed / 60, speed, 0.06, 1 / 60);
      expect(gait.idle + gait.walk + gait.jog + gait.sprint).toBeCloseTo(1);
    }
    expect(gait.turn).toBeGreaterThan(0.8);
    const phase = gait.phase;
    for (let i = 0; i < 60; i++) stepGait(gait, 0, RUN_SPEED, 0, 1 / 60);
    expect(gait.phase).toBe(phase);
    expect(gait.idle).toBeCloseTo(1);
    expect(gait.turn).toBeCloseTo(0);
  });

  it("does not turn teleports into a sprint", () => {
    const gait = createGait();
    stepGait(gait, 0.1, 6, 0, 1 / 60);
    stepGait(gait, 12, 0, 0, 1 / 60);
    expect(gait).toEqual(createGait());
  });
});

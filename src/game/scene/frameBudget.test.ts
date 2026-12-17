import { expect, it } from "vitest";
import { frameBudget, sampleFrame } from "./frameBudget";

it("ignores isolated stalls, reduces resolution under load and recovers gradually", () => {
  const sample = frameBudget();
  let dpr = 1.5;
  function frames(count: number, seconds: number) {
    for (let i = 0; i < count; i++) dpr = sampleFrame(sample, seconds, dpr, 1.5);
  }
  frames(1, 3);
  frames(1, 0.5);
  frames(30, 1 / 60);
  expect(dpr).toBe(1.5);
  frames(30, 1 / 20);
  expect(sample.slow).toBeGreaterThanOrEqual(2);
  expect(dpr).toBe(0.75);
  frames(100, 1 / 60);
  expect(dpr).toBe(0.75);
  frames(160, 1 / 60);
  expect(dpr).toBe(1);
  frames(600, 1 / 60);
  expect(dpr).toBe(1.5);
});

import { expect, it } from "vitest";
import { createPlayerState, stepPlayer } from "./movement";
import { cameraBlend } from "./camera";

it.each([10, 15, 20, 30, 60, 120])(
  "keeps sprint distance and camera follow stable at %i fps",
  (fps) => {
    const player = createPlayerState();
    const start = player.position.z;
    let target = start;
    for (let i = 0; i < fps; i++) {
      stepPlayer(player, { forward: 1, strafe: 0, running: true }, 0, 1 / fps, []);
      target += (player.position.z - target) * cameraBlend(1 / fps, false, false);
    }
    expect(start - player.position.z).toBeCloseTo(5.5, 4);
    expect(target - player.position.z).toBeGreaterThan(0);
    expect(target - player.position.z).toBeLessThan(0.6);
  },
);

it("tracks immediately with reduced motion and eases cinematic transitions more slowly", () => {
  expect(cameraBlend(0.016, true, true)).toBe(1);
  expect(cameraBlend(0.016, false, true)).toBeLessThan(cameraBlend(0.016, false, false));
});

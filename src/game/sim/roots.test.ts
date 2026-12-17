import { afterEach, describe, expect, it } from "vitest";
import { useCareerStore } from "../store";
import { createPlayerState, stepPlayer } from "./movement";
import { storyLocation, storySpawn, storyWalls } from "./roots";

describe("My Roots", () => {
  afterEach(() => useCareerStore.setState(useCareerStore.getInitialState()));
  it("can walk from Cuba through Miami to Gainesville without a teleport", () => {
    const player = createPlayerState(storySpawn(0));
    const visited = new Set<number>();
    for (let i = 0; i < 520; i++) {
      visited.add(storyLocation(player.position).chapter);
      stepPlayer(player, { forward: 0, strafe: 1, running: false }, 0, 1 / 60, storyWalls);
    }
    expect([...visited]).toEqual([0, 1, 2]);
    expect(player.position.x).toBeLessThan(17.4);
  });
  it.each([0, 1, 2] as const)("reaches both keepsakes in chapter %i", (chapter) => {
    for (const side of [0, 1] as const) {
      const player = createPlayerState(storySpawn(chapter));
      for (let i = 0; i < 80; i++)
        stepPlayer(
          player,
          { forward: 1, strafe: side === 0 ? -0.5 : 0.5, running: false },
          0,
          1 / 60,
          storyWalls,
        );
      expect(storyLocation(player.position)).toEqual({ chapter, nearby: side });
      expect(player.position.z).toBeGreaterThan(-1);
    }
  });
  it("returns to the village and clears the story on another destination", () => {
    const store = useCareerStore.getState();
    store.selectDestination("roots");
    store.visitChapter(2);
    store.showPage("ending");
    store.leaveStory();
    expect(useCareerStore.getState()).toMatchObject({
      story: null,
      pendingTeleport: "roots",
      selectedDestination: null,
    });
    store.selectDestination("roots");
    store.selectDestination("projects");
    expect(useCareerStore.getState()).toMatchObject({
      story: null,
      pendingTeleport: "projects",
      selectedDestination: "projects",
    });
  });
});

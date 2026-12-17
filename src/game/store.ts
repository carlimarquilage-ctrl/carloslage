import type { Chapter, Memory, Page } from "./sim/roots";
import { create } from "zustand";
import type { DestinationId } from "./data/destinations";

type CareerState = {
  story: { chapter: Chapter; page: Page; nearby: Memory | null } | null;
  visitChapter: (chapter: Chapter) => void;
  showPage: (page: Page) => void;
  leaveStory: () => void;
  started: boolean;
  menuOpen: boolean;
  selectedDestination: DestinationId | null;
  nearbyDestination: DestinationId | null;
  pendingTeleport: DestinationId | null;
  resetCounter: number;
  assetsReady: boolean;
  explore: () => void;
  openMenu: () => void;
  closeMenu: () => void;
  selectDestination: (id: DestinationId) => void;
  closeDestination: () => void;
  setNearby: (id: DestinationId | null) => void;
  consumeTeleport: () => void;
  resetPlayer: () => void;
  setAssetsReady: () => void;
};

export const useCareerStore = create<CareerState>((set) => ({
  story: null,
  visitChapter: (chapter) =>
    set({ story: { chapter, page: "intro", nearby: null }, pendingTeleport: "roots" }),
  showPage: (page) => set(({ story }) => (story ? { story: { ...story, page } } : {})),
  leaveStory: () => set({ story: null, pendingTeleport: "roots" }),
  started: false,
  menuOpen: true,
  selectedDestination: null,
  nearbyDestination: null,
  pendingTeleport: null,
  resetCounter: 0,
  assetsReady: false,
  explore: () => set({ started: true, menuOpen: false, selectedDestination: null }),
  openMenu: () => set({ menuOpen: true, selectedDestination: null }),
  closeMenu: () => set({ menuOpen: false, started: true }),
  selectDestination: (id) =>
    set({
      started: true,
      menuOpen: false,
      selectedDestination: id === "roots" ? null : id,
      pendingTeleport: id,
      nearbyDestination: null,
      story: id === "roots" ? { chapter: 0, page: "intro", nearby: null } : null,
    }),
  closeDestination: () => set({ selectedDestination: null }),
  setNearby: (id) =>
    set((state) => (state.nearbyDestination === id ? state : { nearbyDestination: id })),
  consumeTeleport: () => set({ pendingTeleport: null }),
  resetPlayer: () =>
    set((state) => ({
      story: null,
      pendingTeleport: null,
      resetCounter: state.resetCounter + 1,
      selectedDestination: null,
      menuOpen: false,
      started: true,
    })),
  setAssetsReady: () => set({ assetsReady: true }),
}));

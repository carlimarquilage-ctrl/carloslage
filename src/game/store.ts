import { create } from "zustand";
import type { DestinationId } from "./data/destinations";

type CareerState = {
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
  selectDestination: (id) => set({ started: true, menuOpen: false, selectedDestination: id, pendingTeleport: id }),
  closeDestination: () => set({ selectedDestination: null }),
  setNearby: (id) => set((state) => (state.nearbyDestination === id ? state : { nearbyDestination: id })),
  consumeTeleport: () => set({ pendingTeleport: null }),
  resetPlayer: () => set((state) => ({ resetCounter: state.resetCounter + 1, selectedDestination: null, menuOpen: false, started: true })),
  setAssetsReady: () => set({ assetsReady: true }),
}));

// Shared by the art layout and the movement simulation. Coordinates are metres.
export const terraces = [-4.45, 4.45];
export const fountains = [-6, 6];
export const gardenPalms: [number, number][] = [
  [-13.5, -6],
  [-6.6, -8.7],
  [6.7, -10],
  [15.8, -8],
  [-10, 1],
  [10, 1],
  [-10, 11],
  [10, 11],
  [17, 11],
  [-18, 10],
  [-8, 16],
  [8, 16],
  [-4, -14],
  [4, -14],
];
export const lamps: [number, number][] = [
  [-2, -5],
  [2, -5],
  [-2, -10],
  [2, -10],
  [-12, -1],
  [12, -1],
  [-12, 10],
  [12, 8],
  [-2, 16],
  [2, 16],
  [-17, 1],
  [17, -5],
];
export const benches = [-8.4, -3.6, 3.6, 8.4];

export const villageColliders = [
  ...terraces.map((x) => ({ minX: x - 2.1, maxX: x + 2.1, minZ: 12, maxZ: 14.25 })),
  ...fountains.map((x) => ({ minX: x - 1, maxX: x + 1, minZ: -4, maxZ: -2 })),
  ...benches.map((x) => ({ minX: x - 0.86, maxX: x + 0.86, minZ: -5.65, maxZ: -5.15 })),
  ...[-1, 1].map((side) => ({
    minX: side * 6.5 - 0.43,
    maxX: side * 6.5 + 0.43,
    minZ: 4.6,
    maxZ: 7.4,
  })),
  ...[...gardenPalms, ...lamps].map(([x, z]) => ({
    minX: x - 0.12,
    maxX: x + 0.12,
    minZ: z - 0.12,
    maxZ: z + 0.12,
  })),
];

// Keep the playable rectangle level. A rolling berm separates the paths from the bay.
export function elevation(x: number, z: number) {
  const edge = Math.max(Math.abs(x), Math.abs(z));
  if (edge <= 21 || edge > 31) return 0;
  const slope = Math.sin(((edge - 21) * Math.PI) / 10);
  return (
    slope * (1.55 + 0.68 * Math.sin(x * 0.47) + 0.52 * Math.cos(z * 0.6)) -
    Math.max(0, edge - 30) * 0.65
  );
}

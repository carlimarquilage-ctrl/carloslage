import type { Collider, Vec3 } from "./types";

export type Chapter = 0 | 1 | 2;
export type Memory = 0 | 1;
export type Page = "intro" | Memory | "ending";
export const centers = [-12, 0, 12] as const;
export const memoryX = [-1.65, 1.65] as const;
export const memoryZ = -1.6;
export const storySpawn = (chapter: Chapter): Vec3 => ({ x: centers[chapter], y: 0, z: 1.75 });
export const storyWalls: Collider[] = [
  { minX: -22, maxX: 22, minZ: -20, maxZ: -4.5 },
  { minX: -22, maxX: 22, minZ: 4.5, maxZ: 20 },
  { minX: -22, maxX: -17.4, minZ: -20, maxZ: 20 },
  { minX: 17.4, maxX: 22, minZ: -20, maxZ: 20 },
  ...[-1, 1].map((side) => ({
    minX: centers[0] + side * 5.17 - 0.29,
    maxX: centers[0] + side * 5.17 + 0.29,
    minZ: -0.9,
    maxZ: 0.9,
  })),
  ...centers.flatMap((center) =>
    memoryX.map((dx) => ({
      minX: center + dx - 0.42,
      maxX: center + dx + 0.42,
      minZ: memoryZ - 0.42,
      maxZ: memoryZ + 0.42,
    })),
  ),
];

export function storyLocation({ x, z }: Vec3) {
  const chapter: Chapter = x < -6 ? 0 : x > 6 ? 2 : 1;
  const relative = x - centers[chapter];
  const side: Memory = relative < 0 ? 0 : 1;
  const nearby = Math.hypot(relative - memoryX[side], z - memoryZ) < 2.1 ? side : null;
  return { chapter, nearby };
}

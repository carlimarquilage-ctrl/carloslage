import { villageColliders } from "./village";
import type { Collider, Vec3 } from "../sim/types";

export const destinationIds = [
  "profile",
  "projects",
  "career",
  "achievements",
  "roots",
  "pitch",
  "contact",
] as const;
export type DestinationId = (typeof destinationIds)[number];

export type Destination = {
  id: DestinationId;
  name: string;
  shortName: string;
  venue: string;
  number: string;
  position: Vec3;
  spawn: Vec3;
  color: "coral" | "blue" | "gold" | "green";
};

export const destinations: Destination[] = [
  {
    id: "profile",
    name: "Player Profile",
    shortName: "Profile",
    venue: "The Locker Room",
    number: "01",
    position: { x: -10, y: 0, z: -7 },
    spawn: { x: -10, y: 0, z: -3.8 },
    color: "coral",
  },
  {
    id: "projects",
    name: "Projects",
    shortName: "Projects",
    venue: "The Training Facility",
    number: "02",
    position: { x: 0, y: 0, z: -13 },
    spawn: { x: 0, y: 0, z: -9.6 },
    color: "blue",
  },
  {
    id: "career",
    name: "Career Journey",
    shortName: "Journey",
    venue: "The Player Tunnel",
    number: "03",
    position: { x: -14, y: 0, z: 6 },
    spawn: { x: -10.8, y: 0, z: 6 },
    color: "gold",
  },
  {
    id: "achievements",
    name: "Achievements",
    shortName: "Achievements",
    venue: "The Trophy Room",
    number: "04",
    position: { x: 12, y: 0, z: -8 },
    spawn: { x: 12, y: 0, z: -4.7 },
    color: "gold",
  },
  {
    id: "roots",
    name: "My Roots",
    shortName: "My Roots",
    venue: "Cuba → Miami → Gainesville",
    number: "05",
    position: { x: 13, y: 0, z: 14 },
    spawn: { x: 9.8, y: 0, z: 14 },
    color: "coral",
  },
  {
    id: "pitch",
    name: "Beyond the Code",
    shortName: "The Pitch",
    venue: "The Football Pitch",
    number: "06",
    position: { x: 0, y: 0, z: 6 },
    spawn: { x: 0, y: 0, z: 6 },
    color: "green",
  },
  {
    id: "contact",
    name: "Contact",
    shortName: "Contact",
    venue: "The Press Room",
    number: "07",
    position: { x: 14, y: 0, z: 3 },
    spawn: { x: 10.8, y: 0, z: 3 },
    color: "blue",
  },
];

export const destinationById = Object.fromEntries(
  destinations.map((destination) => [destination.id, destination]),
) as Record<DestinationId, Destination>;

export const worldColliders: Collider[] = [
  ...villageColliders,
  { minX: -12.2, maxX: -7.8, minZ: -10, maxZ: -7.7 },
  { minX: -2.5, maxX: 2.5, minZ: -16, maxZ: -13.7 },
  { minX: -16.5, maxX: -13.3, minZ: 2.8, maxZ: 9.2 },
  { minX: 9.7, maxX: 14.3, minZ: -11, maxZ: -8.7 },
  { minX: 12, maxX: 16.4, minZ: 13, maxZ: 17.5 },
  { minX: 14.2, maxX: 17.8, minZ: 0.3, maxZ: 5.7 },
];

export const INTERACTION_DISTANCE = 2.25;

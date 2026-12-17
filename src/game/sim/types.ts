export type Vec3 = { x: number; y: number; z: number };

export type MovementInput = {
  forward: number;
  strafe: number;
  running: boolean;
};

export type PlayerState = {
  position: Vec3;
  velocity: Vec3;
  heading: number;
};

export type Collider = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export type WorldBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

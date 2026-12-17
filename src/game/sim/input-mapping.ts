import type { MovementInput } from "./types";

export type JoystickInput = { x: number; y: number };

export function mapMovement(keys: ReadonlySet<string>, joystick: JoystickInput): MovementInput {
  const keyboardForward = Number(keys.has("KeyW") || keys.has("ArrowUp")) - Number(keys.has("KeyS") || keys.has("ArrowDown"));
  const keyboardStrafe = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
  const forward = Math.max(-1, Math.min(1, keyboardForward + joystick.y));
  const strafe = Math.max(-1, Math.min(1, keyboardStrafe + joystick.x));
  return {
    forward,
    strafe,
    running: keys.has("ShiftLeft") || keys.has("ShiftRight") || Math.hypot(joystick.x, joystick.y) > 0.88,
  };
}

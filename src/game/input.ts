import { mapMovement, type JoystickInput } from "./sim/input-mapping";

export type InputController = ReturnType<typeof createInputController>;

export function createInputController() {
  const keys = new Set<string>();
  const joystick: JoystickInput = { x: 0, y: 0 };
  let interactRequested = false;
  let cameraDeltaX = 0;
  let cameraDeltaY = 0;
  let zoomDelta = 0;

  return {
    keys,
    joystick,
    getMovement: () => mapMovement(keys, joystick),
    requestInteraction: () => { interactRequested = true; },
    consumeInteraction: () => {
      const requested = interactRequested;
      interactRequested = false;
      return requested;
    },
    addCameraDelta: (x: number, y: number) => { cameraDeltaX += x; cameraDeltaY += y; },
    consumeCameraDelta: () => {
      const delta = { x: cameraDeltaX, y: cameraDeltaY };
      cameraDeltaX = 0;
      cameraDeltaY = 0;
      return delta;
    },
    addZoom: (delta: number) => { zoomDelta += delta; },
    consumeZoom: () => {
      const delta = zoomDelta;
      zoomDelta = 0;
      return delta;
    },
    clear: () => {
      keys.clear();
      joystick.x = 0;
      joystick.y = 0;
      interactRequested = false;
    },
  };
}

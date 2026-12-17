import { useRef, type PointerEvent } from "react";
import type { InputController } from "../input";

export function Joystick({ input }: { input: InputController }) {
  const pointerId = useRef<number | null>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    let x = (event.clientX - (bounds.left + bounds.width / 2)) / (bounds.width * 0.34);
    let y = (event.clientY - (bounds.top + bounds.height / 2)) / (bounds.height * 0.34);
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    input.joystick.x = x;
    input.joystick.y = -y;
    if (knobRef.current) knobRef.current.style.transform = `translate(${x * 30}px, ${y * 30}px)`;
  };

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    input.joystick.x = 0;
    input.joystick.y = 0;
    if (knobRef.current) knobRef.current.style.transform = "translate(0, 0)";
  };

  return (
    <div
      className="touch-joystick"
      aria-label="Touch movement joystick"
      onPointerDown={(event) => {
        pointerId.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => { if (pointerId.current === event.pointerId) update(event); }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className="joystick-knob" ref={knobRef} />
    </div>
  );
}

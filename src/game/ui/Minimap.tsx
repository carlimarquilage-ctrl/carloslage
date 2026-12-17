import { useEffect, useRef } from "react";
import { gameBridge } from "../bridge";
import { destinations } from "../data/destinations";
import { useCareerStore } from "../store";

export function Minimap() {
  const playerDot = useRef<HTMLSpanElement>(null);
  const selectDestination = useCareerStore((state) => state.selectDestination);

  useEffect(() => {
    let animationFrame = 0;
    let previousUpdate = 0;
    const update = (time: number) => {
      if (time - previousUpdate > 70 && playerDot.current) {
        const { x, z } = gameBridge.playerPosition;
        playerDot.current.style.left = `${((x + 22) / 44) * 100}%`;
        playerDot.current.style.top = `${((z + 22) / 44) * 100}%`;
        previousUpdate = time;
      }
      animationFrame = requestAnimationFrame(update);
    };
    animationFrame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  return (
    <div className="career-minimap" aria-label="World minimap">
      <div className="minimap-heading"><span>COMPASS</span><span>N ↑</span></div>
      <div className="minimap-field">
        <span className="minimap-pitch" />
        {destinations.map((destination) => (
          <button
            key={destination.id}
            className={`minimap-dot dot-${destination.color}`}
            style={{ left: `${((destination.position.x + 22) / 44) * 100}%`, top: `${((destination.position.z + 22) / 44) * 100}%` }}
            onClick={() => selectDestination(destination.id)}
            aria-label={`Go to ${destination.name}`}
            title={destination.venue}
          />
        ))}
        <span className="minimap-player" ref={playerDot} aria-hidden="true" />
      </div>
    </div>
  );
}

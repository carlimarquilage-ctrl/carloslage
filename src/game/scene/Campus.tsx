import { useLayoutEffect, useRef } from "react";
import { Color, InstancedMesh, Matrix4 } from "three";
import { Html } from "@react-three/drei";
import { destinations } from "../data/destinations";
import { useCareerStore } from "../store";
import { destinationColors } from "./palette";
import { Village } from "./Village";

// Share geometry and color attributes instead of drawing two meshes per marker.
function MarkerBases() {
  const rings = useRef<InstancedMesh>(null);
  const discs = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const matrix = new Matrix4().makeRotationX(-Math.PI / 2);
    const tint = new Color();
    destinations.forEach(({ position, color }, i) => {
      tint.set(destinationColors[color]);
      rings.current!.setMatrixAt(i, matrix.setPosition(position.x, 0.075, position.z));
      discs.current!.setMatrixAt(i, matrix.setPosition(position.x, 0.105, position.z));
      rings.current!.setColorAt(i, tint);
      discs.current!.setColorAt(i, tint);
    });
  }, []);
  return (
    <>
      <instancedMesh ref={rings} args={[undefined, undefined, destinations.length]}>
        <ringGeometry args={[0.68, 0.86, 32]} />
        <meshBasicMaterial transparent opacity={0.95} />
      </instancedMesh>
      <instancedMesh ref={discs} args={[undefined, undefined, destinations.length]}>
        <circleGeometry args={[0.61, 32]} />
        <meshBasicMaterial transparent opacity={0.2} />
      </instancedMesh>
    </>
  );
}

function DestinationMarkers() {
  const selectDestination = useCareerStore((state) => state.selectDestination);
  const menuOpen = useCareerStore((s) => s.menuOpen);
  return (
    <>
      <MarkerBases />
      {!menuOpen &&
        destinations.map((destination) => (
          <Html
            key={destination.id}
            position={[destination.position.x, 1.425, destination.position.z]}
            center
            distanceFactor={13}
            zIndexRange={[20, 0]}
          >
            <button
              className={`world-marker marker-${destination.color}`}
              onClick={() => selectDestination(destination.id)}
              aria-label={`Open ${destination.name}`}
            >
              <span>{destination.number}</span>
              {destination.venue}
            </button>
          </Html>
        ))}
    </>
  );
}

export function Campus(props: { compact: boolean; lightweight: boolean; still: boolean }) {
  return (
    <>
      <Village {...props} />
      <DestinationMarkers />
    </>
  );
}

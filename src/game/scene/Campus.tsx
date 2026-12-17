import { Html } from "@react-three/drei";
import { destinations } from "../data/destinations";
import { useCareerStore } from "../store";
import { destinationColors } from "./palette";
import { Village } from "./Village";

function DestinationMarkers() {
  const selectDestination = useCareerStore((state) => state.selectDestination);
  return (
    <>
      {destinations.map((destination) => (
        <group
          key={destination.id}
          position={[destination.position.x, 0.075, destination.position.z]}
        >
          <mesh rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.68, 0.86, 32]} />
            <meshBasicMaterial
              color={destinationColors[destination.color]}
              transparent
              opacity={0.95}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.61, 32]} />
            <meshBasicMaterial
              color={destinationColors[destination.color]}
              transparent
              opacity={0.2}
            />
          </mesh>
          <Html position={[0, 1.35, 0]} center distanceFactor={13} zIndexRange={[20, 0]}>
            <button
              className={`world-marker marker-${destination.color}`}
              onClick={() => selectDestination(destination.id)}
              aria-label={`Open ${destination.name}`}
            >
              <span>{destination.number}</span>
              {destination.venue}
            </button>
          </Html>
        </group>
      ))}
    </>
  );
}

export function Campus(props: { compact: boolean; still: boolean }) {
  return (
    <>
      <Village {...props} />
      <DestinationMarkers />
    </>
  );
}

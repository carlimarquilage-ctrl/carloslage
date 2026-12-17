import { useEffect, useMemo } from "react";
import { Html } from "@react-three/drei";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import lockerRoomModel from "@/assets/models/locker-room.glb.asset.json";
import trainingFacilityModel from "@/assets/models/training-facility.glb.asset.json";
import trophyRoomModel from "@/assets/models/trophy-room.glb.asset.json";
import pressRoomModel from "@/assets/models/press-room.glb.asset.json";
import campusTreesModel from "@/assets/models/campus-trees.glb.asset.json";
import { destinations, destinationById } from "../data/destinations";
import { useCareerStore } from "../store";
import { CampusModel } from "./CampusModel";
import { destinationColors, scenePalette } from "./palette";

function useGroundTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = scenePalette.grass;
      context.fillRect(0, 0, 256, 256);
      let seed = 19;
      for (let index = 0; index < 900; index += 1) {
        seed = (seed * 16807) % 2147483647;
        const x = seed % 256;
        seed = (seed * 16807) % 2147483647;
        const y = seed % 256;
        context.fillStyle = index % 3 === 0 ? "rgba(242,234,216,.10)" : "rgba(34,67,45,.08)";
        context.fillRect(x, y, 1, 3);
      }
    }
    const map = new CanvasTexture(canvas);
    map.wrapS = RepeatWrapping;
    map.wrapT = RepeatWrapping;
    map.repeat.set(18, 18);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Pitch() {
  const lines = [
    { position: [0, 0.055, 1] as [number, number, number], size: [12, 0.025, 0.07] as [number, number, number] },
    { position: [0, 0.055, 11] as [number, number, number], size: [12, 0.025, 0.07] as [number, number, number] },
    { position: [-6, 0.055, 6] as [number, number, number], size: [0.07, 0.025, 10] as [number, number, number] },
    { position: [6, 0.055, 6] as [number, number, number], size: [0.07, 0.025, 10] as [number, number, number] },
    { position: [0, 0.055, 6] as [number, number, number], size: [12, 0.025, 0.055] as [number, number, number] },
  ];
  return (
    <group>
      <mesh position={[0, 0.025, 6]} receiveShadow>
        <boxGeometry args={[12.2, 0.05, 10.2]} />
        <meshStandardMaterial color={scenePalette.field} roughness={0.96} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => (
        <mesh key={index} position={[-4.8 + index * 2.4, 0.053, 6]}>
          <boxGeometry args={[1.2, 0.012, 10]} />
          <meshStandardMaterial color={scenePalette.fieldDark} roughness={1} />
        </mesh>
      ))}
      {lines.map((line, index) => (
        <mesh key={index} position={line.position}>
          <boxGeometry args={line.size} />
          <meshBasicMaterial color={scenePalette.line} />
        </mesh>
      ))}
      <mesh position={[0, 0.065, 6]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.35, 1.41, 48]} />
        <meshBasicMaterial color={scenePalette.line} />
      </mesh>
    </group>
  );
}

function PlayerTunnel() {
  return (
    <group position={[-15, 0, 6]}>
      {[2.8, 6, 9.2].map((z) => (
        <group key={z} position={[0, 0, z - 6]}>
          <mesh position={[-1.4, 1.5, 0]} castShadow><boxGeometry args={[0.35, 3, 0.45]} /><meshStandardMaterial color={scenePalette.path} /></mesh>
          <mesh position={[1.4, 1.5, 0]} castShadow><boxGeometry args={[0.35, 3, 0.45]} /><meshStandardMaterial color={scenePalette.path} /></mesh>
          <mesh position={[0, 3, 0]} castShadow><boxGeometry args={[3.15, 0.35, 0.45]} /><meshStandardMaterial color={scenePalette.coral} /></mesh>
        </group>
      ))}
    </group>
  );
}

function DestinationMarkers() {
  const selectDestination = useCareerStore((state) => state.selectDestination);
  return (
    <>
      {destinations.map((destination) => (
        <group key={destination.id} position={[destination.position.x, 0.075, destination.position.z]}>
          <mesh rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.68, 0.86, 32]} />
            <meshBasicMaterial color={destinationColors[destination.color]} transparent opacity={0.95} />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.61, 32]} />
            <meshBasicMaterial color={destinationColors[destination.color]} transparent opacity={0.2} />
          </mesh>
          <Html position={[0, 1.35, 0]} center distanceFactor={13} zIndexRange={[20, 0]}>
            <button
              className={`world-marker marker-${destination.color}`}
              onClick={() => selectDestination(destination.id)}
              aria-label={`Open ${destination.name}`}
            >
              <span>{destination.number}</span>{destination.venue}
            </button>
          </Html>
        </group>
      ))}
    </>
  );
}

const treePositions: [number, number][] = [
  [-19, -15], [-15, -15], [-7, -17], [7, -17], [17, -15], [19, -7],
  [-19, 0], [-19, 13], [-16, 17], [18, 18], [19, 10],
];

export function Campus() {
  const groundTexture = useGroundTexture();
  const roots = destinationById.roots;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial map={groundTexture} roughness={1} />
      </mesh>
      <mesh position={[0, 0.018, -3]} receiveShadow>
        <boxGeometry args={[3.2, 0.035, 33]} />
        <meshStandardMaterial color={scenePalette.path} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.019, -3]} rotation-y={Math.PI / 2} receiveShadow>
        <boxGeometry args={[2.2, 0.037, 36]} />
        <meshStandardMaterial color={scenePalette.path} roughness={0.95} />
      </mesh>
      <Pitch />
      <PlayerTunnel />
      <CampusModel url={lockerRoomModel.url} position={{ x: -10, y: 0, z: -9 }} targetHeight={4.8} />
      <CampusModel url={trainingFacilityModel.url} position={{ x: 0, y: 0, z: -15 }} targetHeight={5.6} />
      <CampusModel url={trophyRoomModel.url} position={{ x: 12, y: 0, z: -10 }} targetHeight={5.1} />
      <CampusModel url={lockerRoomModel.url} position={{ x: 14, y: 0, z: 15 }} targetHeight={4.2} rotation={-Math.PI / 2} />
      <CampusModel url={pressRoomModel.url} position={{ x: 16, y: 0, z: 3 }} targetHeight={4.6} rotation={-Math.PI / 2} />
      {treePositions.map(([x, z], index) => (
        <CampusModel key={`${x}-${z}`} url={campusTreesModel.url} position={{ x, y: 0, z }} targetHeight={3.8 + (index % 3) * 0.45} rotation={index * 0.7} />
      ))}
      <DestinationMarkers />
      <group position={[roots.position.x, 0, roots.position.z]} />
    </>
  );
}

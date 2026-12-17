import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import storyFile from "@/assets/models/my-roots.glb?url";
import villageFile from "@/assets/models/villa-del-sol.glb?url";
import { centers, memoryX, memoryZ, type Chapter, type Memory } from "../sim/roots";
import { useCareerStore } from "../store";

const settings = ["Cuba", "Miami", "Gainesville"] as const;
const objects = [
  ["Ball", "Flag"],
  ["Case", "Cap"],
  ["Laptop", "Cup"],
] as const;
const colors = ["#ffb053", "#6fe5dc", "#ff853e"] as const;

function Relic({
  chapter,
  side,
  model,
  still,
}: {
  chapter: Chapter;
  side: Memory;
  model: Mesh;
  still: boolean;
}) {
  const ref = useRef<Group>(null);
  const active = useCareerStore(
    (s) => s.story?.chapter === chapter && (s.story.page === side || s.story.nearby === side),
  );
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const phase = clock.elapsedTime * 1.7 + side;
    ref.current.position.y = 1.32 + (still ? 0 : Math.sin(phase) * 0.046);
    ref.current.rotation.y = still ? 0 : Math.sin(phase * 0.58) * 0.2;
  });
  return (
    <group
      position={[memoryX[side], 0, memoryZ]}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const state = useCareerStore.getState();
        if (state.story?.chapter !== chapter) state.visitChapter(chapter);
        state.showPage(side);
      }}
    >
      <mesh position-y={0.31} castShadow receiveShadow>
        <cylinderGeometry args={[0.49, 0.59, 0.61, 12]} />
        <meshStandardMaterial color="#234842" />
      </mesh>
      <mesh position-y={0.65}>
        <cylinderGeometry args={[0.53, 0.54, 0.09, 12]} />
        <meshBasicMaterial color={active ? "#fff9da" : colors[chapter]} />
      </mesh>
      <group ref={ref} position-y={1.32}>
        <mesh geometry={model.geometry} material={model.material} castShadow dispose={null} />
        <mesh visible={false}>
          <boxGeometry args={[1.33, 1.38, 0.73]} />
        </mesh>
      </group>
    </group>
  );
}

export function RootsWalk({ still }: { still: boolean }) {
  const { nodes } = useGLTF(storyFile, false);
  const { nodes: trees } = useGLTF(villageFile, false);
  const tree = (name: string, x: number, z: number, scale: number) => {
    const source = trees[name] as Mesh;
    return (
      <mesh
        geometry={source.geometry}
        material={source.material}
        position={[x, name === "Hibiscus" ? 0.39 : 0, z]}
        scale={scale}
        castShadow
        dispose={null}
      />
    );
  };
  return (
    <>
      <mesh
        geometry={(nodes["Promenade"] as Mesh).geometry}
        material={(nodes["Promenade"] as Mesh).material}
        receiveShadow
        dispose={null}
      />
      {[-1, 1].map((sign) => (
        <group key={sign}>
          {tree("Hill", sign * 32, -13, 1.2)}
          {tree("Canopy", sign * 19.8, -2, 1.25)}
          {tree("Palm", sign * 19.76, 2.6, 1.18)}
          {tree("Palm", sign * 18.95, 5.45, 0.89)}
          {tree("Hibiscus", sign * 19.45, 0.33, 1.11)}
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#579e99" />
      </mesh>
      {settings.map((name, index) => {
        const chapter = index as Chapter;
        const building = nodes[name] as Mesh;
        return (
          <group key={name} position-x={centers[chapter]}>
            <mesh
              geometry={building.geometry}
              material={building.material}
              castShadow
              receiveShadow
              dispose={null}
            />
            {([-1, 1] as const).map((sign) => (
              <group key={sign}>
                {tree(
                  chapter === 2 ? "Canopy" : "Palm",
                  sign * 5.38,
                  -4.72,
                  chapter === 2 ? 1.35 : 1.06,
                )}
                {tree("Hibiscus", sign * 3.48, -4.67, 0.86)}
                {chapter === 0 && (
                  <mesh
                    geometry={(trees["Goal"] as Mesh).geometry}
                    material={(trees["Goal"] as Mesh).material}
                    position={[sign * 4.92, 0, 0]}
                    rotation-y={(-sign * Math.PI) / 2}
                    scale={0.66}
                    castShadow
                    dispose={null}
                  />
                )}
                <Relic
                  chapter={chapter}
                  side={sign === -1 ? 0 : 1}
                  model={nodes[objects[chapter][sign === -1 ? 0 : 1]] as Mesh}
                  still={still}
                />
              </group>
            ))}
          </group>
        );
      })}
    </>
  );
}

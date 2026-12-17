import { ClubSigns } from "./ClubSigns";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { InstancedMesh, Mesh, Object3D, type Group } from "three";
import village from "@/assets/models/villa-del-sol.glb?url";
import { elevation, benches, fountains, gardenPalms, lamps, terraces } from "../data/village";
import { Ground } from "./Ground";

type Placement = [x: number, z: number, yaw?: number, scale?: number, y?: number];
const halfTurn = Math.PI;
const quarter = halfTurn / 2;
const buildings: Record<string, Placement[]> = {
  Club: [[-10, -8.85]],
  Academy: [[0, -14.85]],
  Gallery: [[12, -9.85]],
  Radio: [[16, 3, -quarter]],
  Casa: [[14.2, 15.25, -quarter]],
  Paseo: [[-14.9, 6, quarter]],
  Terrace: terraces.map((x) => [x, 13.12, halfTurn]),
  Goal: [
    [-6, 6, quarter],
    [6, 6, -quarter],
  ],
  Flood: [
    [-7.7, 0.8, 0.8],
    [7.7, 0.8, -0.8],
    [-7.7, 11.2, 2.4],
    [7.7, 11.2, -2.4],
  ],
  Lamp: lamps.map(([x, z]) => [x, z]),
  Bench: benches.map((x) => [x, -5.4]),
  Font: fountains.map((x) => [x, -3]),
};

function landscape(compact: boolean) {
  let seed = 1729;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const Palm: Placement[] = gardenPalms.map(([x, z]) => [
    x,
    z,
    random() * 6,
    0.88 + random() * 0.39,
  ]);
  const Canopy: Placement[] = [],
    Hibiscus: Placement[] = [],
    Hill: Placement[] = [],
    Tuft: Placement[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * halfTurn) / 18;
    const r = 43 + random() * 17;
    if (!compact || i % 2 === 0)
      Hill.push([Math.cos(a) * r, Math.sin(a) * r, a, 1.1 + random() * 1.38, -1]);
    const edge = 24 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)));
    if (!compact || i % 2 === 0)
      Canopy.push([Math.cos(a) * edge, Math.sin(a) * edge, a, 0.9 + random() * 0.85]);
    if (i % 3 === 0) Palm.push([Math.cos(a) * (edge + 2), Math.sin(a) * (edge + 2), a, 1.55]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      Hibiscus.push([side * (3.3 + i * 1.06), -0.24, 0, 0.63 + random() * 0.26]);
      Hibiscus.push([side * 18.8, -10 + i * 2.3, quarter, 1.3]);
      Hibiscus.push([side * (3.1 + i * 1.08), 14.73, 0, 0.65]);
    }
    for (let i = 0; i < 5; i++)
      Canopy.push([side * (7 + i * 2.8), -16 - random() * 3, random() * 6, 1 + random() * 0.6]);
    for (const [x, z] of gardenPalms) Hibiscus.push([x + side * 0.47, z, 0, 0.74]);
  }
  for (let i = 0; i < (compact ? 190 : 640); i++) {
    const x = random() * 40 - 20,
      z = random() * 39 - 19;
    if (
      Math.abs(x) < 2 ||
      Math.abs(z + 3) < 2 ||
      (Math.abs(x) < 8 && z > 0 && z < 15) ||
      Math.abs(z - 6) < 1.5 ||
      Math.abs(z - 14) < 1.3
    )
      continue;
    Tuft.push([x, z, random() * 6, 0.5 + random() * 0.7]);
  }
  return { ...buildings, Palm, Canopy, Hibiscus, Hill, Tuft };
}

function Batch({ source, items, shadow }: { source: Mesh; items: Placement[]; shadow: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const transform = new Object3D();
    items.forEach(([x, z, yaw = 0, scale = 1, y = 0], index) => {
      transform.position.set(x, y + elevation(x, z), z);
      transform.rotation.y = yaw;
      transform.scale.setScalar(scale);
      transform.updateMatrix();
      ref.current!.setMatrixAt(index, transform.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[source.geometry, source.material, items.length]}
      castShadow={shadow}
      receiveShadow
      dispose={null}
    />
  );
}

function Details({ still }: { still: boolean }) {
  const flags = useRef<Group>(null);
  const spray = useRef<InstancedMesh>(null);
  const drop = useMemo(() => new Object3D(), []);
  useFrame(({ clock }) => {
    if (still && spray.current?.instanceMatrix.version) return;
    const t = still ? 0 : clock.elapsedTime;
    flags.current?.children.forEach((item, i) => {
      item.rotation.y = 0.36 * Math.sin(t * 2 + i);
    });
    for (let i = 0; i < 48; i++) {
      const u = (((i % 4) + t * 3) % 4) / 4;
      const a = (Math.floor(i / 4) * Math.PI) / 3;
      drop.position.set(
        fountains[Math.floor(i / 24)]! + Math.cos(a) * u,
        1.78 + u * 1.36 - u * u * 2.8,
        -3 + Math.sin(a) * u,
      );
      drop.updateMatrix();
      spray.current!.setMatrixAt(i, drop.matrix);
    }
    spray.current!.instanceMatrix.needsUpdate = true;
  });
  const corners: [number, number][] = [
    [-6, 1],
    [6, 1],
    [-6, 11],
    [6, 11],
  ];
  return (
    <>
      <instancedMesh ref={spray} args={[undefined, undefined, 48]} frustumCulled={false}>
        <octahedronGeometry args={[0.052]} />
        <meshBasicMaterial color="#acf6ff" />
      </instancedMesh>
      {corners.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.84, z]}>
          <cylinderGeometry args={[0.018, 0.026, 1.68, 6]} />
          <meshStandardMaterial color="#fff5ce" />
        </mesh>
      ))}
      <group ref={flags}>
        {corners.map(([x, z], i) => (
          <group key={i} position={[x, 1.53, z]}>
            <mesh position={[Math.sign(x) * 0.28, 0, 0]}>
              <boxGeometry args={[0.56, 0.32, 0.025]} />
              <meshStandardMaterial color={i % 3 ? "#ff653e" : "#25a5b0"} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

export function Village({ compact, still }: { compact: boolean; still: boolean }) {
  const { nodes } = useGLTF(village, false);
  const layout = useMemo(() => landscape(compact), [compact]);
  return (
    <>
      <Ground compact={compact} layout={layout} />
      {Object.entries(layout).map(([name, items]) => (
        <Batch
          key={name}
          source={nodes[name] as Mesh}
          items={items}
          shadow={!["Hill", "Tuft", "Hibiscus"].includes(name)}
        />
      ))}
      <ClubSigns />
      <Details still={still} />
    </>
  );
}

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Object3D, Vector3 } from "three";
import { SkeletonUtils } from "three-stdlib";
import type { Vec3 } from "../sim/types";

export function normalizeModel(source: Object3D, targetHeight: number) {
  const model = SkeletonUtils.clone(source);
  const bounds = new Box3().setFromObject(model);
  const size = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  const scale = targetHeight / Math.max(size.y, 0.001);
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  model.traverse((child) => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return model;
}

type CampusModelProps = {
  url: string;
  position: Vec3;
  targetHeight: number;
  rotation?: number;
};

export function CampusModel({ url, position, targetHeight, rotation = 0 }: CampusModelProps) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => normalizeModel(scene, targetHeight), [scene, targetHeight]);
  return (
    <group position={[position.x, position.y, position.z]} rotation-y={rotation}>
      <primitive object={model} />
    </group>
  );
}

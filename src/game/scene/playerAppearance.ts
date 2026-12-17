import { Mesh, type Object3D } from "three";
import { SkeletonUtils } from "three-stdlib";

// The GLB is authored in metres with the sole at y=0. Keep its inverse binds,
// UVs and physical materials intact, and give each mount its own skeleton.
export function clonePlayer(source: Object3D) {
  const player = SkeletonUtils.clone(source);
  player.traverse((part) => {
    if (part instanceof Mesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  return player;
}

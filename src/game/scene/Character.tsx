import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import characterModel from "@/assets/models/career-character.glb.asset.json";
import { useCareerStore } from "../store";
import { normalizeModel } from "./CampusModel";

type CharacterProps = {
  playerRef: RefObject<Group | null>;
  speedRef: MutableRefObject<number>;
  runningRef: MutableRefObject<boolean>;
};

export function Character({ playerRef, speedRef, runningRef }: CharacterProps) {
  const { scene, animations } = useGLTF(characterModel.url);
  const model = useMemo(() => normalizeModel(scene, 1.75), [scene]);
  const animationRoot = useRef<Group>(null);
  const { actions } = useAnimations(animations, animationRoot);
  const mode = useRef<"idle" | "walk" | null>(null);
  const setAssetsReady = useCareerStore((state) => state.setAssetsReady);

  useEffect(() => {
    setAssetsReady();
  }, [setAssetsReady]);

  useFrame(() => {
    const nextMode = speedRef.current > 0.12 ? "walk" : "idle";
    const nextAction = actions[nextMode];
    const previousAction = mode.current ? actions[mode.current] : null;
    if (nextAction && mode.current !== nextMode) {
      nextAction.reset().fadeIn(0.18).play();
      previousAction?.fadeOut(0.18);
      mode.current = nextMode;
    }
    if (nextAction) nextAction.timeScale = runningRef.current ? 1.55 : 1;
  });

  return (
    <group ref={playerRef}>
      <group ref={animationRoot}>
        <primitive object={model} />
      </group>
    </group>
  );
}

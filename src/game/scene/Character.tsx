import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import playerModel from "@/assets/models/carlos-soccer-player.glb.asset.json";
import { useCareerStore } from "../store";
import { normalizeModel } from "./CampusModel";
import { addPlayerAccessories, customizePlayerModel } from "./playerAppearance";

type CharacterProps = {
  playerRef: RefObject<Group | null>;
  speedRef: MutableRefObject<number>;
  runningRef: MutableRefObject<boolean>;
};

type AnimationMode = "Man_Idle" | "Man_Walk" | "Man_Run";

export function Character({ playerRef, speedRef, runningRef }: CharacterProps) {
  const { scene, animations } = useGLTF(playerModel.url);
  const model = useMemo(() => {
    const normalized = normalizeModel(scene, 1.75);
    customizePlayerModel(normalized);
    return normalized;
  }, [scene]);
  const animationRoot = useRef<Group>(null);
  const { actions } = useAnimations(animations, animationRoot);
  const mode = useRef<AnimationMode | null>(null);
  const setAssetsReady = useCareerStore((state) => state.setAssetsReady);

  useEffect(() => {
    setAssetsReady();
    return addPlayerAccessories(model);
  }, [model, setAssetsReady]);

  useFrame(() => {
    const moving = speedRef.current > 0.12;
    const nextMode: AnimationMode = moving ? (runningRef.current ? "Man_Run" : "Man_Walk") : "Man_Idle";
    const nextAction = actions[nextMode];
    const previousAction = mode.current ? actions[mode.current] : null;
    if (nextAction && mode.current !== nextMode) {
      nextAction.reset().fadeIn(0.18).play();
      previousAction?.fadeOut(0.18);
      mode.current = nextMode;
    }
    if (nextAction) nextAction.timeScale = nextMode === "Man_Run" ? 1.08 : 1;
  });

  return (
    <group ref={playerRef}>
      <group ref={animationRoot}>
        <primitive object={model} />
      </group>
    </group>
  );
}

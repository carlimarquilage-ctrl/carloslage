import { useEffect, useMemo, useImperativeHandle, type RefObject } from "react";
import { Shadow, useGLTF } from "@react-three/drei";
import { AnimationMixer, Quaternion, type Group } from "three";
import playerModel from "@/assets/models/lage-17.glb?url";
import { createGait, stepGait } from "../sim/avatar";
import { useCareerStore } from "../store";
import { clonePlayer } from "./playerAppearance";

export type AnimatePlayer = (distance: number, speed: number, turn: number, dt: number) => void;

type CharacterProps = {
  playerRef: RefObject<Group | null>;
  animateRef: RefObject<AnimatePlayer | null>;
};

export function Character({ playerRef, animateRef }: CharacterProps) {
  const { scene, animations } = useGLTF(playerModel, false);
  const model = useMemo(() => clonePlayer(scene), [scene]);
  const controller = useMemo(() => {
    const mixer = new AnimationMixer(model);
    function action(name: string) {
      const clip = animations.find((candidate) => candidate.name === name);
      if (!clip) throw new Error(`Missing player animation: ${name}`);
      return mixer.clipAction(clip);
    }
    const idle = action("Idle");
    const steps = [
      { key: "walk", action: action("Walk") },
      { key: "jog", action: action("Jog") },
      { key: "sprint", action: action("Sprint") },
    ] as const;
    const spine = model.getObjectByName("Spine");
    return {
      mixer,
      idle,
      steps,
      gait: createGait(),
      spine,
      base: spine?.quaternion.clone() ?? new Quaternion(),
    };
  }, [model, animations]);
  const setAssetsReady = useCareerStore((state) => state.setAssetsReady);

  useEffect(() => {
    controller.idle.play();
    for (const step of controller.steps) {
      step.action.setEffectiveWeight(0).play();
      step.action.paused = true;
    }
    controller.mixer.update(0);
    setAssetsReady();
    return () => {
      controller.mixer.stopAllAction();
    };
  }, [controller, setAssetsReady]);

  useImperativeHandle(
    animateRef,
    () => (distance, speed, turn, dt) => {
      const { mixer, idle, steps, gait, spine, base } = controller;
      stepGait(gait, distance, speed, turn, dt);
      // Tiny residual weights would otherwise keep all 68 animation tracks active.
      idle.setEffectiveWeight(gait.idle < 0.0001 ? 0 : gait.idle);
      for (const step of steps) {
        step.action.time = gait.phase * step.action.getClip().duration;
        const weight = gait[step.key];
        step.action.setEffectiveWeight(weight < 0.0001 ? 0 : weight);
      }
      // Remove the previous additive lean even if the mixer skips an unchanged pose.
      if (spine) spine.quaternion.copy(base);
      mixer.update(dt);
      if (spine) {
        base.copy(spine.quaternion);
        spine.rotateY(gait.turn * 0.14);
        spine.rotateZ(-gait.turn * 0.09);
      }
    },
    [controller],
  );

  return (
    <group ref={playerRef}>
      <Shadow position={[0, 0.018, 0.045]} scale={[0.84, 0.68, 1]} opacity={0.36} color="#281822" />
      <primitive object={model} />
    </group>
  );
}

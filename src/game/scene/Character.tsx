import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Shadow, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { AnimationMixer, Vector3, type Group } from "three";
import playerModel from "@/assets/models/lage-17.glb?url";
import { createGait, stepGait } from "../sim/avatar";
import { useCareerStore } from "../store";
import { clonePlayer } from "./playerAppearance";

type CharacterProps = {
  playerRef: RefObject<Group | null>;
  speedRef: RefObject<number>;
  runningRef: RefObject<boolean>;
};

export function Character({ playerRef, speedRef }: CharacterProps) {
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
    return { mixer, idle, steps, gait: createGait(), spine: model.getObjectByName("Spine") };
  }, [model, animations]);
  const previous = useRef({ position: new Vector3(), yaw: 0, ready: false });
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

  useFrame((_, delta) => {
    const player = playerRef.current;
    if (!player) return;
    const last = previous.current;
    const distance = last.ready ? player.position.distanceTo(last.position) : 0;
    const yaw = player.rotation.y;
    const dt = Math.min(delta, 0.05);
    const { mixer, idle, steps, gait, spine } = controller;
    stepGait(gait, distance, speedRef.current, yaw - last.yaw, dt);
    last.position.copy(player.position);
    last.yaw = yaw;
    last.ready = true;

    idle.setEffectiveWeight(gait.idle);
    for (const step of steps) {
      step.action.time = gait.phase * step.action.getClip().duration;
      step.action.setEffectiveWeight(gait[step.key]);
    }
    mixer.update(dt);
    if (spine) {
      spine.rotateY(gait.turn * 0.14);
      spine.rotateZ(-gait.turn * 0.09);
    }
  });

  return (
    <group ref={playerRef}>
      <Shadow position={[0, 0.018, 0.045]} scale={[0.84, 0.68, 1]} opacity={0.36} color="#281822" />
      <primitive object={model} />
    </group>
  );
}

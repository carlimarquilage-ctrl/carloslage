import { Suspense, useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { MathUtils, Vector3, type Group } from "three";
import {
  destinationById,
  destinations,
  INTERACTION_DISTANCE,
  worldColliders,
  type DestinationId,
} from "../data/destinations";
import { gameBridge } from "../bridge";
import type { InputController } from "../input";
import { createPlayerState, distance2D, stepPlayer } from "../sim/movement";
import { useCareerStore } from "../store";
import { Campus } from "./Campus";
import { Character } from "./Character";
import { scenePalette } from "./palette";

type GameSceneProps = {
  input: InputController;
  readyRef: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
};

type DebugGame = {
  readonly state: {
    position: { x: number; y: number; z: number };
    selected: DestinationId | null;
    nearby: DestinationId | null;
  };
  goToDestination: (id: DestinationId) => void;
  reset: () => void;
  sim: (seconds: number) => { x: number; y: number; z: number };
};

declare global {
  interface Window {
    __game?: DebugGame;
  }
}

function World({ input, readyRef, reducedMotion, compact }: GameSceneProps & { compact: boolean }) {
  const playerRef = useRef<Group>(null);
  const player = useRef(createPlayerState());
  const speedRef = useRef(0);
  const runningRef = useRef(false);
  const cameraRig = useRef({ yaw: 0, pitch: 0.48, distance: 8.4 });
  const resetSeen = useRef(0);
  const cinematicTime = useRef(0);
  const frames = useRef(0);
  const cameraTarget = useRef(new Vector3());
  const desiredCamera = useRef(new Vector3());

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__game = {
      get state() {
        const store = useCareerStore.getState();
        return {
          position: { ...player.current.position },
          selected: store.selectedDestination,
          nearby: store.nearbyDestination,
        };
      },
      goToDestination: (id) => useCareerStore.getState().selectDestination(id),
      reset: () => useCareerStore.getState().resetPlayer(),
      sim: (seconds) => {
        const steps = Math.min(36_000, Math.max(0, Math.ceil(seconds * 60)));
        for (let index = 0; index < steps; index += 1) {
          stepPlayer(
            player.current,
            { forward: 1, strafe: 0, running: false },
            cameraRig.current.yaw,
            1 / 60,
            worldColliders,
          );
        }
        return { ...player.current.position };
      },
    };
    return () => {
      delete window.__game;
    };
  }, []);

  const sample = useRef({ time: 0, frames: 0 });
  useFrame((state, delta) => {
    // Ignore initial shader compilation and long pauses in background tabs.
    if (frames.current > 25 && delta < 1) {
      const interval = sample.current;
      interval.frames++;
      interval.time += delta;
      if (interval.time >= 3) {
        const fps = interval.frames / interval.time;
        const dpr = state.viewport.dpr;
        const max = compact ? 1 : Math.min(1.5, devicePixelRatio);
        const next = MathUtils.clamp(dpr + (fps < 35 ? -0.25 : fps > 55 ? 0.25 : 0), 0.75, max);
        if (dpr !== next) state.setDpr(next);
        interval.frames = interval.time = 0;
      }
    }
    const dt = Math.min(delta, 0.05);
    const store = useCareerStore.getState();
    const rig = cameraRig.current;

    if (store.pendingTeleport) {
      const destination = destinationById[store.pendingTeleport];
      player.current = createPlayerState(destination.spawn);
      store.consumeTeleport();
    }
    if (resetSeen.current !== store.resetCounter) {
      player.current = createPlayerState();
      resetSeen.current = store.resetCounter;
      rig.yaw = 0;
      rig.pitch = 0.48;
      rig.distance = 8.4;
    }

    const initialCinematic = store.menuOpen && !store.started;
    if (initialCinematic) {
      cinematicTime.current += reducedMotion ? 0 : dt * 0.09;
    } else {
      const cameraDelta = input.consumeCameraDelta();
      rig.yaw -= cameraDelta.x * 0.005;
      rig.pitch = MathUtils.clamp(rig.pitch + cameraDelta.y * 0.003, 0.22, 0.9);
      rig.distance = MathUtils.clamp(rig.distance + input.consumeZoom() * 0.008, 5.5, 12);
    }

    const canMove = store.started && !store.menuOpen && !store.selectedDestination;
    const movement = canMove ? input.getMovement() : { forward: 0, strafe: 0, running: false };
    if (canMove) stepPlayer(player.current, movement, rig.yaw, dt, worldColliders);
    const speed = Math.hypot(player.current.velocity.x, player.current.velocity.z);
    speedRef.current = speed;
    runningRef.current = movement.running;

    if (playerRef.current) {
      playerRef.current.position.set(player.current.position.x, 0, player.current.position.z);
      const angleDelta = Math.atan2(
        Math.sin(player.current.heading - playerRef.current.rotation.y),
        Math.cos(player.current.heading - playerRef.current.rotation.y),
      );
      playerRef.current.rotation.y += angleDelta * (1 - Math.exp(-13 * dt));
    }
    gameBridge.playerPosition = { ...player.current.position };

    let nearest: DestinationId | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const destination of destinations) {
      const distance = distance2D(player.current.position, destination.position);
      if (distance < INTERACTION_DISTANCE && distance < nearestDistance) {
        nearest = destination.id;
        nearestDistance = distance;
      }
    }
    store.setNearby(nearest);
    if (input.consumeInteraction() && nearest && canMove) store.selectDestination(nearest);

    if (initialCinematic) {
      cameraTarget.current.set(0, 1.4, -2);
      const angle = cinematicTime.current + 0.55;
      desiredCamera.current.set(Math.sin(angle) * 25, 14, Math.cos(angle) * 25 - 2);
    } else {
      cameraTarget.current.set(player.current.position.x, 1.15, player.current.position.z);
      const horizontalDistance = Math.cos(rig.pitch) * rig.distance;
      desiredCamera.current.set(
        player.current.position.x + Math.sin(rig.yaw) * horizontalDistance,
        1.15 + Math.sin(rig.pitch) * rig.distance,
        player.current.position.z + Math.cos(rig.yaw) * horizontalDistance,
      );
    }
    state.camera.position.lerp(desiredCamera.current, reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt));
    state.camera.lookAt(cameraTarget.current);

    frames.current += 1;
    if (store.assetsReady && frames.current > 2 && readyRef.current)
      readyRef.current.dataset["sceneReady"] = "1";
  });

  return (
    <>
      <color attach="background" args={[scenePalette.sky]} />
      <fog attach="fog" args={[scenePalette.fog, 24, 76]} />
      <hemisphereLight args={["#fff1dd", "#ac877f", compact ? 1.72 : 1.32]} />
      <directionalLight
        position={[-23, 19, 12]}
        intensity={2.65}
        color="#ffda9d"
        castShadow={!compact}
        shadow-normalBias={0.036}
        shadow-bias={-0.00025}
        shadow-radius={2.5}
        shadow-camera-far={72}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />
      {!compact && (
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={1.6} position={[0, 8, 0]} scale={[12, 12, 1]} />
          <Lightformer
            intensity={0.8}
            color={scenePalette.sky}
            position={[-8, 3, -2]}
            rotation-y={Math.PI / 2}
            scale={[15, 2, 1]}
          />
        </Environment>
      )}
      <Campus compact={compact} still={reducedMotion} />
      <Suspense fallback={null}>
        <Character playerRef={playerRef} speedRef={speedRef} runningRef={runningRef} />
      </Suspense>
    </>
  );
}

export function GameScene(props: GameSceneProps) {
  const compact =
    navigator.hardwareConcurrency <= 4 || window.matchMedia("(max-width: 760px)").matches;
  return (
    <Canvas
      shadows={compact ? false : "percentage"}
      dpr={compact ? 1 : [1, 1.5]}
      camera={{ fov: 48, near: 0.1, far: 120, position: [12, 12, 20] }}
      gl={{ antialias: !compact, powerPreference: "high-performance" }}
      fallback={
        <div className="webgl-fallback">
          This device cannot open the 3D world. Your full portfolio is still available.
        </div>
      }
    >
      <World {...props} compact={compact} />
    </Canvas>
  );
}

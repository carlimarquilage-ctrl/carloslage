import { cameraBlend } from "../sim/camera";
import { frameBudget, sampleFrame } from "./frameBudget";
import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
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
import { createPlayerState, distance2D, stepPlayer, MAX_FRAME_DELTA } from "../sim/movement";
import { useCareerStore } from "../store";
import { centers, memoryX, memoryZ, storyLocation, storySpawn, storyWalls } from "../sim/roots";
import { RootsWalk } from "./RootsWalk";
import { Campus } from "./Campus";
import { Character, type AnimatePlayer } from "./Character";
import { scenePalette } from "./palette";

const stopped = { forward: 0, strafe: 0, running: false };

type GameSceneProps = {
  software: boolean;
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

function World({
  input,
  readyRef,
  reducedMotion,
  compact,
  setResolution,
}: GameSceneProps & { compact: boolean; setResolution: (dpr: number) => void }) {
  const chapter = useCareerStore((s) => s.story?.chapter);
  const closeUp = useRef(false);
  const lastPage = useRef<number | null>(null);
  const desiredTarget = useRef(new Vector3());

  const playerRef = useRef<Group>(null);
  const player = useRef(createPlayerState());
  const animateRef = useRef<AnimatePlayer>(null);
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
            useCareerStore.getState().story ? storyWalls : worldColliders,
          );
        }
        return { ...player.current.position };
      },
    };
    return () => {
      delete window.__game;
    };
  }, []);

  const [lightweight, setLightweight] = useState(compact);
  const sample = useRef(frameBudget());
  useFrame((state, delta) => {
    if (frames.current > 4 && !document.hidden) {
      const dpr = state.viewport.dpr;
      const ceiling = compact ? 1 : Math.min(1.5, window.devicePixelRatio);
      const next = sampleFrame(sample.current, delta, dpr, ceiling);
      if (next !== dpr) setResolution(next);
      if (!lightweight && sample.current.slow >= 2) setLightweight(true);
    }
    const dt = Math.min(delta, MAX_FRAME_DELTA);
    const store = useCareerStore.getState();
    const rig = cameraRig.current;

    if (store.pendingTeleport) {
      lastPage.current = null;
      const destination = destinationById[store.pendingTeleport];
      player.current = createPlayerState(
        store.story ? storySpawn(store.story.chapter) : destination.spawn,
      );
      if (store.pendingTeleport === "roots") {
        rig.yaw = 0;
        rig.pitch = store.story?.chapter !== undefined ? 0.32 : 0.48;
        rig.distance = 8.4;
        input.clear();
      }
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
      if (cameraDelta.x || cameraDelta.y) closeUp.current = false;
      rig.yaw -= cameraDelta.x * 0.005;
      rig.pitch = MathUtils.clamp(rig.pitch + cameraDelta.y * 0.003, 0.22, 0.9);
      rig.distance = MathUtils.clamp(rig.distance + input.consumeZoom() * 0.008, 5.5, 12);
    }

    const canMove = store.started && !store.menuOpen && !store.selectedDestination;
    const movement = canMove ? input.getMovement() : stopped;
    if (canMove)
      stepPlayer(player.current, movement, rig.yaw, dt, store.story ? storyWalls : worldColliders);
    const speed = canMove ? Math.hypot(player.current.velocity.x, player.current.velocity.z) : 0;

    if (playerRef.current) {
      const { x, z } = player.current.position;
      const previous = playerRef.current.position;
      const distance = Math.hypot(x - previous.x, z - previous.z);
      previous.set(x, 0, z);
      const angleDelta = Math.atan2(
        Math.sin(player.current.heading - playerRef.current.rotation.y),
        Math.cos(player.current.heading - playerRef.current.rotation.y),
      );
      const turn = angleDelta * (1 - Math.exp(-13 * dt));
      playerRef.current.rotation.y += turn;
      animateRef.current?.(distance, speed, turn, dt);
    }
    gameBridge.playerPosition.x = player.current.position.x;
    gameBridge.playerPosition.z = player.current.position.z;

    if (store.story) {
      const { chapter: area, nearby } = storyLocation(player.current.position);
      const changed = area !== store.story.chapter;
      const interact = input.consumeInteraction() && canMove && nearby !== null;
      if (changed || nearby !== store.story.nearby || interact) {
        useCareerStore.setState({
          story: {
            chapter: area,
            nearby,
            page: interact ? nearby : changed ? "intro" : store.story.page,
          },
        });
      }
    } else {
      let nearest: DestinationId | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const destination of destinations) {
        const distance = distance2D(player.current.position, destination.position);
        if (distance < INTERACTION_DISTANCE && distance < nearestDistance) {
          nearest = destination.id;
          nearestDistance = distance;
        }
      }
      if (nearest !== store.nearbyDestination) store.setNearby(nearest);
      if (input.consumeInteraction() && nearest && canMove) store.selectDestination(nearest);
    }

    // Dampen position and aim together to avoid a pitch jolt when accelerating.
    const tracking = cameraBlend(dt, reducedMotion, initialCinematic || !!store.story);
    if (store.story) {
      const { page, chapter: area } = store.story;
      const pos = player.current.position;
      const portrait = state.size.width / state.size.height < 0.82;
      const selected = typeof page === "number" ? page : null;
      if (lastPage.current !== selected) closeUp.current = selected !== null;
      lastPage.current = selected;
      if (movement.forward || movement.strafe) closeUp.current = false;
      const focus = typeof page === "number" && closeUp.current;
      const x = focus ? centers[area] + memoryX[page] : pos.x;
      const z = focus ? memoryZ : pos.z;
      const distance = focus ? (portrait ? 5.8 : 4.4) : portrait ? 11 : rig.distance;
      const pitch = focus ? 0.22 : rig.pitch;
      const yaw = focus ? (page === 0 ? 0.23 : -0.23) : rig.yaw;
      const height = focus ? 1.1 : 0.61;
      desiredTarget.current.set(x, height, z);

      desiredCamera.current.set(
        x + Math.sin(yaw) * Math.cos(pitch) * distance,
        height + Math.sin(pitch) * distance,
        z + Math.cos(yaw) * Math.cos(pitch) * distance,
      );
    } else if (initialCinematic) {
      desiredTarget.current.set(0, 1.4, -2);
      const angle = cinematicTime.current + 0.55;
      desiredCamera.current.set(Math.sin(angle) * 25, 14, Math.cos(angle) * 25 - 2);
    } else {
      desiredTarget.current.set(player.current.position.x, 1.15, player.current.position.z);

      const horizontalDistance = Math.cos(rig.pitch) * rig.distance;
      desiredCamera.current.set(
        player.current.position.x + Math.sin(rig.yaw) * horizontalDistance,
        1.15 + Math.sin(rig.pitch) * rig.distance,
        player.current.position.z + Math.cos(rig.yaw) * horizontalDistance,
      );
    }
    cameraTarget.current.lerp(desiredTarget.current, tracking);
    state.camera.position.lerp(desiredCamera.current, tracking);
    state.camera.lookAt(cameraTarget.current);
    state.camera.updateMatrixWorld();

    frames.current += 1;
    if (
      store.assetsReady &&
      frames.current > 2 &&
      readyRef.current &&
      readyRef.current.dataset["sceneReady"] !== "1"
    )
      readyRef.current.dataset["sceneReady"] = "1";
  }, -1);

  return (
    <>
      <color
        attach="background"
        args={[chapter === 1 ? "#9edcec" : chapter === 2 ? "#bad7de" : scenePalette.sky]}
      />
      <fog attach="fog" args={[scenePalette.fog, 24, 76]} />
      <hemisphereLight args={["#fff1dd", "#ac877f", lightweight ? 1.72 : 1.32]} />
      <directionalLight
        position={[-23, 19, 12]}
        intensity={2.65}
        color={
          chapter === 0
            ? "#ffbf7a"
            : chapter === 1
              ? "#fff3df"
              : chapter === 2
                ? "#ffe5b9"
                : "#ffda9d"
        }
        castShadow={!lightweight}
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
      {!lightweight && (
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
      {chapter === undefined ? (
        <Campus lightweight={lightweight} compact={compact} still={reducedMotion} />
      ) : (
        <Suspense fallback={null}>
          <RootsWalk still={reducedMotion} />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <Character playerRef={playerRef} animateRef={animateRef} />
      </Suspense>
    </>
  );
}

export function GameScene(props: GameSceneProps) {
  const compact =
    props.software ||
    navigator.hardwareConcurrency <= 4 ||
    window.matchMedia("(max-width: 760px)").matches;
  // Keep Canvas configuration in sync across menu and gameplay renders.
  const [resolution, setResolution] = useState<number>();
  return (
    <Canvas
      shadows={compact ? false : "percentage"}
      dpr={resolution ?? (compact ? 1 : [1, 1.5])}
      camera={{ fov: 48, near: 0.1, far: 120, position: [12, 12, 20] }}
      gl={{ antialias: !compact, powerPreference: "high-performance" }}
      fallback={
        <div className="webgl-fallback">
          This device cannot open the 3D world. Your full portfolio is still available.
        </div>
      }
    >
      <World {...props} compact={compact} setResolution={setResolution} />
    </Canvas>
  );
}

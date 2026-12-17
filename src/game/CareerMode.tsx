import { RootsGuide } from "./ui/RootsGuide";
import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Gamepad2, Map, Menu, RotateCcw, X } from "lucide-react";
import { createInputController } from "./input";
import { useCareerStore } from "./store";
import { DestinationPanel } from "./ui/DestinationPanel";
import { Joystick } from "./ui/Joystick";
import { MainMenu } from "./ui/MainMenu";
import { Minimap } from "./ui/Minimap";
import { destinationById } from "./data/destinations";

const GameScene = lazy(() => import("./scene/GameScene").then(({ GameScene }) => ({ default: GameScene })));

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function CareerMode() {
  const shellRef = useRef<HTMLDivElement>(null);
  const input = useRef(createInputController()).current;
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const reducedMotion = useReducedMotion();
  const started = useCareerStore((state) => state.started);
  const menuOpen = useCareerStore((state) => state.menuOpen);
  const selectedDestination = useCareerStore((state) => state.selectedDestination);
  const nearbyDestination = useCareerStore((state) => state.nearbyDestination);
  const inStory = useCareerStore(state=>Boolean(state.story));
  const assetsReady = useCareerStore((state) => state.assetsReady);
  const [renderer, setRenderer] = useState<"hardware" | "software" | "unsupported" | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) {
      setRenderer("unsupported");
    } else {
      // Pick MSAA before the real canvas creates its immutable WebGL context.
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const software = info && /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(
        gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      );
      setRenderer(software ? "software" : "hardware");
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return () => useCareerStore.setState(useCareerStore.getInitialState());
  }, []);

  useEffect(() => {
    if (assetsReady) return;
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [assetsReady]);

  const openMenu = useCareerStore((state) => state.openMenu);
  const closeMenu = useCareerStore((state) => state.closeMenu);
  const closeDestination = useCareerStore((state) => state.closeDestination);
  const selectDestination = useCareerStore((state) => state.selectDestination);
  const resetPlayer = useCareerStore((state) => state.resetPlayer);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const store = useCareerStore.getState();
      if (event.code === "Escape") {
        if (store.story && !store.menuOpen) store.leaveStory();
        else if (store.selectedDestination) store.closeDestination();
        else if (store.started) {
          if (store.menuOpen) store.closeMenu();
          else store.openMenu();
        }
        return;
      }
      if (!store.started || store.menuOpen || store.selectedDestination) return;
      if (store.story && event.target instanceof HTMLElement && event.target.closest(".story-copy") && event.code.startsWith("Arrow")) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
      if (event.code === "KeyE" && !event.repeat) input.requestInteraction();
      if (event.code === "KeyR" && !event.repeat) {
        if (store.story) store.visitChapter(store.story.chapter);
        else store.resetPlayer();
      }
      if (event.code === "KeyM" && !event.repeat) store.openMenu();
      input.keys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => input.keys.delete(event.code);
    const onBlur = () => input.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [input]);

  useEffect(() => { input.clear(); }, [input, menuOpen, selectedDestination, inStory]);

  const startCameraDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!started || menuOpen || selectedDestination || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveCamera = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    input.addCameraDelta(event.clientX - drag.current.x, event.clientY - drag.current.y);
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
  };
  const zoomCamera = (event: WheelEvent<HTMLDivElement>) => {
    if (started && !menuOpen && !selectedDestination) input.addZoom(event.deltaY);
  };

  if (renderer === "unsupported") return <Navigate to="/portfolio" replace />;

  return (
    <div className="career-shell" ref={shellRef}>
      <a className="skip-link" href="#career-navigation">Skip to destination navigation</a>
      <div
        className="career-viewport"
        onPointerDown={startCameraDrag}
        onPointerMove={moveCamera}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onWheel={zoomCamera}
      >
        {renderer && (
          <Suspense fallback={null}>
            <GameScene software={renderer === "software"} input={input} readyRef={shellRef} reducedMotion={reducedMotion} />
          </Suspense>
        )}
      </div>

      <header className="career-header">
        <Link to="/" className="career-brand" aria-label="Carlos Lage Career Mode home"><span className="career-brand-number">17</span><span><strong>CARLOS LAGE</strong><small>CAREER MODE</small></span></Link>
        <div className="career-season"><span /> THE JOURNEY IS JUST BEGINNING</div>
        <div className="career-header-actions"><Link to="/portfolio" className="career-quick-link" aria-label="Open Quick Portfolio"><BookOpen size={16} /><span>Quick Portfolio</span></Link><button className="career-menu-toggle" onClick={menuOpen ? closeMenu : openMenu} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="career-navigation">{menuOpen ? <X size={18} /> : <Menu size={18} />}<span>{menuOpen ? "Close" : "Menu"}</span></button></div>
      </header>

      {!assetsReady && <div className="career-loading" role="status">
        <span />
        {slow ? <Link to="/portfolio" replace>Skip to portfolio</Link> : "PREPARING YOUR WORLD"}
      </div>}
      {menuOpen && <div id="career-navigation"><MainMenu /></div>}

      {inStory && !menuOpen && <RootsGuide input={input} />}
      {started && !menuOpen && !inStory && (
        <>
          <div className="career-objective"><span>FREE ROAM</span><strong>Explore the football complex</strong><small>Visit a destination marker or open the menu.</small></div>
          <div className="career-controls"><span><kbd>WASD</kbd> MOVE</span><span><kbd>SHIFT</kbd> RUN</span><span><kbd>DRAG</kbd> CAMERA</span><button onClick={resetPlayer}><RotateCcw size={13} /><kbd>R</kbd> RESET</button></div>
          <Minimap />
          <div className="touch-controls"><Joystick input={input} /><button className="touch-interact" onClick={() => nearbyDestination && selectDestination(nearbyDestination)} disabled={!nearbyDestination}>INTERACT</button></div>
          {nearbyDestination && !selectedDestination && <button className="interaction-prompt" onClick={() => selectDestination(nearbyDestination)}><span>E</span><div><small>ENTER DESTINATION</small><strong>{destinationById[nearbyDestination].venue}</strong></div><ArrowRight size={18} /></button>}
        </>
      )}

      <DestinationPanel id={selectedDestination} />
      {!started && <><div className="career-corner-label"><Gamepad2 size={14} /> PLAYABLE PORTFOLIO</div><div className="career-access-note"><Map size={14} /> Every destination is also available through the menu.</div></>}
    </div>
  );
}

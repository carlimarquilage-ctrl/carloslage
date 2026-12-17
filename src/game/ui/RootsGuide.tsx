import { useEffect, useRef } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { rootsChapters, rootsEnding, rootsMessage, rootsTitle } from "@/lib/portfolio";
import { useCareerStore } from "../store";
import type { InputController } from "../input";
import type { Chapter, Memory } from "../sim/roots";
import { Joystick } from "./Joystick";

export function RootsGuide({ input }: { input: InputController }) {
  const story = useCareerStore((s) => s.story);
  const visit = useCareerStore((s) => s.visitChapter);
  const reveal = useCareerStore((s) => s.showPage);
  const leave = useCareerStore((s) => s.leaveStory);
  const copy = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (copy.current) copy.current.scrollTop = 0;
  }, [story?.chapter, story?.page]);
  if (!story) return null;
  const { chapter, page, nearby } = story;
  const entry = rootsChapters[chapter];
  const memory = typeof page === "number" ? entry.memories[page] : null;
  const ending = page === "ending";
  function next() {
    if (page === "intro") reveal(0);
    else if (page === 0) reveal(1);
    else if (ending) leave();
    else if (chapter === 2) reveal("ending");
    else visit(chapter === 0 ? 1 : 2);
  }
  return (
    <div className="story-guide">
      <nav ref={nav} tabIndex={-1} aria-label="My Roots chapters" className="story-nav">
        {rootsChapters.map((c, i) => (
          <button
            key={c.place}
            aria-current={chapter === i ? "step" : undefined}
            onClick={() => visit(i as Chapter)}
          >
            {c.number} · {c.place}
          </button>
        ))}
        <button aria-label="Exit My Roots" onClick={leave}>
          <X size={17} />
        </button>
      </nav>
      <div className="touch-controls">
        <Joystick input={input} />
      </div>
      <section className="story-card" aria-label="My Roots">
        <div className="story-copy" ref={copy} aria-live="polite" aria-atomic="true" tabIndex={0}>
          <small>
            {chapter === 1 && page === "intro" ? (
              <span className="story-crossing">
                Cuba <i aria-hidden="true" /> Miami · August 1, 2019
              </span>
            ) : (
              <>
                MY ROOTS · {entry.place} / {entry.title}
              </>
            )}
          </small>
          {ending ? (
            <>
              <blockquote>“{rootsMessage}”</blockquote>
              <h2>{rootsEnding}</h2>
            </>
          ) : (
            <>
              <h2>{memory?.title ?? (chapter === 0 ? rootsTitle : entry.title)}</h2>
              <p>{memory?.text ?? entry.intro}</p>
            </>
          )}
        </div>
        <div className="story-actions">
          {ending ? (
            <Link to="/portfolio" hash="my-roots">
              Read in Quick Portfolio
            </Link>
          ) : (
            entry.memories.map((item, i) => (
              <button
                key={item.label}
                aria-pressed={page === i}
                onClick={() => reveal(page === i ? "intro" : (i as Memory))}
              >
                {nearby === i && <kbd>E </kbd>}
                {item.label}
              </button>
            ))
          )}
          <button onClick={next}>
            {ending
              ? "Back to village"
              : page === 1
                ? chapter === 2
                  ? "Closing"
                  : rootsChapters[chapter === 0 ? 1 : 2].place
                : "Next"}{" "}
            <ArrowRight size={14} />
          </button>
        </div>
        {!ending && (
          <div className="story-tip">
            <span>Walk up and press E, or </span>select an object.{" "}
            <Link to="/portfolio" hash="my-roots">
              Read the full story
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

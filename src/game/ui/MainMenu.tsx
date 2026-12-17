import { ArrowRight, ArrowUpRight, BookOpen, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { destinations } from "../data/destinations";
import { useCareerStore } from "../store";

const mainDestinations = destinations.filter((destination) => destination.id !== "pitch");

export function MainMenu() {
  const explore = useCareerStore((state) => state.explore);
  const selectDestination = useCareerStore((state) => state.selectDestination);
  const started = useCareerStore((state) => state.started);

  return (
    <section className="career-main-menu" aria-labelledby="career-title">
      <div className="career-menu-story">
        <div className="career-kicker"><span className="career-live-dot" /> AN INTERACTIVE PORTFOLIO</div>
        <h1 id="career-title">Carlos Lage<span>Career Mode</span></h1>
        <p>From Cuba to computer science. From the football pitch to the next big idea. Step into a world built around curiosity, community, and the beautiful game.</p>
        <button className="career-play-button" onClick={explore} autoFocus={!started}>
          <span className="play-icon"><Play size={18} fill="currentColor" /></span>
          {started ? "Continue Exploring" : "Explore My World"}
          <ArrowRight size={18} />
        </button>
        <div className="career-menu-footnote"><span>WASD / ARROWS TO MOVE</span><span>SHIFT TO RUN</span><span>E TO INTERACT</span></div>
      </div>
      <nav className="career-destinations" aria-label="Career Mode destinations">
        <div className="destination-nav-heading"><span>CHOOSE YOUR DESTINATION</span><span>01 — 07</span></div>
        {mainDestinations.map((destination) => (
          <button key={destination.id} onClick={() => selectDestination(destination.id)}>
            <span className={`destination-number number-${destination.color}`}>{destination.number}</span>
            <span><strong>{destination.name}</strong><small>{destination.venue}</small></span>
            <ArrowUpRight size={18} />
          </button>
        ))}
        <Link to="/portfolio" className="quick-portfolio-menu"><BookOpen size={18} /><span><strong>Quick Portfolio</strong><small>The complete professional version — no gameplay required.</small></span><ArrowRight size={18} /></Link>
      </nav>
    </section>
  );
}

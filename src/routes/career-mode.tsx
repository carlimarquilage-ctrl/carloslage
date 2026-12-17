import { createFileRoute } from "@tanstack/react-router";
import { CareerMode } from "../game/CareerMode";

const description = "Step into Carlos Lage — Career Mode, an original playable 3D football world exploring software engineering, projects, leadership, and the journey from Cuba to Florida.";

export const Route = createFileRoute("/career-mode")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Carlos Lage — Career Mode | Interactive 3D Portfolio" },
      { name: "description", content: description },
      { property: "og:title", content: "Carlos Lage — Career Mode" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareerMode,
  errorComponent: () => (
    <main role="alert" className="page-width section">
      <h1>Career Mode couldn’t load</h1>
      <p>The 3D scene is unavailable. You can still explore the full portfolio.</p>
      <div className="hero-actions">
        <a className="button-primary" href="/">View portfolio</a>
        <button className="text-link" onClick={() => window.location.reload()}>Try again</button>
      </div>
    </main>
  ),
});

import { createFileRoute, Navigate } from "@tanstack/react-router";
import { CareerMode } from "../game/CareerMode";

const description = "Step into Carlos Lage — Career Mode, an original playable 3D football world exploring software engineering, projects, leadership, and the journey from Cuba to Florida.";

export const Route = createFileRoute("/")({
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
  errorComponent: () => <Navigate to="/portfolio" replace />,
});

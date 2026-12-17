import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/career-mode")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});

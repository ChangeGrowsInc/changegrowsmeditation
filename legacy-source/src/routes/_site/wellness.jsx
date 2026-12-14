import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/wellness")({
  beforeLoad: () => {
    throw redirect({ to: "/wellness-studio", replace: true });
  },
});
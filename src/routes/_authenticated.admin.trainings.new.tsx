import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/trainings/new")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/trainings", search: { new: 1 } as any });
  },
  component: () => null,
});

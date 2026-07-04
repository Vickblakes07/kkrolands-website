import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/trainings/edit/$id")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/admin/trainings", search: { edit: params.id } as any });
  },
  component: () => null,
});

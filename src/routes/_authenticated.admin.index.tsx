import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { adminOverview, currentUserRoles } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: OverviewPage,
});

function OverviewPage() {
  const overview = useQuery({ queryKey: ["admin", "overview"], queryFn: () => adminOverview() });
  const roles = useQuery({ queryKey: ["admin", "roles"], queryFn: () => currentUserRoles() });

  if (overview.isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (overview.error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm">
        <p className="font-medium text-destructive">Access denied</p>
        <p className="mt-2 text-muted-foreground">
          You are signed in but you don't yet have a staff or admin role. Ask an existing admin to grant your account access.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">Error: {(overview.error as Error).message}</p>
      </div>
    );
  }

  const d = overview.data!;
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-brand">Overview</h1>
        <p className="text-sm text-muted-foreground">Your roles: {(roles.data ?? []).join(", ") || "—"}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card label="Trainings" value={d.totals.trainings} />
        <Card label="Registrations" value={d.totals.registrations} />
        <Card label="Unread messages" value={d.totals.unreadMessages} />
        <Card label="Applications" value={d.totals.applications} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <Panel title="Upcoming trainings">
          {d.upcomingTrainings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming trainings.</p>
          ) : (
            <ul className="divide-y divide-border">
              {d.upcomingTrainings.map((t: any) => (
                <li key={t.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.location} · {t.start_date}</p>
                  </div>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs">{t.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent registrations">
          {d.recentRegistrations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No registrations yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {d.recentRegistrations.map((r: any) => (
                <li key={r.id} className="py-3 text-sm">
                  <p className="font-medium">{r.full_name}</p>
                  <p className="text-xs text-muted-foreground">{r.email} · {new Date(r.created_at).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl text-brand">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-display text-lg text-brand">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

import { createFileRoute, Outlet, redirect, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  FolderKanban,
  Newspaper,
  Mail,
  Settings,
  LogOut,
  Download,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AdminShell,
});

const LINKS: { to: string; label: string; icon: any; exact?: boolean }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/trainings", label: "Trainings", icon: GraduationCap },
  { to: "/admin/registrations", label: "Registrations", icon: Users },
  { to: "/admin/downloads", label: "Downloads", icon: Download },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/insights", label: "Blog", icon: Newspaper },
  { to: "/admin/messages", label: "Messages", icon: Mail },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminShell() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="w-64 flex-shrink-0 border-r border-border bg-card">
        <div className="border-b border-border p-6">
          <Link to="/" className="font-display text-lg font-semibold text-brand">KkROLANDs</Link>
          <p className="mt-1 text-xs text-muted-foreground">Admin dashboard</p>
        </div>
        <nav className="p-3">
          {LINKS.map((l) => {
            const active = l.exact ? pathname === l.to : pathname.startsWith(l.to);
            const Icon = l.icon;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                  active ? "bg-brand text-brand-foreground" : "text-foreground/80 hover:bg-accent"
                }`}
              >
                <Icon size={16} />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 border-t border-border p-4">
          <p className="truncate text-xs text-muted-foreground">{email}</p>
          <button onClick={signOut} className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-accent">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}

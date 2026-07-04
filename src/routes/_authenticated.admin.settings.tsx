import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminListUsers, setUserRole, currentUserRoles } from "@/lib/admin.functions";
import { toast } from "sonner";
import { Shield, ShieldOff } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["admin", "roles"], queryFn: () => currentUserRoles() });
  const users = useQuery({ queryKey: ["admin", "users"], queryFn: () => adminListUsers() });

  const isAdmin = (me.data ?? []).includes("admin");

  const mut = useMutation({
    mutationFn: (v: { userId: string; role: "admin" | "staff"; grant: boolean }) =>
      setUserRole({ data: v }),
    onSuccess: () => {
      toast.success("Updated");
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (!isAdmin) {
    return (
      <div>
        <h1 className="mb-4 font-display text-3xl text-brand">Settings</h1>
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm">
          <p className="font-medium text-destructive">Admin access required</p>
          <p className="mt-2 text-muted-foreground">Only admins can manage user roles.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl text-brand">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage staff and admin access for the dashboard.</p>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Last sign in</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(users.data ?? []).map((u: any) => {
              const hasAdmin = u.roles.includes("admin");
              const hasStaff = u.roles.includes("staff");
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
                      {u.roles.map((r: string) => (
                        <span key={r} className="rounded-full bg-secondary px-2 py-0.5 text-xs">{r}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : "Never"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => mut.mutate({ userId: u.id, role: "staff", grant: !hasStaff })}
                        className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1 text-xs"
                      >
                        {hasStaff ? <><ShieldOff size={12} /> Revoke staff</> : <><Shield size={12} /> Grant staff</>}
                      </button>
                      <button
                        onClick={() => mut.mutate({ userId: u.id, role: "admin", grant: !hasAdmin })}
                        className="inline-flex items-center gap-1 rounded-md bg-brand px-3 py-1 text-xs text-brand-foreground"
                      >
                        {hasAdmin ? <><ShieldOff size={12} /> Revoke admin</> : <><Shield size={12} /> Grant admin</>}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(users.data ?? []).length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">No users found.</p>
        )}
      </div>
    </div>
  );
}

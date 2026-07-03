import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminListMessages, markMessageRead } from "@/lib/admin.functions";
import { Check, Mail } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/messages")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "messages"], queryFn: () => adminListMessages() });
  const mut = useMutation({
    mutationFn: (v: { id: string; read: boolean }) => markMessageRead({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "messages"] }),
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl text-brand">Contact messages</h1>
      <div className="space-y-3">
        {(list.data ?? []).map((m: any) => (
          <div key={m.id} className={`rounded-xl border p-5 ${m.read ? "border-border bg-card" : "border-brand bg-card shadow-sm"}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-brand">{m.subject || "(no subject)"}</p>
                <p className="text-xs text-muted-foreground">
                  {m.name} · <a className="hover:underline" href={`mailto:${m.email}`}>{m.email}</a>
                  {m.phone && ` · ${m.phone}`} · {new Date(m.created_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => mut.mutate({ id: m.id, read: !m.read })}
                className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1 text-xs"
              >
                {m.read ? <><Mail size={12} /> Mark unread</> : <><Check size={12} /> Mark read</>}
              </button>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{m.message}</p>
          </div>
        ))}
        {(list.data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No messages yet.</p>}
      </div>
    </div>
  );
}

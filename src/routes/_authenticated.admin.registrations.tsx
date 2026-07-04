import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { adminListRegistrations, markAttendance } from "@/lib/admin.functions";
import { Check, Search, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/registrations")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "registrations"], queryFn: () => adminListRegistrations() });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "attended" | "pending">("all");
  const [trainingId, setTrainingId] = useState<string>("all");

  const mut = useMutation({
    mutationFn: (v: { id: string; attended: boolean }) => markAttendance({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "registrations"] }),
    onError: (e: any) => toast.error(e.message),
  });

  const trainings = useMemo(() => {
    const map = new Map<string, string>();
    (list.data ?? []).forEach((r: any) => {
      if (r.training_id && r.trainings?.title) map.set(r.training_id, r.trainings.title);
    });
    return Array.from(map, ([id, title]) => ({ id, title }));
  }, [list.data]);

  const rows = useMemo(() => {
    const all = list.data ?? [];
    return all.filter((r: any) => {
      const s = `${r.full_name} ${r.email} ${r.company} ${r.trainings?.title}`.toLowerCase();
      const matchQ = !q || s.includes(q.toLowerCase());
      const matchF = filter === "all" || (filter === "attended" ? r.attended : !r.attended);
      const matchT = trainingId === "all" || r.training_id === trainingId;
      return matchQ && matchF && matchT;
    });
  }, [list.data, q, filter, trainingId]);

  function exportCsv() {
    const header = ["Full name", "Email", "Phone", "Company", "Position", "Training", "Attended", "Registered"];
    const csv = [header.join(",")]
      .concat(
        rows.map((r: any) =>
          [r.full_name, r.email, r.phone, r.company ?? "", r.position ?? "", r.trainings?.title ?? "", r.attended ? "Yes" : "No", r.created_at]
            .map((v) => `"${String(v).replace(/"/g, '""')}"`)
            .join(",")
        )
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-brand">Registrations</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-md border border-border bg-card py-2 pl-9 pr-3 text-sm" />
          </div>
          <select value={trainingId} onChange={(e) => setTrainingId(e.target.value)} className="rounded-md border border-border bg-card px-3 py-2 text-sm">
            <option value="all">All trainings</option>
            {trainings.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="rounded-md border border-border bg-card px-3 py-2 text-sm">
            <option value="all">All</option>
            <option value="attended">Attended</option>
            <option value="pending">Pending</option>
          </select>
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Training</th>
              <th className="px-4 py-3">Registered</th>
              <th className="px-4 py-3">Attended</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r: any) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{r.full_name}</p>
                  <p className="text-xs text-muted-foreground">{r.company} · {r.position}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{r.email}</p>
                  <p className="text-xs text-muted-foreground">{r.phone}</p>
                </td>
                <td className="px-4 py-3">{r.trainings?.title ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => mut.mutate({ id: r.id, attended: !r.attended })}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs ${r.attended ? "bg-brand text-brand-foreground" : "bg-secondary text-foreground"}`}
                  >
                    {r.attended ? <><Check size={12} /> Yes</> : "Mark"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No registrations.</p>}
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  adminListTrainings,
  upsertTraining,
  deleteTraining,
} from "@/lib/admin.functions";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

export const Route = createFileRoute("/_authenticated/admin/trainings")({ component: Page });

const empty = {
  id: undefined as string | undefined,
  slug: "",
  title: "",
  summary: "",
  description: "",
  start_date: "",
  end_date: "",
  location: "",
  price_label: "",
  brochure_url: "",
  cover_image: "",
  status: "draft" as "draft" | "published" | "archived",
};

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "trainings"], queryFn: () => adminListTrainings() });
  const [editing, setEditing] = useState<typeof empty | null>(null);

  const save = useMutation({
    mutationFn: (d: typeof empty) =>
      upsertTraining({
        data: {
          ...d,
          summary: d.summary || null,
          description: d.description || null,
          start_date: d.start_date || null,
          end_date: d.end_date || null,
          location: d.location || null,
          price_label: d.price_label || null,
          brochure_url: d.brochure_url || null,
          cover_image: d.cover_image || null,
        },
      }),
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin", "trainings"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteTraining({ data: { id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "trainings"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl text-brand">Trainings</h1>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground">
          <Plus size={14} /> New training
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(list.data ?? []).map((t: any) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium">{t.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.start_date} → {t.end_date}</td>
                <td className="px-4 py-3 text-muted-foreground">{t.location}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-secondary px-2 py-1 text-xs">{t.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button onClick={() => setEditing({ ...empty, ...t })} className="rounded-md p-1.5 hover:bg-accent"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm("Delete this training?")) remove.mutate(t.id); }} className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl text-brand">{editing.id ? "Edit training" : "New training"}</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <F label="Slug"><input className="input-field" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></F>
              <F label="Status">
                <select className="input-field" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as any })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </F>
              <F label="Title" full><input className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></F>
              <F label="Summary" full><input className="input-field" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} /></F>
              <F label="Description" full><textarea rows={6} className="input-field" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></F>
              <F label="Start date"><input type="date" className="input-field" value={editing.start_date ?? ""} onChange={(e) => setEditing({ ...editing, start_date: e.target.value })} /></F>
              <F label="End date"><input type="date" className="input-field" value={editing.end_date ?? ""} onChange={(e) => setEditing({ ...editing, end_date: e.target.value })} /></F>
              <F label="Location"><input className="input-field" value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></F>
              <F label="Price label"><input className="input-field" value={editing.price_label ?? ""} onChange={(e) => setEditing({ ...editing, price_label: e.target.value })} /></F>
              <F label="Cover image" full>
                <FileUpload bucket="media" accept="image/*" value={editing.cover_image ?? ""} onChange={(url) => setEditing({ ...editing!, cover_image: url })} label="Upload cover image" />
              </F>
              <F label="Brochure (PDF)" full>
                <FileUpload bucket="resources" accept="application/pdf,.pdf,.doc,.docx" value={editing.brochure_url ?? ""} onChange={(url) => setEditing({ ...editing!, brochure_url: url })} label="Upload brochure" />
              </F>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => save.mutate(editing)} disabled={save.isPending} className="rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground disabled:opacity-60">
                {save.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function F({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block text-sm ${full ? "md:col-span-2" : ""}`}>
      <span className="mb-1 block text-foreground/80">{label}</span>
      {children}
    </label>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { adminListProjects, upsertProject, deleteProject } from "@/lib/admin.functions";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

export const Route = createFileRoute("/_authenticated/admin/projects")({ component: Page });

const empty = {
  id: undefined as string | undefined,
  slug: "",
  name: "",
  category: "",
  location: "",
  year: new Date().getFullYear(),
  client: "",
  services: [] as string[],
  description: "",
  cover_image: "",
  featured: false,
  published: true,
};

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "projects"], queryFn: () => adminListProjects() });
  const [editing, setEditing] = useState<typeof empty | null>(null);

  const save = useMutation({
    mutationFn: (d: typeof empty) =>
      upsertProject({
        data: {
          ...d,
          location: d.location || null,
          client: d.client || null,
          description: d.description || null,
          cover_image: d.cover_image || null,
        },
      }),
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteProject({ data: { id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl text-brand">Projects</h1>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground">
          <Plus size={14} /> New project
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(list.data ?? []).map((p: any) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.location}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.year}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.published ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button onClick={() => setEditing({ ...empty, ...p, services: p.services ?? [] })} className="rounded-md p-1.5 hover:bg-accent"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm("Delete?")) remove.mutate(p.id); }} className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"><Trash2 size={14} /></button>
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
            <h2 className="font-display text-2xl text-brand">{editing.id ? "Edit project" : "New project"}</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <F label="Slug"><input className="input-field" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></F>
              <F label="Name"><input className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></F>
              <F label="Category"><input className="input-field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></F>
              <F label="Location"><input className="input-field" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></F>
              <F label="Year"><input type="number" className="input-field" value={editing.year ?? ""} onChange={(e) => setEditing({ ...editing, year: parseInt(e.target.value || "0") })} /></F>
              <F label="Client"><input className="input-field" value={editing.client ?? ""} onChange={(e) => setEditing({ ...editing, client: e.target.value })} /></F>
              <F label="Cover image" full>
                <FileUpload bucket="media" accept="image/*" value={editing.cover_image ?? ""} onChange={(url) => setEditing({ ...editing!, cover_image: url })} label="Upload cover image" />
              </F>
              <F label="Services (comma separated)" full>
                <input className="input-field" value={(editing.services ?? []).join(", ")} onChange={(e) => setEditing({ ...editing, services: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
              </F>
              <F label="Description" full><textarea rows={6} className="input-field" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></F>
              <F label="Featured"><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /></F>
              <F label="Published"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} /></F>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => save.mutate(editing)} disabled={save.isPending} className="rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground disabled:opacity-60">{save.isPending ? "Saving…" : "Save"}</button>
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

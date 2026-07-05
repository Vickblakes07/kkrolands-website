import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { adminListPosts, upsertPost, deletePost } from "@/lib/admin.functions";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

export const Route = createFileRoute("/_authenticated/admin/insights")({ component: Page });

const empty = {
  id: undefined as string | undefined,
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  cover_image: "",
  category: "",
  status: "draft" as "draft" | "published" | "archived",
};

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "posts"], queryFn: () => adminListPosts() });
  const [editing, setEditing] = useState<typeof empty | null>(null);

  const save = useMutation({
    mutationFn: (d: typeof empty) =>
      upsertPost({
        data: {
          ...d,
          excerpt: d.excerpt || null,
          body: d.body || null,
          cover_image: d.cover_image || null,
          category: d.category || null,
        },
      }),
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin", "posts"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deletePost({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "posts"] }),
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl text-brand">Insights</h1>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground">
          <Plus size={14} /> New article
        </button>
      </header>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(list.data ?? []).map((p: any) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-secondary px-2 py-1 text-xs">{p.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button onClick={() => setEditing({ ...empty, ...p })} className="rounded-md p-1.5 hover:bg-accent"><Pencil size={14} /></button>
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
            <h2 className="font-display text-2xl text-brand">{editing.id ? "Edit article" : "New article"}</h2>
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
              <F label="Category"><input className="input-field" value={editing.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></F>
              <F label="Cover image">
                <FileUpload bucket="media" accept="image/*" value={editing.cover_image ?? ""} onChange={(url) => setEditing({ ...editing!, cover_image: url })} label="Upload cover image" />
              </F>
              <F label="Excerpt" full><textarea rows={2} className="input-field" value={editing.excerpt ?? ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} /></F>
              <F label="Body (markdown / plain text)" full><textarea rows={12} className="input-field" value={editing.body ?? ""} onChange={(e) => setEditing({ ...editing, body: e.target.value })} /></F>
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

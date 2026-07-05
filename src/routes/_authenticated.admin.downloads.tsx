import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { adminListDownloads, upsertDownload, deleteDownload, adminListTrainings } from "@/lib/admin.functions";
import { FileUpload } from "@/components/file-upload";
import { Pencil, Plus, Trash2, Download as DownloadIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/downloads")({ component: Page });

const empty = {
  id: undefined as string | undefined,
  title: "",
  category: "",
  description: "",
  file_url: "",
  file_name: "",
  file_size: 0,
  storage_path: "",
  training_id: "" as string | "",
};

function fmtSize(n?: number | null) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function Page() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "downloads"], queryFn: () => adminListDownloads() });
  const trainings = useQuery({ queryKey: ["admin", "trainings"], queryFn: () => adminListTrainings() });
  const [editing, setEditing] = useState<typeof empty | null>(null);

  const save = useMutation({
    mutationFn: (d: typeof empty) =>
      upsertDownload({
        data: {
          ...d,
          category: d.category || null,
          description: d.description || null,
          file_name: d.file_name || null,
          file_size: d.file_size || null,
          storage_path: d.storage_path || null,
          training_id: d.training_id || null,
        },
      }),
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin", "downloads"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteDownload({ data: { id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "downloads"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-brand">Downloads & materials</h1>
          <p className="mt-1 text-sm text-muted-foreground">Upload files for students and site visitors to download. Link a file to a training programme to make it appear on that programme's page.</p>
        </div>
        <button onClick={() => setEditing({ ...empty })} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground">
          <Plus size={14} /> New file
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Programme</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(list.data ?? []).map((d: any) => (
              <tr key={d.id}>
                <td className="px-4 py-3">
                  <div className="font-medium">{d.title}</div>
                  {d.file_name && <div className="text-xs text-muted-foreground">{d.file_name}</div>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{d.category}</td>
                <td className="px-4 py-3 text-muted-foreground">{d.trainings?.title ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{fmtSize(d.file_size)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <a href={d.file_url} target="_blank" rel="noreferrer" className="rounded-md p-1.5 hover:bg-accent"><DownloadIcon size={14} /></a>
                    <button onClick={() => setEditing({ ...empty, ...d, training_id: d.training_id ?? "" })} className="rounded-md p-1.5 hover:bg-accent"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm("Delete this file?")) remove.mutate(d.id); }} className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {list.data && list.data.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">No files yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl text-brand">{editing.id ? "Edit file" : "Upload new file"}</h2>
            <div className="mt-6 space-y-4">
              <F label="File">
                <FileUpload
                  bucket="resources"
                  value={editing.file_url}
                  label="Choose file from your device"
                  onChange={(url, meta) =>
                    setEditing({
                      ...editing,
                      file_url: url,
                      file_name: meta?.name ?? editing.file_name,
                      file_size: meta?.size ?? editing.file_size,
                      storage_path: meta?.path ?? editing.storage_path,
                      title: editing.title || (meta?.name ?? "").replace(/\.[^.]+$/, ""),
                    })
                  }
                />
              </F>
              <F label="Title"><input className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></F>
              <F label="Category (e.g. Course notes, Brochure)">
                <input className="input-field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </F>
              <F label="Description">
                <textarea rows={3} className="input-field" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </F>
              <F label="Link to training programme (optional)">
                <select className="input-field" value={editing.training_id} onChange={(e) => setEditing({ ...editing, training_id: e.target.value })}>
                  <option value="">— None (general resource) —</option>
                  {(trainings.data ?? []).map((t: any) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </F>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button
                onClick={() => save.mutate(editing)}
                disabled={save.isPending || !editing.file_url || !editing.title}
                className="rounded-md bg-brand px-4 py-2 text-sm text-brand-foreground disabled:opacity-60"
              >
                {save.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-foreground/80">{label}</span>
      {children}
    </label>
  );
}

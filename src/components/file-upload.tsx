import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { createStorageSignedUrl, createStorageUploadIntent } from "@/lib/admin.functions";

type Props = {
  value?: string | null;
  onChange: (url: string, meta?: { name: string; size: number; path: string }) => void;
  bucket: "media" | "resources";
  accept?: string;
  label?: string;
  /** signed URL expiry in seconds (default 1 year) */
  expiresIn?: number;
};

const YEAR = 60 * 60 * 24 * 365;

export function FileUpload({ value, onChange, bucket, accept, label = "Upload file", expiresIn = YEAR }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    setBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error("Please sign in again before uploading.");
      }

      const intent = await createStorageUploadIntent({
        data: { bucket, fileName: file.name, fileSize: file.size },
      });

      // Upload directly to the signed URL — avoids client-side bucket lookup.
      const putRes = await fetch(intent.signedUploadUrl, {
        method: "PUT",
        headers: {
          "content-type": file.type || "application/octet-stream",
          "x-upsert": "false",
        },
        body: file,
      });
      if (!putRes.ok) {
        const txt = await putRes.text().catch(() => "");
        throw new Error(`Upload failed (${putRes.status}): ${txt || putRes.statusText}`);
      }

      const signed = await createStorageSignedUrl({
        data: { bucket, key: intent.key, expiresIn },
      });

      onChange(signed.signedUrl, { name: file.name, size: file.size, path: intent.storagePath });
      toast.success("Uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isImage = accept?.includes("image");

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-md border border-border bg-secondary/40 p-2">
          {isImage ? (
            <img src={value} alt="" className="h-14 w-14 rounded object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded bg-secondary text-xs text-muted-foreground">FILE</div>
          )}
          <a href={value} target="_blank" rel="noreferrer" className="flex-1 truncate text-xs text-brand hover:underline">
            {value.split("/").pop()?.split("?")[0]}
          </a>
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Remove"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background px-4 py-6 text-sm text-muted-foreground hover:border-brand hover:text-brand disabled:opacity-60"
        >
          {busy ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
          {busy ? "Uploading…" : label}
        </button>
      )}
    </div>
  );
}

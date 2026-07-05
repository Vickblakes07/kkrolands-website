import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader, Section } from "@/components/section";
import { listDownloads } from "@/lib/content.functions";
import { FileDown } from "lucide-react";

const qo = queryOptions({ queryKey: ["downloads", "all"], queryFn: () => listDownloads({ data: {} }) });

export const Route = createFileRoute("/resources")({
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  head: () => ({
    meta: [
      { title: "Resources & downloads — KkROLANDs Limited" },
      { name: "description", content: "Download course materials, brochures and technical resources shared by KkROLANDs Limited." },
      { property: "og:title", content: "Resources & downloads" },
      { property: "og:description", content: "Download course materials, brochures and technical resources." },
    ],
    links: [{ rel: "canonical", href: "/resources" }],
  }),
  component: Page,
  errorComponent: () => <div className="container-page py-24"><p>Failed to load resources.</p></div>,
  notFoundComponent: () => <div className="container-page py-24"><p>Not found.</p></div>,
});

function fmtSize(n?: number | null) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function Page() {
  const { data } = useSuspenseQuery(qo);
  const byCategory = new Map<string, typeof data>();
  data.forEach((d: any) => {
    const k = d.category || "General";
    if (!byCategory.has(k)) byCategory.set(k, [] as any);
    byCategory.get(k)!.push(d);
  });

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Downloads & materials"
        intro="Brochures, course notes, technical documents and other resources shared by our team."
      />
      <Section>
        {data.length === 0 ? (
          <p className="text-muted-foreground">No files have been shared yet. Check back soon.</p>
        ) : (
          <div className="space-y-12">
            {Array.from(byCategory.entries()).map(([cat, items]) => (
              <div key={cat}>
                <h2 className="font-display text-2xl text-brand">{cat}</h2>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {items.map((m: any) => (
                    <li key={m.id} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded bg-secondary text-muted-foreground">
                        <FileDown size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium">{m.title}</h3>
                        {m.description && <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>}
                        <p className="mt-2 text-xs text-muted-foreground">{fmtSize(m.file_size)}</p>
                        <a
                          href={m.file_url}
                          target="_blank"
                          rel="noreferrer"
                          download={m.file_name ?? undefined}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-brand-foreground"
                        >
                          <FileDown size={12} /> Download
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

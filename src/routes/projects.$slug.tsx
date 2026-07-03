import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader, Section } from "@/components/section";
import { getProject } from "@/lib/content.functions";

const qo = (slug: string) =>
  queryOptions({ queryKey: ["project", slug], queryFn: () => getProject({ data: { slug } }) });

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(qo(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — KkROLANDs Limited` },
          { name: "description", content: loaderData.description ?? "Project by KkROLANDs Limited" },
          { property: "og:title", content: loaderData.name },
          { property: "og:url", content: `/projects/${loaderData.slug}` },
          ...(loaderData.cover_image ? [{ property: "og:image", content: loaderData.cover_image }] : []),
        ]
      : [{ title: "Project" }, { name: "robots", content: "noindex" }],
    links: loaderData ? [{ rel: "canonical", href: `/projects/${loaderData.slug}` }] : [],
  }),
  component: ProjectDetail,
  notFoundComponent: () => (
    <div className="container-page py-24">
      <p className="text-muted-foreground">Project not found.</p>
      <Link to="/projects" className="mt-4 inline-flex text-brand hover:underline">Back to projects</Link>
    </div>
  ),
});

function ProjectDetail() {
  const p = Route.useLoaderData();
  return (
    <>
      <PageHeader eyebrow={p.category} title={p.name} intro={`${p.location ?? ""} · ${p.year ?? ""}`.trim()} />
      {p.cover_image && (
        <div className="container-page mt-8">
          <img src={p.cover_image} alt={p.name} className="w-full rounded-xl object-cover" />
        </div>
      )}
      <Section>
        <div className="grid gap-12 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>{p.description}</p>
          </div>
          <aside className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-display text-lg text-brand">Project facts</h3>
            <dl className="mt-4 grid gap-3 text-sm">
              <Row label="Client" value={p.client} />
              <Row label="Location" value={p.location} />
              <Row label="Year" value={String(p.year ?? "")} />
              <Row label="Category" value={p.category} />
            </dl>
            {p.services && p.services.length > 0 && (
              <>
                <h4 className="mt-6 text-sm font-semibold">Services rendered</h4>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {p.services.map((s: string) => <li key={s}>· {s}</li>)}
                </ul>
              </>
            )}
          </aside>
        </div>
      </Section>
      {p.images && p.images.length > 0 && (
        <Section eyebrow="Gallery" title="More views.">
          <div className="grid gap-4 md:grid-cols-3">
            {p.images.map((img: any) => (
              <img key={img.id} src={img.url} alt={img.caption ?? ""} loading="lazy" className="rounded-lg object-cover" />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-2 last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value}</dd>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/section";
import { listPosts } from "@/lib/content.functions";

const qo = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts() });

export const Route = createFileRoute("/insights/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  head: () => ({
    meta: [
      { title: "Insights — KkROLANDs Limited" },
      { name: "description", content: "Articles, case studies and technical insights from our engineering practice." },
      { property: "og:title", content: "Insights — KkROLANDs Limited" },
      { property: "og:url", content: "/insights" },
    ],
    links: [{ rel: "canonical", href: "/insights" }],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const { data } = useSuspenseQuery(qo);
  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Ideas from the practice."
        intro="Field-tested perspectives on structural engineering, delivery and digital tools."
      />
      <div className="container-page py-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <Link
            key={p.id}
            to="/insights/$slug"
            params={{ slug: p.slug }}
            className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-brand hover:shadow-lg"
          >
            {p.cover_image && (
              <div className="aspect-video overflow-hidden bg-muted">
                <img src={p.cover_image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
              </div>
            )}
            <div className="p-6">
              <p className="text-xs uppercase tracking-widest text-steel">{p.category}</p>
              <h2 className="mt-2 font-display text-xl text-brand">{p.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

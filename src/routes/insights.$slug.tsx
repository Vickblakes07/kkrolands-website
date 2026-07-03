import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader, Section } from "@/components/section";
import { getPost } from "@/lib/content.functions";

const qo = (slug: string) =>
  queryOptions({ queryKey: ["post", slug], queryFn: () => getPost({ data: { slug } }) });

export const Route = createFileRoute("/insights/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(qo(params.slug));
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — KkROLANDs Insights` },
          { name: "description", content: loaderData.excerpt ?? "" },
          { property: "og:title", content: loaderData.title },
          { property: "og:type", content: "article" },
          { property: "og:url", content: `/insights/${loaderData.slug}` },
          ...(loaderData.cover_image ? [{ property: "og:image", content: loaderData.cover_image }] : []),
        ]
      : [{ title: "Article" }, { name: "robots", content: "noindex" }],
    links: loaderData ? [{ rel: "canonical", href: `/insights/${loaderData.slug}` }] : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: loaderData.title,
              description: loaderData.excerpt,
              image: loaderData.cover_image,
              datePublished: loaderData.published_at,
            }),
          },
        ]
      : [],
  }),
  component: PostDetail,
  notFoundComponent: () => (
    <div className="container-page py-24">
      <p className="text-muted-foreground">Article not found.</p>
      <Link to="/insights" className="mt-4 inline-flex text-brand hover:underline">Back to insights</Link>
    </div>
  ),
});

function PostDetail() {
  const p = Route.useLoaderData();
  return (
    <>
      <PageHeader eyebrow={p.category ?? "Insight"} title={p.title} intro={p.excerpt ?? ""} />
      {p.cover_image && (
        <div className="container-page mt-8">
          <img src={p.cover_image} alt={p.title} className="w-full rounded-xl object-cover" />
        </div>
      )}
      <Section>
        <article className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
          {p.body}
        </article>
      </Section>
    </>
  );
}

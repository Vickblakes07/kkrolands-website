import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/section";
import { SERVICES } from "@/lib/site";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const s = SERVICES.find((x) => x.slug === params.slug);
    if (!s) throw notFound();
    return s;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — KkROLANDs Limited` },
          { name: "description", content: loaderData.short },
          { property: "og:title", content: loaderData.title },
          { property: "og:url", content: `/services/${loaderData.slug}` },
        ]
      : [{ title: "Service" }, { name: "robots", content: "noindex" }],
    links: loaderData ? [{ rel: "canonical", href: `/services/${loaderData.slug}` }] : [],
  }),
  component: ServiceDetail,
  notFoundComponent: () => (
    <div className="container-page py-24">
      <p className="text-muted-foreground">Service not found.</p>
      <Link to="/services" className="mt-4 inline-flex text-brand hover:underline">Back to services</Link>
    </div>
  ),
});

function ServiceDetail() {
  const s = Route.useLoaderData();
  return (
    <>
      <PageHeader eyebrow="Service" title={s.title} intro={s.short} />
      <Section>
        <div className="grid gap-12 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>{s.body}</p>
            <p>
              We tailor scope and deliverables to each commission — from concept studies and options
              reports through detailed design, tender documentation and construction phase support.
              Our teams work seamlessly with architects, MEP consultants, contractors and asset owners
              to protect quality, programme and cost.
            </p>
          </div>
          <aside className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-display text-lg text-brand">Typical deliverables</h3>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>· Options and concept design reports</li>
              <li>· Detailed design and calculations</li>
              <li>· Drawings and specifications</li>
              <li>· Tender documentation</li>
              <li>· Construction phase support</li>
              <li>· Handover and QA documentation</li>
            </ul>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground">
              Discuss your project <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      </Section>
    </>
  );
}

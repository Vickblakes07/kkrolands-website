import { createFileRoute, Link } from "@tanstack/react-router";
import services from "@/assets/services-blueprint.jpg";
import { PageHeader, Section } from "@/components/section";
import { SERVICES } from "@/lib/site";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Services — KkROLANDs Limited" },
      { name: "description", content: "Structural engineering, infrastructure, BIM, project management and construction supervision services." },
      { property: "og:title", content: "Services — KkROLANDs Limited" },
      { property: "og:url", content: "/services" },
    ],
    links: [{ rel: "canonical", href: "/services" }],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Eight capabilities. One accountable team."
        intro="From concept design to construction supervision, we cover the full engineering lifecycle for buildings, infrastructure and industrial assets."
      />
      <Section>
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <img src={services} alt="Engineering blueprint" width={1600} height={1000} loading="lazy" className="rounded-xl object-cover" />
          <p className="text-lg leading-relaxed text-muted-foreground">
            Our teams bring international best practice to local projects — with the technical depth to lead complex programmes and the discipline to keep them on track. Explore each service below for detail on our methodology and typical deliverables.
          </p>
        </div>
      </Section>
      <Section eyebrow="What we do" title="Service capabilities.">
        <div className="grid gap-6 md:grid-cols-2">
          {SERVICES.map((s) => (
            <Link
              key={s.slug}
              to="/services/$slug"
              params={{ slug: s.slug }}
              className="group flex flex-col rounded-xl border border-border bg-card p-8 transition hover:border-brand hover:shadow-lg"
            >
              <h3 className="font-display text-2xl text-brand">{s.title}</h3>
              <p className="mt-3 text-muted-foreground">{s.short}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-brand">
                Learn more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}

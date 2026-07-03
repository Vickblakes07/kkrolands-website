import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import about from "@/assets/about-infrastructure.jpg";
import { Section, PageHeader } from "@/components/section";
import { CERTIFICATIONS } from "@/lib/site";
import { listTeam } from "@/lib/content.functions";

const teamQO = queryOptions({ queryKey: ["team"], queryFn: () => listTeam() });

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(teamQO),
  head: () => ({
    meta: [
      { title: "About KkROLANDs Limited — Engineering Consultancy" },
      { name: "description", content: "Our vision, mission, engineering philosophy and leadership team." },
      { property: "og:title", content: "About KkROLANDs Limited" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data: team } = useSuspenseQuery(teamQO);
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A consultancy built on structural integrity."
        intro="For over two decades our engineers have shaped landmark projects across West Africa — bringing rigour, safety and long-term value to every commission."
      />

      <Section eyebrow="Overview" title="Who we are.">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <img src={about} alt="Curving highway bridge" width={1600} height={1000} loading="lazy" className="rounded-xl object-cover" />
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              KkROLANDs Limited is an independent engineering consultancy specialising in structural
              engineering design, structural integrity assessment, infrastructure engineering, project
              management, construction supervision, BIM coordination and value engineering.
            </p>
            <p>
              Our people combine deep first-principles thinking with modern computational and digital
              delivery tools. We serve public and private clients across commercial, industrial,
              transport and institutional sectors.
            </p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Our compass" title="Vision, mission and philosophy.">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { h: "Vision", b: "To be the most trusted engineering consultancy in Africa — synonymous with safety, integrity and long-term value." },
            { h: "Mission", b: "We deliver code-compliant, buildable and durable engineering solutions that empower our clients to build with confidence." },
            { h: "Philosophy", b: "Engineering excellence is a discipline. We combine first-principles rigour, modern digital delivery and unwavering integrity on every project." },
          ].map((c) => (
            <div key={c.h} className="rounded-xl border border-border bg-card p-8">
              <h3 className="font-display text-2xl text-brand">{c.h}</h3>
              <p className="mt-4 text-muted-foreground">{c.b}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Our approach" title="How we work.">
        <ol className="grid gap-6 md:grid-cols-4">
          {[
            { n: "01", t: "Understand", b: "Deep discovery workshops with clients and stakeholders to define outcomes." },
            { n: "02", t: "Design", b: "Rigorous, code-compliant engineering with clear options and trade-offs." },
            { n: "03", t: "Deliver", b: "Disciplined project management and independent site supervision." },
            { n: "04", t: "Sustain", b: "Handover, integrity monitoring and lifecycle support." },
          ].map((s) => (
            <li key={s.n} className="rounded-xl border border-border bg-card p-6">
              <p className="font-display text-3xl text-steel">{s.n}</p>
              <h3 className="mt-4 font-display text-lg text-brand">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.b}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Leadership team" title="The people behind the work.">
        <div className="grid gap-8 md:grid-cols-4">
          {team.map((m) => (
            <div key={m.id} className="text-center">
              {m.photo_url && (
                <img src={m.photo_url} alt={m.name} loading="lazy" className="mx-auto h-40 w-40 rounded-full object-cover" />
              )}
              <h3 className="mt-4 font-display text-lg text-brand">{m.name}</h3>
              <p className="text-sm text-muted-foreground">{m.role}</p>
              {m.bio && <p className="mt-3 text-sm text-muted-foreground">{m.bio}</p>}
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Certifications" title="Credentials that back the work.">
        <ul className="flex flex-wrap gap-3">
          {CERTIFICATIONS.map((c) => (
            <li key={c} className="rounded-full border border-border bg-card px-5 py-2 text-sm text-brand">{c}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}

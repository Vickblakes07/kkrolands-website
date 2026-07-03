import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Building2,
  ShieldCheck,
  Route as RouteIcon,
  Wrench,
  ClipboardList,
  HardHat,
  Layers,
  Sparkles,
} from "lucide-react";
import hero from "@/assets/hero-structure.jpg";
import { Section } from "@/components/section";
import { COMPANY, SERVICES, STATS, WHY_US, TESTIMONIALS } from "@/lib/site";
import { listProjects, listPosts, listTeam, listTrainings } from "@/lib/content.functions";

const ICONS: Record<string, any> = {
  Building2, ShieldCheck, Route: RouteIcon, Wrench, ClipboardList, HardHat, Layers, Sparkles,
};

const projectsQO = queryOptions({ queryKey: ["projects"], queryFn: () => listProjects() });
const postsQO = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts() });
const teamQO = queryOptions({ queryKey: ["team"], queryFn: () => listTeam() });
const trainingsQO = queryOptions({ queryKey: ["trainings"], queryFn: () => listTrainings() });

export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(projectsQO);
    context.queryClient.ensureQueryData(postsQO);
    context.queryClient.ensureQueryData(teamQO);
    context.queryClient.ensureQueryData(trainingsQO);
  },
  head: () => ({
    meta: [
      { title: "KkROLANDs Limited — Structural & Infrastructure Engineering Consultancy" },
      {
        name: "description",
        content:
          "Structural engineering, infrastructure, project management and construction supervision consultancy delivering safety, performance and long-term value.",
      },
      { property: "og:title", content: "KkROLANDs Limited — Engineering Confidence Into Every Structure" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <ServicesGrid />
      <FeaturedProjects />
      <Stats />
      <WhyUs />
      <AcademyPreview />
      <LeadershipPreview />
      <Testimonials />
      <LatestArticles />
      <ContactCTA />
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand text-brand-foreground">
      <img
        src={hero}
        alt="Steel structure at dusk"
        width={1920}
        height={1280}
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-brand via-brand/85 to-brand/60"
      />
      <div className="container-page relative py-28 md:py-40">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <p className="eyebrow text-brand-foreground/70">Engineering Consultancy</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] text-brand-foreground md:text-7xl">
            {COMPANY.tagline}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-brand-foreground/85 md:text-xl">
            {COMPANY.description}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 rounded-md bg-brand-foreground px-6 py-3 text-sm font-medium text-brand shadow-lg transition hover:bg-brand-foreground/90"
            >
              Request consultation
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-md border border-brand-foreground/30 px-6 py-3 text-sm font-medium text-brand-foreground transition hover:bg-brand-foreground/10"
            >
              View projects
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <Section
      eyebrow="Who we are"
      title="A consultancy built on structural integrity."
      intro="KkROLANDs Limited partners with clients, contractors and government agencies to deliver engineering services that stand the test of time. From the first sketch to the final commissioning report, we bring clarity, discipline and technical depth to every project."
    />
  );
}

function ServicesGrid() {
  return (
    <Section
      eyebrow="What we do"
      title="Full-lifecycle engineering services."
      intro="Eight capabilities, delivered by one accountable team — with the depth to lead complex programmes and the discipline to keep them on track."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s, i) => {
          const Icon = ICONS[s.icon];
          return (
            <motion.div
              key={s.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                to="/services/$slug"
                params={{ slug: s.slug }}
                className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-brand hover:shadow-lg"
              >
                <Icon className="text-brand" size={28} />
                <h3 className="mt-5 font-display text-xl leading-snug text-brand">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.short}</p>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-brand">
                  Learn more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}

function FeaturedProjects() {
  const { data } = useSuspenseQuery(projectsQO);
  const featured = data.filter((p) => p.featured).slice(0, 3);
  return (
    <Section eyebrow="Selected work" title="Projects that carry weight." intro="A snapshot of recent commissions across commercial, industrial and infrastructure sectors.">
      <div className="grid gap-8 md:grid-cols-3">
        {featured.map((p) => (
          <Link
            key={p.id}
            to="/projects/$slug"
            params={{ slug: p.slug }}
            className="group block overflow-hidden rounded-xl border border-border bg-card transition hover:border-brand hover:shadow-lg"
          >
            <div className="aspect-[4/3] overflow-hidden bg-muted">
              {p.cover_image && (
                <img
                  src={p.cover_image}
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <div className="p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-steel">{p.category}</p>
              <h3 className="mt-2 font-display text-xl text-brand">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.location} · {p.year}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
          View all projects <ArrowRight size={14} />
        </Link>
      </div>
    </Section>
  );
}

function Stats() {
  return (
    <section className="border-y border-border bg-brand text-brand-foreground">
      <div className="container-page grid gap-10 py-16 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label}>
            <p className="font-display text-5xl text-brand-foreground">{s.value}</p>
            <p className="mt-2 text-sm text-brand-foreground/70">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function WhyUs() {
  return (
    <Section eyebrow="Why choose us" title="Engineering that you can trust to hold.">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {WHY_US.map((w) => (
          <div key={w.title} className="rounded-lg border border-border bg-card p-6">
            <h3 className="font-display text-lg text-brand">{w.title}</h3>
            <p className="mt-3 text-sm text-muted-foreground">{w.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function AcademyPreview() {
  const { data } = useSuspenseQuery(trainingsQO);
  return (
    <Section eyebrow="Training Academy" title="Upskill with practitioners." intro="Practical, industry-relevant training led by working engineers and project leaders.">
      <div className="grid gap-6 md:grid-cols-3">
        {data.slice(0, 3).map((t) => (
          <Link
            key={t.id}
            to="/training/$slug"
            params={{ slug: t.slug }}
            className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-brand hover:shadow-lg"
          >
            {t.cover_image && (
              <div className="aspect-video overflow-hidden bg-muted">
                <img src={t.cover_image} alt={t.title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
              </div>
            )}
            <div className="p-6">
              <h3 className="font-display text-lg text-brand">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.location} · {t.start_date}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Link to="/training" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
          Explore the Academy <ArrowRight size={14} />
        </Link>
      </div>
    </Section>
  );
}

function LeadershipPreview() {
  const { data } = useSuspenseQuery(teamQO);
  return (
    <Section eyebrow="Leadership" title="Experienced engineers, accountable leaders.">
      <div className="grid gap-8 md:grid-cols-4">
        {data.slice(0, 4).map((m) => (
          <div key={m.id} className="text-center">
            {m.photo_url && (
              <img src={m.photo_url} alt={m.name} loading="lazy" className="mx-auto h-40 w-40 rounded-full object-cover" />
            )}
            <h3 className="mt-4 font-display text-lg text-brand">{m.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{m.role}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Testimonials() {
  return (
    <Section eyebrow="Client voices" title="Trusted on projects that matter.">
      <div className="grid gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <blockquote key={i} className="rounded-xl border border-border bg-card p-8">
            <p className="font-display text-lg leading-relaxed text-brand">&ldquo;{t.quote}&rdquo;</p>
            <footer className="mt-6 text-sm">
              <p className="font-medium text-foreground">{t.author}</p>
              <p className="text-muted-foreground">{t.role}</p>
            </footer>
          </blockquote>
        ))}
      </div>
    </Section>
  );
}

function LatestArticles() {
  const { data } = useSuspenseQuery(postsQO);
  return (
    <Section eyebrow="Insights" title="Fresh thinking from the practice.">
      <div className="grid gap-6 md:grid-cols-3">
        {data.slice(0, 3).map((p) => (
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
              <h3 className="mt-2 font-display text-lg text-brand">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

function ContactCTA() {
  return (
    <section className="bg-secondary/40">
      <div className="container-page grid gap-8 py-20 md:grid-cols-2 md:items-center">
        <div>
          <p className="eyebrow">Ready to start?</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-brand md:text-5xl">
            Bring us your toughest engineering challenge.
          </h2>
        </div>
        <div className="flex flex-wrap gap-4 md:justify-end">
          <Link to="/contact" className="inline-flex items-center gap-2 rounded-md bg-brand px-6 py-3 text-sm font-medium text-brand-foreground shadow-sm transition hover:bg-brand-glow">
            Request consultation <ArrowRight size={16} />
          </Link>
          <Link to="/projects" className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-6 py-3 text-sm font-medium text-brand transition hover:border-brand">
            See our work
          </Link>
        </div>
      </div>
    </section>
  );
}

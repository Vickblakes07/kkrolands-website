import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import training from "@/assets/training-site.jpg";
import { PageHeader, Section } from "@/components/section";
import { listTrainings } from "@/lib/content.functions";
import { ArrowRight, Calendar, MapPin } from "lucide-react";

const qo = queryOptions({ queryKey: ["trainings"], queryFn: () => listTrainings() });

export const Route = createFileRoute("/training/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  head: () => ({
    meta: [
      { title: "Training Academy — KkROLANDs Limited" },
      { name: "description", content: "Practical structural engineering, BIM and project management training programmes." },
      { property: "og:title", content: "KkROLANDs Training Academy" },
      { property: "og:url", content: "/training" },
    ],
    links: [{ rel: "canonical", href: "/training" }],
  }),
  component: TrainingPage,
});

function TrainingPage() {
  const { data } = useSuspenseQuery(qo);
  return (
    <>
      <PageHeader
        eyebrow="Training Academy"
        title="Practical engineering training, led by practitioners."
        intro="Hands-on programmes covering structural integrity, BIM coordination, project management and more — designed for working professionals."
      />
      <Section>
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <img src={training} alt="Engineers training on site" width={1600} height={1000} loading="lazy" className="rounded-xl object-cover" />
          <p className="text-lg leading-relaxed text-muted-foreground">
            Every programme is delivered by senior engineers who use these methods on live projects.
            Expect real datasets, case-based problem solving, reporting templates and a supportive
            cohort of peers from across the industry.
          </p>
        </div>
      </Section>

      <Section eyebrow="Upcoming programmes" title="What's coming up.">
        {data.length === 0 ? (
          <p className="text-muted-foreground">No upcoming trainings scheduled yet — check back soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {data.map((t) => (
              <div key={t.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
                {t.cover_image && (
                  <div className="aspect-video overflow-hidden bg-muted">
                    <img src={t.cover_image} alt={t.title} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl text-brand">{t.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{t.summary}</p>
                  <dl className="mt-4 space-y-1 text-sm text-muted-foreground">
                    {t.start_date && (
                      <div className="flex items-center gap-2">
                        <Calendar size={14} /> {t.start_date} → {t.end_date}
                      </div>
                    )}
                    {t.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} /> {t.location}
                      </div>
                    )}
                    {t.price_label && (
                      <div className="pt-2 text-brand font-medium">{t.price_label}</div>
                    )}
                  </dl>
                  <Link
                    to="/training/$slug"
                    params={{ slug: t.slug }}
                    className="mt-6 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground"
                  >
                    Details & register <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

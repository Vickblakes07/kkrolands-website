import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PageHeader, Section } from "@/components/section";
import { getTraining, submitRegistration, listDownloads } from "@/lib/content.functions";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Calendar, MapPin, FileDown } from "lucide-react";

const qo = (slug: string) =>
  queryOptions({ queryKey: ["training", slug], queryFn: () => getTraining({ data: { slug } }) });

export const Route = createFileRoute("/training/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(qo(params.slug));
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — KkROLANDs Academy` },
          { name: "description", content: loaderData.summary ?? "" },
          { property: "og:title", content: loaderData.title },
          { property: "og:url", content: `/training/${loaderData.slug}` },
          ...(loaderData.cover_image ? [{ property: "og:image", content: loaderData.cover_image }] : []),
        ]
      : [{ title: "Training" }, { name: "robots", content: "noindex" }],
    links: loaderData ? [{ rel: "canonical", href: `/training/${loaderData.slug}` }] : [],
  }),
  component: TrainingDetail,
  notFoundComponent: () => (
    <div className="container-page py-24">
      <p className="text-muted-foreground">Training not found.</p>
      <Link to="/training" className="mt-4 inline-flex text-brand hover:underline">Back to training</Link>
    </div>
  ),
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Full name required"),
  email: z.string().trim().email("Valid email required"),
  phone: z.string().trim().min(6, "Valid phone required"),
  company: z.string().trim().optional(),
  position: z.string().trim().optional(),
});

function fmtSize(n?: number | null) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function TrainingDetail() {
  const t = Route.useLoaderData();
  const submitFn = useServerFn(submitRegistration);
  const materials = useQuery({
    queryKey: ["training-materials", t.id],
    queryFn: () => listDownloads({ data: { training_id: t.id } }),
  });
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: (data: z.infer<typeof schema>) =>
      submitFn({ data: { ...data, training_id: t.id } }),
    onSuccess: () => {
      toast.success("Registration submitted. We'll be in touch shortly.");
      form.reset();
    },
    onError: (e: any) => toast.error(e.message ?? "Something went wrong"),
  });

  return (
    <>
      <PageHeader eyebrow="Training" title={t.title} intro={t.summary ?? ""} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {t.cover_image && (
              <img src={t.cover_image} alt={t.title} className="w-full rounded-xl object-cover" />
            )}
            <div className="prose prose-neutral max-w-none whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
              {t.description}
            </div>
            {t.brochure_url && (
              <a href={t.brochure_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm text-brand hover:border-brand">
                <FileDown size={14} /> Download brochure
              </a>
            )}

            {materials.data && materials.data.length > 0 && (
              <div className="mt-8 rounded-xl border border-border bg-card p-6">
                <h3 className="font-display text-xl text-brand">Course materials</h3>
                <p className="mt-1 text-sm text-muted-foreground">Download the resources shared for this programme.</p>
                <ul className="mt-4 divide-y divide-border">
                  {materials.data.map((m: any) => (
                    <li key={m.id} className="flex items-center gap-3 py-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-secondary text-muted-foreground">
                        <FileDown size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{m.title}</div>
                        {m.description && <div className="text-xs text-muted-foreground">{m.description}</div>}
                        <div className="text-xs text-muted-foreground">
                          {m.category ? `${m.category} · ` : ""}{fmtSize(m.file_size)}
                        </div>
                      </div>
                      <a
                        href={m.file_url}
                        target="_blank"
                        rel="noreferrer"
                        download={m.file_name ?? undefined}
                        className="inline-flex items-center gap-1 rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-brand-foreground"
                      >
                        <FileDown size={12} /> Download
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg text-brand">Programme details</h3>
              <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
                {t.start_date && (
                  <div className="flex items-center gap-2"><Calendar size={14} /> {t.start_date} → {t.end_date}</div>
                )}
                {t.location && (
                  <div className="flex items-center gap-2"><MapPin size={14} /> {t.location}</div>
                )}
                {t.price_label && <div className="pt-2 font-medium text-brand">{t.price_label}</div>}
              </dl>
            </div>

            <form
              onSubmit={form.handleSubmit((d) => mutation.mutate(d))}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="font-display text-lg text-brand">Register your interest</h3>
              <p className="mt-1 text-xs text-muted-foreground">We'll follow up with confirmation and payment instructions.</p>
              <div className="mt-4 space-y-3">
                <Field label="Full name" error={form.formState.errors.full_name?.message}>
                  <input {...form.register("full_name")} className="input-field" />
                </Field>
                <Field label="Email" error={form.formState.errors.email?.message}>
                  <input type="email" {...form.register("email")} className="input-field" />
                </Field>
                <Field label="Phone" error={form.formState.errors.phone?.message}>
                  <input {...form.register("phone")} className="input-field" />
                </Field>
                <Field label="Company"><input {...form.register("company")} className="input-field" /></Field>
                <Field label="Position"><input {...form.register("position")} className="input-field" /></Field>
              </div>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground disabled:opacity-60"
              >
                {mutation.isPending ? "Submitting…" : "Submit registration"}
              </button>
            </form>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-foreground/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

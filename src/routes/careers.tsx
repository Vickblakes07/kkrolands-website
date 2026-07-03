import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader, Section } from "@/components/section";
import { listVacancies, submitApplication } from "@/lib/content.functions";
import { MapPin, Briefcase, Building } from "lucide-react";

const qo = queryOptions({ queryKey: ["vacancies"], queryFn: () => listVacancies() });

export const Route = createFileRoute("/careers")({
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  head: () => ({
    meta: [
      { title: "Careers — KkROLANDs Limited" },
      { name: "description", content: "Join a team of engineers shaping resilient structures and infrastructure." },
      { property: "og:title", content: "Careers — KkROLANDs Limited" },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: CareersPage,
});

const schema = z.object({
  full_name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6),
  cover_letter: z.string().trim().max(4000).optional(),
  cv_url: z.string().trim().url("Please provide a link to your CV").optional().or(z.literal("")),
});

function CareersPage() {
  const { data } = useSuspenseQuery(qo);
  const [selectedVacancy, setSelectedVacancy] = useState<string | null>(null);
  const submit = useServerFn(submitApplication);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: (d: z.infer<typeof schema>) => submit({ data: { ...d, vacancy_id: selectedVacancy || null } }),
    onSuccess: () => {
      toast.success("Application submitted. Thank you!");
      form.reset();
      setSelectedVacancy(null);
    },
    onError: (e: any) => toast.error(e.message ?? "Something went wrong"),
  });

  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Build a career worth engineering."
        intro="We're always looking for chartered and aspiring engineers who share our commitment to safety, integrity and technical excellence."
      />
      <Section eyebrow="Open roles" title="Current vacancies.">
        {data.length === 0 ? (
          <p className="text-muted-foreground">No open vacancies right now — send us a general application below.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {data.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVacancy(v.id)}
                className={`text-left rounded-xl border p-6 transition ${
                  selectedVacancy === v.id ? "border-brand shadow-lg" : "border-border hover:border-brand"
                } bg-card`}
              >
                <h3 className="font-display text-xl text-brand">{v.title}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  {v.department && <span className="inline-flex items-center gap-1"><Building size={12} />{v.department}</span>}
                  {v.location && <span className="inline-flex items-center gap-1"><MapPin size={12} />{v.location}</span>}
                  {v.type && <span className="inline-flex items-center gap-1"><Briefcase size={12} />{v.type}</span>}
                </div>
                <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{v.description}</p>
              </button>
            ))}
          </div>
        )}
      </Section>

      <Section eyebrow="Apply" title="Send us your application.">
        <form onSubmit={form.handleSubmit((d) => mutation.mutate(d))} className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-8">
          {selectedVacancy && (
            <p className="mb-4 rounded-md bg-secondary p-3 text-sm text-brand">
              Applying for: <b>{data.find((v) => v.id === selectedVacancy)?.title}</b>
              <button type="button" onClick={() => setSelectedVacancy(null)} className="ml-2 underline">Clear</button>
            </p>
          )}
          <div className="grid gap-4">
            <Field label="Full name" error={form.formState.errors.full_name?.message}>
              <input {...form.register("full_name")} className="input-field" />
            </Field>
            <Field label="Email" error={form.formState.errors.email?.message}>
              <input type="email" {...form.register("email")} className="input-field" />
            </Field>
            <Field label="Phone" error={form.formState.errors.phone?.message}>
              <input {...form.register("phone")} className="input-field" />
            </Field>
            <Field label="CV link (Google Drive / Dropbox)" error={form.formState.errors.cv_url?.message}>
              <input placeholder="https://..." {...form.register("cv_url")} className="input-field" />
            </Field>
            <Field label="Cover note (optional)">
              <textarea rows={5} {...form.register("cover_letter")} className="input-field" />
            </Field>
          </div>
          <button type="submit" disabled={mutation.isPending} className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-brand-foreground disabled:opacity-60">
            {mutation.isPending ? "Submitting…" : "Submit application"}
          </button>
        </form>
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

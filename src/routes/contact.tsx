import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader, Section } from "@/components/section";
import { COMPANY } from "@/lib/site";
import { submitContact } from "@/lib/content.functions";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — KkROLANDs Limited" },
      { name: "description", content: "Get in touch with KkROLANDs Limited — offices in Lagos, Abuja and Port Harcourt." },
      { property: "og:title", content: "Contact — KkROLANDs Limited" },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, "Please tell us a bit more"),
});

function ContactPage() {
  const submitFn = useServerFn(submitContact);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: (d: z.infer<typeof schema>) => submitFn({ data: d }),
    onSuccess: () => {
      toast.success("Message sent. We'll get back to you shortly.");
      form.reset();
    },
    onError: (e: any) => toast.error(e.message ?? "Something went wrong"),
  });

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about your project."
        intro="Reach out to any of our offices or send us a message. We respond within one business day."
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <form onSubmit={form.handleSubmit((d) => mutation.mutate(d))} className="rounded-xl border border-border bg-card p-8">
              <h2 className="font-display text-2xl text-brand">Send us a message</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Field label="Full name" error={form.formState.errors.name?.message}>
                  <input {...form.register("name")} className="input-field" />
                </Field>
                <Field label="Email" error={form.formState.errors.email?.message}>
                  <input type="email" {...form.register("email")} className="input-field" />
                </Field>
                <Field label="Phone"><input {...form.register("phone")} className="input-field" /></Field>
                <Field label="Subject"><input {...form.register("subject")} className="input-field" /></Field>
                <div className="md:col-span-2">
                  <Field label="Message" error={form.formState.errors.message?.message}>
                    <textarea rows={6} {...form.register("message")} className="input-field" />
                  </Field>
                </div>
              </div>
              <button type="submit" disabled={mutation.isPending} className="mt-6 inline-flex items-center justify-center rounded-md bg-brand px-6 py-2.5 text-sm font-medium text-brand-foreground disabled:opacity-60">
                {mutation.isPending ? "Sending…" : "Send message"}
              </button>
            </form>
          </div>
          <aside className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg text-brand">Direct contact</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center gap-2 text-foreground/80"><Mail size={14} className="text-brand" /><a href={`mailto:${COMPANY.email}`} className="hover:underline">{COMPANY.email}</a></li>
                <li className="flex items-center gap-2 text-foreground/80"><Phone size={14} className="text-brand" /><a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:underline">{COMPANY.phone}</a></li>
                <li>
                  <a href={`https://wa.me/${COMPANY.whatsapp}`} className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground">
                    <MessageCircle size={14} /> Chat on WhatsApp
                  </a>
                </li>
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg text-brand">Offices</h3>
              <ul className="mt-4 space-y-4 text-sm text-muted-foreground">
                {COMPANY.offices.map((o) => (
                  <li key={o.city}>
                    <p className="flex items-center gap-2 font-medium text-foreground"><MapPin size={14} className="text-brand" />{o.city}</p>
                    <p className="ml-6">{o.line}, {o.country}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
      <Section eyebrow="Find us" title="Lagos headquarters.">
        <div className="aspect-video overflow-hidden rounded-xl border border-border">
          <iframe
            title="KkROLANDs office location"
            src="https://www.google.com/maps?q=Lekki+Phase+1+Lagos&output=embed"
            className="h-full w-full border-0"
            loading="lazy"
          />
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

# KkROLANDs Limited — Build Plan

A premium engineering-consultancy website with a public marketing site, a Training Academy with registrations, an Insights blog, Careers, Contact, and a protected Admin Dashboard.

## Stack note (important)

Your brief asks for **React Router + Vite** with a downloadable-ZIP + `npm run dev` workflow. This Lovable project is scaffolded on **TanStack Start (Vite + React 19 + TS + Tailwind v4 + shadcn/ui)**, and the backend is **Lovable Cloud (managed Supabase)** — same Postgres/Auth/Storage as Supabase, no external account needed.

I'll build on the existing TanStack Start scaffold rather than tear it down. It:

- Still exports as a normal Vite project (`npm install` / `npm run dev`, ZIP-friendly, opens in VS Code).
- Deploys cleanly (Vercel/Cloudflare/Netlify) with SSR + SEO baked in — better than plain React Router for the meta/OG/sitemap requirements you listed.
- Uses file-based routing under `src/routes/` instead of a `<Routes>` table; same mental model, less boilerplate.

If you specifically need plain React Router DOM (no SSR), say the word and I'll swap the router — it will cost SEO quality.

## Design direction

- White background, **navy blue** primary, **steel gray** accents, subtle blueprint/technical motifs.
- Serif display headline font (editorial/engineering feel) + clean grotesk for body.
- Framer Motion for section reveals and hero transitions.
- Large engineering hero imagery (AI-generated: steel structures, bridges, site supervision).
- Semantic design tokens in `src/styles.css` (oklch) — no ad-hoc colors in components.

## Pages / routes

Public (SSR, each with unique `head()` meta + OG):
- `/` Home — hero, intro, services grid, featured projects, stats, why-us, academy preview, leadership, testimonials, latest insights, contact CTA
- `/about` — overview, vision, mission, philosophy, approach, leadership, certifications
- `/services` — grid of 8 services
- `/services/$slug` — dedicated page per service
- `/projects` — filter by category + search + gallery
- `/projects/$slug` — detail w/ gallery
- `/training` — upcoming trainings, brochure downloads
- `/training/$slug` — detail + registration form
- `/insights` — blog list
- `/insights/$slug` — article
- `/careers` — vacancies + application form
- `/contact` — form, WhatsApp, offices, Google Map embed
- `/auth` — admin/staff login (email+password)

Protected (`_authenticated/admin/...`, gated by role):
- `/admin` overview — totals, upcoming trainings, recent registrations
- `/admin/trainings` — CRUD + publish/archive
- `/admin/registrations` — search/filter, attendance toggle, CSV export
- `/admin/projects` — CRUD + image management
- `/admin/insights` — CRUD blog posts
- `/admin/messages` — contact messages
- `/admin/careers` — vacancies + applications

## Database (Lovable Cloud migration)

Tables with RLS + GRANTs:
- `profiles` (id → auth.users, full_name, avatar_url)
- `user_roles` (id, user_id, role enum: admin/staff) + `has_role()` SECURITY DEFINER fn
- `projects` (slug, name, location, year, client, services[], description, category, cover_image, published)
- `project_images` (project_id, url, caption, sort)
- `trainings` (slug, title, summary, description, start_date, end_date, location, price_label, brochure_url, status: draft/published/archived)
- `training_registrations` (training_id, full_name, email, phone, company, position, attended)
- `blog_posts` (slug, title, excerpt, body, cover_image, author_id, published_at, status)
- `team_members` (name, role, bio, photo_url, sort)
- `downloads` (title, file_url, category)
- `contact_messages` (name, email, phone, subject, message, read)
- `vacancies` (slug, title, department, location, type, description, status)
- `job_applications` (vacancy_id, full_name, email, phone, cv_url, cover_letter)

RLS: public SELECT on published rows only; INSERT open for `contact_messages`, `training_registrations`, `job_applications`; all writes to content tables gated by `has_role(auth.uid(),'admin' | 'staff')`.

Storage buckets: `project-images`, `training-brochures`, `blog-covers`, `team-photos`, `applications` (private).

## Server layer

- Public reads (projects/trainings/insights) via public read-only server functions using publishable-key client.
- Form submissions (`contact`, `training_registrations`, `job_applications`) via server functions with Zod validation.
- Admin CRUD via `requireSupabaseAuth`-gated server functions that check `has_role`.
- Sitemap route enumerates static routes + published projects/trainings/posts.

## SEO & polish

- Per-route `head()` with title, description, og:*, twitter:*.
- JSON-LD Organization on root; Article on posts; Service on service pages.
- `robots.txt`, `sitemap.xml`, semantic HTML, alt text, lazy images, responsive across breakpoints.
- Accessibility: color contrast, focus rings, keyboard nav, aria labels.

## Scope note

This is a very large build (~50+ route/component files, ~12 tables, admin CRUD across 6 resources). I'll ship it in one pass but the first version will:

- Seed with realistic placeholder content you can edit from the admin dashboard.
- Include only the essential admin CRUD flows listed above (no bulk import, no rich WYSIWYG — plain markdown body for posts).
- Google Maps via iframe embed (no API key needed) unless you want the JS API.

If you'd rather stage it (e.g. public site first, then admin), tell me and I'll split.

## Admin bootstrap

I'll create the first admin account by asking you for an email after the schema is in — it needs to be a real address you can sign in with. All later admin/staff invites happen from `/admin`.

Approve and I'll start with the design system + schema, then build outward.

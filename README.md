# KkROLANDs Limited — Website

Premium enterprise website for KkROLANDs Limited: structural engineering, infrastructure consulting, project management and construction supervision.

## Stack

- **TanStack Start** (Vite + React 19 + TypeScript) — file-based routing with SSR
- **Tailwind CSS v4** + **shadcn/ui** primitives
- **Framer Motion** for animation
- **Lovable Cloud (Supabase)** — Postgres, Auth, Storage (managed)
- **TanStack Query** for data fetching
- **React Hook Form + Zod** for validated forms

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:8080

## Environment variables

The project uses Lovable Cloud (managed Supabase). The following env vars are pre-populated in `.env`:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_URL=...
SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_PROJECT_ID=...
```

Never commit real secrets. `SUPABASE_SERVICE_ROLE_KEY` is available server-side only when running on Lovable infrastructure.

## Project structure

```
src/
├── assets/                 # Static images (imported)
├── components/
│   ├── site-header.tsx
│   ├── site-footer.tsx
│   ├── section.tsx
│   └── ui/                 # shadcn primitives
├── integrations/supabase/  # generated — do not edit
├── lib/
│   ├── site.ts             # Company data, services, testimonials
│   ├── content.functions.ts # Public read + form server functions
│   ├── admin.functions.ts   # Admin CRUD (requires staff role)
│   ├── supabase-public.server.ts
│   └── utils.ts
├── routes/                 # File-based routing
│   ├── __root.tsx          # Root layout
│   ├── index.tsx           # / (Home)
│   ├── about.tsx           # /about
│   ├── services.tsx        # /services layout
│   ├── services.index.tsx  # /services list
│   ├── services.$slug.tsx  # /services/:slug
│   ├── projects.*          # /projects, /projects/:slug
│   ├── training.*          # /training, /training/:slug
│   ├── insights.*          # /insights, /insights/:slug
│   ├── careers.tsx         # /careers
│   ├── contact.tsx         # /contact
│   ├── auth.tsx            # /auth (staff sign in)
│   ├── _authenticated.tsx  # protected layout
│   └── _authenticated.admin.*  # /admin dashboard
└── styles.css              # Tailwind theme + design tokens
```

## Admin access

1. Visit `/auth` and create an account.
2. Have an existing admin insert your role in Lovable Cloud:
   ```sql
   INSERT INTO public.user_roles (user_id, role) VALUES ('<your-uuid>', 'admin');
   ```
3. Sign in and go to `/admin`.

## Deployment

Works out of the box on Vercel, Cloudflare Pages and Netlify. `npm run build` produces the SSR bundle. Set the same environment variables in your host.

## Database

Schema is defined via Lovable Cloud migrations. Tables: `profiles`, `user_roles`, `projects`, `project_images`, `trainings`, `training_registrations`, `blog_posts`, `team_members`, `downloads`, `contact_messages`, `vacancies`, `job_applications`. RLS is enabled on every table.

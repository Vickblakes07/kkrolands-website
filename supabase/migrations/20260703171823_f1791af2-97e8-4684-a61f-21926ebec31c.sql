
-- =================== ROLES ===================
create type public.app_role as enum ('admin', 'staff');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','staff'))
$$;

create policy "Users see own roles" on public.user_roles for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "Admins manage roles" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- =================== PROFILES ===================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Profiles public read" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- =================== TIMESTAMP HELPER ===================
create or replace function public.tg_touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

-- =================== PROJECTS ===================
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  location text,
  year int,
  client text,
  services text[] default '{}',
  description text,
  cover_image text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "Public reads published projects" on public.projects for select
  using (published = true or public.is_staff(auth.uid()));
create policy "Staff manage projects" on public.projects for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create trigger projects_touch before update on public.projects
  for each row execute function public.tg_touch_updated_at();

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  url text not null,
  caption text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.project_images to anon, authenticated;
grant insert, update, delete on public.project_images to authenticated;
grant all on public.project_images to service_role;
alter table public.project_images enable row level security;
create policy "Public reads project images" on public.project_images for select using (true);
create policy "Staff manage project images" on public.project_images for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- =================== TRAININGS ===================
create type public.training_status as enum ('draft','published','archived');

create table public.trainings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text,
  description text,
  start_date date,
  end_date date,
  location text,
  price_label text,
  brochure_url text,
  cover_image text,
  status training_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.trainings to anon, authenticated;
grant insert, update, delete on public.trainings to authenticated;
grant all on public.trainings to service_role;
alter table public.trainings enable row level security;
create policy "Public reads published trainings" on public.trainings for select
  using (status = 'published' or public.is_staff(auth.uid()));
create policy "Staff manage trainings" on public.trainings for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create trigger trainings_touch before update on public.trainings
  for each row execute function public.tg_touch_updated_at();

create table public.training_registrations (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null,
  company text,
  position text,
  attended boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
grant insert on public.training_registrations to anon, authenticated;
grant select, update, delete on public.training_registrations to authenticated;
grant all on public.training_registrations to service_role;
alter table public.training_registrations enable row level security;
create policy "Anyone can register" on public.training_registrations for insert
  with check (true);
create policy "Staff view registrations" on public.training_registrations for select to authenticated
  using (public.is_staff(auth.uid()));
create policy "Staff update registrations" on public.training_registrations for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "Staff delete registrations" on public.training_registrations for delete to authenticated
  using (public.is_staff(auth.uid()));

-- =================== BLOG POSTS ===================
create type public.post_status as enum ('draft','published','archived');

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  body text,
  cover_image text,
  category text,
  author_id uuid references auth.users(id) on delete set null,
  status post_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;
alter table public.blog_posts enable row level security;
create policy "Public reads published posts" on public.blog_posts for select
  using (status = 'published' or public.is_staff(auth.uid()));
create policy "Staff manage posts" on public.blog_posts for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create trigger posts_touch before update on public.blog_posts
  for each row execute function public.tg_touch_updated_at();

-- =================== TEAM ===================
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text,
  photo_url text,
  sort int not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;
grant all on public.team_members to service_role;
alter table public.team_members enable row level security;
create policy "Public reads team" on public.team_members for select using (true);
create policy "Staff manage team" on public.team_members for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- =================== DOWNLOADS ===================
create table public.downloads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  file_url text not null,
  created_at timestamptz not null default now()
);
grant select on public.downloads to anon, authenticated;
grant insert, update, delete on public.downloads to authenticated;
grant all on public.downloads to service_role;
alter table public.downloads enable row level security;
create policy "Public reads downloads" on public.downloads for select using (true);
create policy "Staff manage downloads" on public.downloads for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- =================== CONTACT MESSAGES ===================
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Anyone can submit contact" on public.contact_messages for insert with check (true);
create policy "Staff read messages" on public.contact_messages for select to authenticated
  using (public.is_staff(auth.uid()));
create policy "Staff update messages" on public.contact_messages for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "Staff delete messages" on public.contact_messages for delete to authenticated
  using (public.is_staff(auth.uid()));

-- =================== VACANCIES ===================
create type public.vacancy_status as enum ('open','closed');

create table public.vacancies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  department text,
  location text,
  type text,
  description text,
  status vacancy_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.vacancies to anon, authenticated;
grant insert, update, delete on public.vacancies to authenticated;
grant all on public.vacancies to service_role;
alter table public.vacancies enable row level security;
create policy "Public reads open vacancies" on public.vacancies for select
  using (status = 'open' or public.is_staff(auth.uid()));
create policy "Staff manage vacancies" on public.vacancies for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid references public.vacancies(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text not null,
  cover_letter text,
  cv_url text,
  created_at timestamptz not null default now()
);
grant insert on public.job_applications to anon, authenticated;
grant select, update, delete on public.job_applications to authenticated;
grant all on public.job_applications to service_role;
alter table public.job_applications enable row level security;
create policy "Anyone can apply" on public.job_applications for insert with check (true);
create policy "Staff view applications" on public.job_applications for select to authenticated
  using (public.is_staff(auth.uid()));
create policy "Staff manage applications" on public.job_applications for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- =================== SEED CONTENT ===================
insert into public.projects (slug, name, category, location, year, client, services, description, cover_image, featured, published) values
('lekki-office-tower','Lekki Office Tower','Commercial','Lagos, Nigeria',2024,'Confidential','{Structural Engineering Design,BIM Coordination,Construction Supervision}','A 22-storey Grade-A office tower featuring composite steel-concrete framing designed to withstand seismic and wind loads while enabling column-free office floors.','https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1600',true,true),
('abuja-flyover','Abuja Interchange Flyover','Infrastructure','Abuja, Nigeria',2023,'Federal Ministry of Works','{Infrastructure Engineering,Project Management,Value Engineering}','Design and supervision of a four-arm grade-separated interchange delivering 40% reduction in peak-hour delay across a major corridor.','https://images.unsplash.com/photo-1473073098100-1ac0e34e0863?w=1600',true,true),
('portharcourt-refinery-audit','Port Harcourt Refinery Integrity Audit','Industrial','Port Harcourt, Nigeria',2024,'Confidential Operator','{Structural Integrity Assessment,Value Engineering}','Comprehensive non-destructive integrity assessment of process structures, pipe racks and support systems across a live refinery site.','https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600',true,true),
('kano-industrial-park','Kano Industrial Park','Industrial','Kano, Nigeria',2022,'Kano Investment Board','{Steel Structure Design,Project Management,Construction Supervision}','Master-planned 65-hectare industrial park with pre-engineered steel warehousing, utility corridors and internal road network.','https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600',false,true);

insert into public.trainings (slug, title, summary, description, start_date, end_date, location, price_label, cover_image, status) values
('structural-integrity-2025','Structural Integrity Assessment Masterclass','Five-day intensive on NDT, condition rating, and remaining-life analysis for engineers and asset managers.','A practical workshop covering visual inspection, ultrasonic and rebound testing, load-rating methodologies, and case-based reporting. Includes site visit and reporting templates.','2025-04-14','2025-04-18','Lagos, Nigeria','₦450,000','https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1600','published'),
('bim-coordination-2025','BIM Coordination for Structural Engineers','Hands-on training on federated modelling, clash detection and ISO 19650 information management.','Delegates learn to plan, coordinate and deliver BIM projects with Revit, Navisworks and cloud CDEs. Includes real project datasets.','2025-05-19','2025-05-23','Abuja, Nigeria','₦380,000','https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1600','published'),
('project-management-fund','Fundamentals of Construction Project Management','Three-day essentials programme aligned to PMI and CIOB best practice.','Scope, schedule, cost, risk and stakeholder management with construction-focused case studies and templates.','2025-06-10','2025-06-12','Lagos, Nigeria','₦220,000','https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1600','published');

insert into public.blog_posts (slug, title, excerpt, body, cover_image, category, status, published_at) values
('designing-for-resilience','Designing for Resilience in African Cities','How performance-based structural design is reshaping how we build for rapidly urbanising African megacities.','Resilience is no longer optional. In this article we explore how KkROLANDs applies performance-based seismic and wind design to deliver safer, longer-life structures across the continent.','https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600','Insight','published',now()),
('value-engineering-guide','A Practical Guide to Value Engineering on Infrastructure Projects','Cutting cost without cutting corners: our proven framework for VE on live infrastructure schemes.','Value engineering, when done right, saves projects. We walk through our five-phase VE workflow and share a case study from a recent flyover programme.','https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1600','Case Study','published',now()),
('bim-iso19650','ISO 19650 In Practice: Lessons From the Field','Real-world lessons from delivering ISO 19650-compliant BIM on multi-disciplinary projects.','Standards read well on paper. Delivery is where they earn their keep. Here is what we have learned running federated BIM programmes end to end.','https://images.unsplash.com/photo-1580983561371-7f4b242d8ec0?w=1600','Technical','published',now());

insert into public.team_members (name, role, bio, photo_url, sort, featured) values
('Engr. Kolawole Roland','Managing Director / Principal Engineer','Chartered structural engineer with over 20 years of experience across commercial, infrastructure and industrial projects in West Africa.','https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800',1,true),
('Engr. Amina Bello','Head of Infrastructure Engineering','Leads the infrastructure practice with deep expertise in bridges, highways and transport structures.','https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800',2,true),
('Engr. Tunde Adebayo','Head of Project Management','PMP and PRINCE2 certified programme manager delivering complex multi-stakeholder construction programmes.','https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800',3,true),
('Arc. Ngozi Okafor','Head of BIM & Digital Delivery','Champions ISO 19650 implementation and digital delivery across the practice.','https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800',4,true);

insert into public.vacancies (slug, title, department, location, type, description, status) values
('senior-structural-engineer','Senior Structural Engineer','Structural Engineering','Lagos, Nigeria','Full-time','We are seeking a chartered senior structural engineer with 8+ years of design experience in reinforced concrete and structural steel.','open'),
('bim-coordinator','BIM Coordinator','Digital Delivery','Abuja, Nigeria','Full-time','Coordinate federated BIM models across disciplines and manage the CDE on live projects.','open'),
('site-supervisor','Construction Site Supervisor','Construction Supervision','Port Harcourt, Nigeria','Contract','Supervise construction activities on refinery integrity and infrastructure projects.','open');

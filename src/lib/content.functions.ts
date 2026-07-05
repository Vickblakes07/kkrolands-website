import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// ---------- Public reads ----------
export const listProjects = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSupabase } = await import("./supabase-public.server");
  const supabase = getPublicSupabase();
  const { data, error } = await supabase
    .from("projects")
    .select("id,slug,name,category,location,year,client,services,description,cover_image,featured")
    .eq("published", true)
    .order("year", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getProject = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { data: project, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!project) return null;
    const { data: images } = await supabase
      .from("project_images")
      .select("id,url,caption,sort")
      .eq("project_id", project.id)
      .order("sort", { ascending: true });
    return { ...project, images: images ?? [] };
  });

export const listTrainings = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSupabase } = await import("./supabase-public.server");
  const supabase = getPublicSupabase();
  const { data, error } = await supabase
    .from("trainings")
    .select("id,slug,title,summary,start_date,end_date,location,price_label,cover_image")
    .eq("status", "published")
    .order("start_date", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getTraining = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { data: t, error } = await supabase
      .from("trainings")
      .select("*")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return t;
  });

export const listPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSupabase } = await import("./supabase-public.server");
  const supabase = getPublicSupabase();
  const { data, error } = await supabase
    .from("blog_posts")
    .select("id,slug,title,excerpt,cover_image,category,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { data: post, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return post;
  });

export const listTeam = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSupabase } = await import("./supabase-public.server");
  const supabase = getPublicSupabase();
  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .order("sort", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listVacancies = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSupabase } = await import("./supabase-public.server");
  const supabase = getPublicSupabase();
  const { data, error } = await supabase
    .from("vacancies")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

// ---------- Public writes ----------
const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(4000),
});

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { error } = await supabase.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      subject: data.subject || null,
      message: data.message,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const registrationSchema = z.object({
  training_id: z.string().uuid(),
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(6).max(40),
  company: z.string().trim().max(200).optional().or(z.literal("")),
  position: z.string().trim().max(200).optional().or(z.literal("")),
});

export const submitRegistration = createServerFn({ method: "POST" })
  .inputValidator((d) => registrationSchema.parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { error } = await supabase.from("training_registrations").insert({
      training_id: data.training_id,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      company: data.company || null,
      position: data.position || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const applicationSchema = z.object({
  vacancy_id: z.string().uuid().optional().nullable(),
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(6).max(40),
  cover_letter: z.string().trim().max(4000).optional().or(z.literal("")),
  cv_url: z.string().trim().url().max(500).optional().or(z.literal("")),
});

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => applicationSchema.parse(d))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    const { error } = await supabase.from("job_applications").insert({
      vacancy_id: data.vacancy_id ?? null,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      cover_letter: data.cover_letter || null,
      cv_url: data.cv_url || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listDownloads = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ training_id: z.string().uuid().optional() }).parse(d ?? {}))
  .handler(async ({ data }) => {
    const { getPublicSupabase } = await import("./supabase-public.server");
    const supabase = getPublicSupabase();
    let q = supabase
      .from("downloads")
      .select("id,title,category,description,file_url,file_name,file_size,training_id,created_at")
      .order("created_at", { ascending: false });
    if (data.training_id) q = q.eq("training_id", data.training_id);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

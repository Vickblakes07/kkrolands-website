import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// All admin server fns require an authenticated user with staff/admin role.
async function assertStaff(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("is_staff", { _user_id: userId });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: staff role required");
}

const uploadIntentInput = z.object({
  bucket: z.enum(["media", "resources"]),
  fileName: z.string().trim().min(1).max(240),
  fileSize: z.number().int().min(1).max(20 * 1024 * 1024),
});

export const createStorageUploadIntent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => uploadIntentInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const rawExt = data.fileName.split(".").pop() ?? "bin";
    const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const key = `${crypto.randomUUID()}.${ext}`;

    const { data: signed, error } = await context.supabase.storage
      .from(data.bucket)
      .createSignedUploadUrl(key);
    if (error) throw new Error(error.message);

    // signed.path is the exact path the upload token accepts.
    const uploadPath = signed.path ?? key;
    return {
      key: uploadPath,
      token: signed.token,
      signedUploadUrl: signed.signedUrl,
      storagePath: `${data.bucket}/${uploadPath}`,
    };
  });

export const createStorageSignedUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        bucket: z.enum(["media", "resources"]),
        key: z.string().trim().min(1).max(500),
        expiresIn: z.number().int().min(60).max(60 * 60 * 24 * 365).optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { data: signed, error } = await context.supabase.storage
      .from(data.bucket)
      .createSignedUrl(data.key, data.expiresIn ?? 60 * 60 * 24 * 365);
    if (error) throw new Error(error.message);
    return { signedUrl: signed.signedUrl };
  });

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const supabase = context.supabase;
    const [tr, reg, upcoming, recent, msgs, apps] = await Promise.all([
      supabase.from("trainings").select("id", { count: "exact", head: true }),
      supabase.from("training_registrations").select("id", { count: "exact", head: true }),
      supabase
        .from("trainings")
        .select("id,title,slug,start_date,location,status")
        .eq("status", "published")
        .gte("start_date", new Date().toISOString().slice(0, 10))
        .order("start_date")
        .limit(5),
      supabase
        .from("training_registrations")
        .select("id,full_name,email,company,created_at,training_id,attended")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("read", false),
      supabase.from("job_applications").select("id", { count: "exact", head: true }),
    ]);
    return {
      totals: {
        trainings: tr.count ?? 0,
        registrations: reg.count ?? 0,
        unreadMessages: msgs.count ?? 0,
        applications: apps.count ?? 0,
      },
      upcomingTrainings: upcoming.data ?? [],
      recentRegistrations: recent.data ?? [],
    };
  });

export const adminListTrainings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("trainings")
      .select("*")
      .order("start_date", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const trainingInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/, "lowercase, numbers and dashes only"),
  title: z.string().trim().min(2).max(200),
  summary: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(10000).optional().nullable(),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  location: z.string().trim().max(200).optional().nullable(),
  price_label: z.string().trim().max(60).optional().nullable(),
  brochure_url: z.string().trim().max(500).optional().nullable(),
  cover_image: z.string().trim().max(500).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]),
});

export const upsertTraining = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => trainingInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { id, ...rest } = data;
    const payload = { ...rest };
    const { error } = id
      ? await context.supabase.from("trainings").update(payload).eq("id", id)
      : await context.supabase.from("trainings").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTraining = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { error } = await context.supabase.from("trainings").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("training_registrations")
      .select("*, trainings(title,slug)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const markAttendance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), attended: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("training_registrations")
      .update({ attended: data.attended })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const markMessageRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), read: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("contact_messages")
      .update({ read: data.read })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("projects")
      .select("*")
      .order("year", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const projectInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  location: z.string().trim().max(200).optional().nullable(),
  year: z.number().int().min(1900).max(2100).optional().nullable(),
  client: z.string().trim().max(200).optional().nullable(),
  services: z.array(z.string()).optional().default([]),
  description: z.string().trim().max(10000).optional().nullable(),
  cover_image: z.string().trim().max(500).optional().nullable(),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
});

export const upsertProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => projectInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { id, ...rest } = data;
    const { error } = id
      ? await context.supabase.from("projects").update(rest).eq("id", id)
      : await context.supabase.from("projects").insert(rest);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const postInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().max(500).optional().nullable(),
  body: z.string().trim().max(50000).optional().nullable(),
  cover_image: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]),
});

export const upsertPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => postInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { id, ...rest } = data;
    const payload: any = { ...rest };
    if (rest.status === "published") payload.published_at = new Date().toISOString();
    const { error } = id
      ? await context.supabase.from("blog_posts").update(payload).eq("id", id)
      : await context.supabase.from("blog_posts").insert({ ...payload, author_id: context.userId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { error } = await context.supabase.from("blog_posts").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const currentUserRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r: { role: string }) => r.role);
  });

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: users, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
    if (error) throw new Error(error.message);
    const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role");
    const rolesByUser = new Map<string, string[]>();
    (roles ?? []).forEach((r: any) => {
      const arr = rolesByUser.get(r.user_id) ?? [];
      arr.push(r.role);
      rolesByUser.set(r.user_id, arr);
    });
    return users.users.map((u) => ({
      id: u.id,
      email: u.email ?? "",
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at,
      roles: rolesByUser.get(u.id) ?? [],
    }));
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      userId: z.string().uuid(),
      role: z.enum(["admin", "staff"]),
      grant: z.boolean(),
    }).parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.grant) {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: data.userId, role: data.role });
      if (error && !error.message.toLowerCase().includes("duplicate")) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .eq("role", data.role);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

// ---------- Downloads / student materials ----------
export const adminListDownloads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("downloads")
      .select("*, trainings(title,slug)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const downloadInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  file_url: z.string().trim().url().max(1000),
  file_name: z.string().trim().max(300).optional().nullable(),
  file_size: z.number().int().nonnegative().optional().nullable(),
  storage_path: z.string().trim().max(500).optional().nullable(),
  training_id: z.string().uuid().optional().nullable(),
});

export const upsertDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => downloadInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const { id, ...rest } = data;
    const { error } = id
      ? await context.supabase.from("downloads").update(rest).eq("id", id)
      : await context.supabase.from("downloads").insert(rest);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertStaff(context.supabase, context.userId);
    const row = await context.supabase.from("downloads").select("storage_path").eq("id", data.id).maybeSingle();
    const { error } = await context.supabase.from("downloads").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    const path = row.data?.storage_path;
    if (path) {
      const bucket = path.startsWith("resources/") ? "resources" : "media";
      const key = path.replace(/^(resources|media)\//, "");
      await context.supabase.storage.from(bucket).remove([key]).catch(() => {});
    }
    return { ok: true };
  });

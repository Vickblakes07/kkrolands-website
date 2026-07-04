import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff sign in — KkROLANDs" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in");
        navigate({ to: "/admin", replace: true });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });
        if (error) throw error;
        toast.success("Account created. Ask an admin to grant you access.");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
        <Link to="/" className="text-xs uppercase tracking-widest text-brand">← KkROLANDs</Link>
        <h1 className="mt-4 font-display text-3xl text-brand">
          {mode === "signin" ? "Staff sign in" : "Create account"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signin"
            ? "Enter your credentials to access the admin dashboard."
            : "After signup, an admin will grant you access."}
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <label className="block text-sm">
              <span className="mb-1 block text-foreground/80">Full name</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            </label>
          )}
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/80">Email</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/80">Password</span>
            <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
          </label>
          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-brand-foreground disabled:opacity-60">
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
        {mode === "signin" && (
          <Link to="/forgot-password" className="mt-4 block text-center text-xs text-muted-foreground hover:text-brand">
            Forgot password?
          </Link>
        )}
        <button
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-2 w-full text-center text-xs text-muted-foreground hover:text-brand"
        >
          {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}

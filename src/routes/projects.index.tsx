import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/section";
import { listProjects } from "@/lib/content.functions";
import { Search } from "lucide-react";

const projectsQO = queryOptions({ queryKey: ["projects"], queryFn: () => listProjects() });

export const Route = createFileRoute("/projects/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQO),
  head: () => ({
    meta: [
      { title: "Projects — KkROLANDs Limited" },
      { name: "description", content: "Selected engineering projects across commercial, industrial and infrastructure sectors." },
      { property: "og:title", content: "Projects — KkROLANDs Limited" },
      { property: "og:url", content: "/projects" },
    ],
    links: [{ rel: "canonical", href: "/projects" }],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data } = useSuspenseQuery(projectsQO);
  const categories = useMemo(() => ["All", ...Array.from(new Set(data.map((p) => p.category)))], [data]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const filtered = data.filter((p) => {
    const inCat = cat === "All" || p.category === cat;
    const inQ = !q || `${p.name} ${p.location} ${p.client}`.toLowerCase().includes(q.toLowerCase());
    return inCat && inQ;
  });

  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="Projects that carry weight."
        intro="A selection of our recent commissions. Filter by sector or search to explore the portfolio."
      />
      <div className="container-page py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  cat === c
                    ? "border-brand bg-brand text-brand-foreground"
                    : "border-border bg-card text-foreground hover:border-brand"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects"
              className="w-64 rounded-full border border-border bg-card py-2 pl-9 pr-4 text-sm outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link
              key={p.id}
              to="/projects/$slug"
              params={{ slug: p.slug }}
              className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-brand hover:shadow-lg"
            >
              {p.cover_image && (
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img src={p.cover_image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
              )}
              <div className="p-6">
                <p className="text-xs uppercase tracking-widest text-steel">{p.category}</p>
                <h3 className="mt-2 font-display text-xl text-brand">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.location} · {p.year}</p>
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="mt-16 text-center text-muted-foreground">No projects match your filters.</p>
        )}
      </div>
    </>
  );
}

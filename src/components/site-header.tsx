import { Link } from "@tanstack/react-router";
import { COMPANY } from "@/lib/site";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/training", label: "Training" },
  { to: "/insights", label: "Insights" },
  { to: "/resources", label: "Resources" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-brand">
          <LogoMark />
          <span>{COMPANY.shortName}</span>
          <span className="hidden text-muted-foreground sm:inline">Limited</span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="text-sm text-foreground/80 transition-colors hover:text-brand data-[status=active]:text-brand data-[status=active]:font-medium"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/contact"
            className="hidden rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground shadow-sm transition hover:bg-brand-glow md:inline-flex"
          >
            Request consultation
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function LogoMark() {
  return (
    <span
      aria-hidden
      className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-brand text-brand-foreground"
    >
      <span className="font-display text-sm font-semibold">Kk</span>
    </span>
  );
}

function MobileMenu() {
  return (
    <details className="relative lg:hidden">
      <summary className="list-none rounded-md border border-border p-2 text-foreground/80 hover:text-brand">
        <span className="sr-only">Open menu</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </summary>
      <div className="absolute right-0 mt-2 w-64 rounded-lg border border-border bg-popover p-2 shadow-lg">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="block rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-accent hover:text-brand"
          >
            {item.label}
          </Link>
        ))}
        <Link
          to="/contact"
          className="mt-1 block rounded-md bg-brand px-3 py-2 text-center text-sm font-medium text-brand-foreground"
        >
          Request consultation
        </Link>
      </div>
    </details>
  );
}

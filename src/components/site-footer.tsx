import { Link } from "@tanstack/react-router";
import { COMPANY, SERVICES } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/50">
      <div className="container-page grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="eyebrow">KkROLANDs Limited</p>
          <h3 className="mt-3 font-display text-2xl leading-tight text-brand">
            Engineering confidence into every structure.
          </h3>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            Structural engineering, infrastructure, project management and construction supervision consultancy — delivering safety, performance and long-term value.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold text-foreground">Services</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {SERVICES.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link to="/services/$slug" params={{ slug: s.slug }} className="hover:text-brand">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold text-foreground">Reach us</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>{COMPANY.address.line1}</li>
            <li>{COMPANY.address.line2}</li>
            <li>
              <a href={`mailto:${COMPANY.email}`} className="hover:text-brand">{COMPANY.email}</a>
            </li>
            <li>
              <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-brand">{COMPANY.phone}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/careers" className="hover:text-brand">Careers</Link>
            <Link to="/contact" className="hover:text-brand">Contact</Link>
            <Link to="/auth" className="hover:text-brand">Staff login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

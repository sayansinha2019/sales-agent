import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Studio" },
  { to: "/outreach", label: "Outreach" },
  { to: "/specimens", label: "Specimens" },
  { to: "/method", label: "Method" },
  { to: "/seo", label: "SEO Agent" },
  { to: "/compare", label: "Compare" },
] as const;

export function SiteNav() {
  const { location } = useRouterState();
  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-serif text-2xl italic tracking-tight">
            Atelier
          </Link>
          <div className="hidden gap-6 text-sm font-medium text-muted-foreground md:flex">
            {links.map((l) => {
              const active = location.pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={cn(
                    "transition-colors hover:text-ink",
                    active && "text-ink",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground md:flex">
            <span className="size-1.5 rounded-full bg-stamp animate-pulse" />
            Gemini live
          </span>
          <Link
            to="/"
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper ring-1 ring-ink transition-transform hover:-translate-y-0.5"
          >
            New brief
          </Link>
        </div>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40 py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <h3 className="font-serif text-3xl">The Director's Desk.</h3>
          <p className="mt-4 max-w-[52ch] text-pretty text-muted-foreground">
            A workspace for turning product architecture into human stories.
            Editorial precision, channel by channel.
          </p>
        </div>
        <div>
          <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
            Studio
          </h4>
          <nav className="mt-5 flex flex-col gap-3 text-sm font-medium">
            <Link to="/" className="hover:text-stamp">Start a brief</Link>
            <Link to="/outreach" className="hover:text-stamp">OpenOutreach</Link>
            <Link to="/specimens" className="hover:text-stamp">Specimens</Link>
            <Link to="/method" className="hover:text-stamp">Method</Link>
            <Link to="/seo" className="hover:text-stamp">SEO Agent</Link>
            <Link to="/compare" className="hover:text-stamp">Comparer</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

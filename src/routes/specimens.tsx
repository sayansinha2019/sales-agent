import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ChevronDown, X } from "lucide-react";

import { SPECIMENS, type Specimen } from "@/lib/specimens.data";
import { OpenOutreachPanel } from "@/routes/outreach";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/specimens")({
  head: () => ({
    meta: [
      { title: "Specimens — Atelier" },
      {
        name: "description",
        content:
          "A gallery of agent-drafted campaigns: real product briefs translated into Instagram, LinkedIn, blog and ad copy.",
      },
    ],
    links: [{ rel: "canonical", href: "/specimens" }],
  }),
  component: SpecimensPage,
});

function SpecimensPage() {
  const [active, setActive] = useState<Specimen | null>(null);

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <header className="mb-16 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
              The archive
            </p>
            <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">
              Specimens from the <span className="italic text-stamp">studio floor</span>.
            </h1>
            <p className="mt-6 max-w-[58ch] text-pretty text-lg text-muted-foreground">
              Click any specimen to inspect the full multi-channel campaign — brief,
              Instagram, LinkedIn, blog, ads, and OpenOutreach config.
            </p>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {SPECIMENS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s)}
              className="group relative overflow-hidden rounded-2xl bg-card p-8 text-left shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-1 hover:ring-stamp/30"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
                  {s.edition}
                </p>
                <span className="stamp-chip rounded px-2 py-1 text-[10px] font-bold uppercase tracking-tight">
                  {s.sector}
                </span>
              </div>
              <h2 className="mt-4 font-serif text-3xl italic">{s.product}</h2>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
                {s.blurb}
              </p>
              <ul className="mt-6 space-y-1.5 font-serif text-base italic">
                {s.campaign.brief.pillars.map((p, i) => (
                  <li key={p} className="flex gap-3">
                    <span className="font-mono text-xs not-italic text-stamp">
                      0{i + 1}
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-6 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-stamp">
                Inspect campaign <ChevronDown className="size-3.5" />
              </p>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {active && (
            <SpecimenDetail specimen={active} onClose={() => setActive(null)} />
          )}
        </AnimatePresence>

        <div className="mt-16 flex items-center justify-between rounded-2xl bg-ink p-8 text-paper">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
              Your turn
            </p>
            <h3 className="mt-2 font-serif text-3xl italic">
              Hand the agent your product.
            </h3>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-stamp px-5 py-3 text-sm font-semibold uppercase tracking-widest text-paper"
          >
            Start a brief <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function SpecimenDetail({
  specimen,
  onClose,
}: {
  specimen: Specimen;
  onClose: () => void;
}) {
  const c = specimen.campaign;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm md:items-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-paper p-8 shadow-2xl ring-1 ring-black/10"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
              {specimen.edition} · {specimen.sector}
            </p>
            <h2 className="mt-2 font-serif text-4xl italic">{specimen.product}</h2>
            <p className="mt-2 italic text-muted-foreground">{c.brief.oneLiner}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-border p-2 text-muted-foreground hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-8 space-y-8">
          <Section title="Brief">
            <p className="text-sm">
              <strong>Audience:</strong> {c.brief.audience}
            </p>
            <p className="mt-2 text-sm">
              <strong>Tone:</strong> {c.brief.tone}
            </p>
          </Section>

          <Section title="Instagram">
            <div className="grid grid-cols-3 gap-2">
              {c.instagram.carousel.map((slide, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-stamp-soft p-3 text-sm"
                >
                  <p className="font-serif italic">{slide.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{slide.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm">{c.instagram.caption}</p>
          </Section>

          <Section title="LinkedIn">
            <p className="font-serif text-lg">{c.linkedin.hook}</p>
            <p className="mt-3 whitespace-pre-line text-sm">{c.linkedin.post}</p>
            <p className="mt-3 text-sm font-medium text-stamp">{c.linkedin.cta}</p>
          </Section>

          <Section title="Blog">
            <p className="font-serif text-2xl italic">{c.blog.title}</p>
            <p className="text-muted-foreground">{c.blog.subtitle}</p>
            <p className="mt-3 text-sm">{c.blog.intro}</p>
          </Section>

          <OpenOutreachPanel
            openOutreach={c.openOutreach}
            productName={c.brief.productName}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("border-t border-border pt-6")}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

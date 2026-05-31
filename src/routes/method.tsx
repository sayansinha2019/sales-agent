import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkle,
  Layers,
  Send,
  Search,
  GitCompare,
  Radio,
  ArrowUpRight,
} from "lucide-react";

import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/method")({
  head: () => ({
    meta: [
      { title: "Method — Atelier" },
      {
        name: "description",
        content:
          "How the agent reads your product, finds the brief, and drafts a continuous multi-channel campaign.",
      },
    ],
    links: [{ rel: "canonical", href: "/method" }],
  }),
  component: MethodPage,
});

const steps = [
  {
    no: "01",
    title: "Ingest the source.",
    body: "URL scrape or PDF text extraction — no abstraction layer. The agent reads what your product actually says about itself.",
    icon: FileText,
    href: "/",
    cta: "Try in Studio",
  },
  {
    no: "02",
    title: "Map the product DNA.",
    body: "Cadence, vocabulary, claims, posture, and what's left unsaid — a voice specification, not a feature list.",
    icon: Sparkle,
    href: "/specimens",
    cta: "View specimens",
  },
  {
    no: "03",
    title: "Synthesize the brief.",
    body: "Value pillars, audience, tone, director's notes — the artifact a senior strategist hands a copywriter.",
    icon: Layers,
    href: "/seo",
    cta: "Run SEO audit",
  },
  {
    no: "04",
    title: "Draft every surface + launch outreach.",
    body: "Instagram, LinkedIn, blog, ads — then OpenOutreach config for autonomous LinkedIn lead discovery.",
    icon: Send,
    href: "/outreach",
    cta: "Configure OpenOutreach",
  },
];

const tools = [
  { label: "Product comparison", icon: GitCompare, href: "/compare", desc: "Web-researched pros/cons vs competitors" },
  { label: "SEO optimization", icon: Search, href: "/seo", desc: "Keywords, meta, JSON-LD, improvements" },
  { label: "LinkedIn pipeline", icon: Radio, href: "/outreach", desc: "OpenOutreach campaign export" },
];

function MethodPage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <header className="mb-20 max-w-4xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
            Method
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">
            A four-move pass from{" "}
            <span className="italic text-stamp">source to ship</span>.
          </h1>
          <p className="mt-6 max-w-[58ch] text-pretty text-lg text-muted-foreground">
            Click each step to explore. Every stage links to a live tool in the
            atelier — not a slide deck.
          </p>
        </header>

        <div className="grid gap-12 lg:grid-cols-12">
          <ol className="space-y-2 lg:col-span-5">
            {steps.map((s, i) => (
              <li key={s.no}>
                <button
                  type="button"
                  onClick={() => setActiveStep(i)}
                  className={cn(
                    "w-full rounded-xl p-5 text-left transition-all",
                    activeStep === i
                      ? "bg-ink text-paper shadow-lg"
                      : "bg-card ring-1 ring-black/5 hover:ring-stamp/30",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "font-mono text-xs uppercase tracking-[0.25em]",
                        activeStep === i ? "text-stamp" : "text-stamp",
                      )}
                    >
                      Step {s.no}
                    </span>
                    <s.icon className="size-4" />
                  </div>
                  <h2 className="mt-3 font-serif text-xl leading-tight">{s.title}</h2>
                </button>
              </li>
            ))}
          </ol>

          <motion.div
            key={activeStep}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl bg-card p-10 ring-1 ring-black/5">
              {(() => {
                const StepIcon = steps[activeStep].icon;
                return <StepIcon className="size-8 text-stamp" />;
              })()}
              <h2 className="mt-6 font-serif text-4xl">{steps[activeStep].title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                {steps[activeStep].body}
              </p>
              <Link
                to={steps[activeStep].href}
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-stamp px-5 py-3 text-sm font-semibold uppercase tracking-widest text-paper"
              >
                {steps[activeStep].cta} <ArrowUpRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {tools.map((t) => (
                <Link
                  key={t.href}
                  to={t.href}
                  className="rounded-xl bg-secondary/60 p-5 transition-colors hover:bg-stamp-soft"
                >
                  <t.icon className="size-5 text-stamp" />
                  <p className="mt-3 font-medium">{t.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>

        <section className="mt-20 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
              Principles
            </p>
            <h2 className="mt-3 font-serif text-4xl italic">House rules.</h2>
          </div>
          <div className="space-y-8 lg:col-span-7">
            {[
              [
                "Specificity first.",
                "If a line could appear on any brand's page, it gets cut.",
              ],
              [
                "Voice over format.",
                "The agent matches your product's cadence — not a template voice.",
              ],
              [
                "One idea, four surfaces.",
                "Carousel, op-ed, blog, ads — same throughline.",
              ],
              [
                "Outreach that learns.",
                "OpenOutreach sharpens ICP targeting from every reply.",
              ],
            ].map(([t, b]) => (
              <div key={t} className="border-l-2 border-stamp/40 pl-5">
                <h3 className="font-serif text-2xl">{t}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

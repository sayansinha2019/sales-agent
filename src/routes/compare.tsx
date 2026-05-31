import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  GitCompare,
  Plus,
  X,
  Check,
  Minus,
  Link as LinkIcon,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

import {
  compareProducts,
  detectWebsiteProducts,
  type CompareResult,
  type MultiCompareResult,
} from "@/lib/compare.functions";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Product Comparer — Atelier" },
      {
        name: "description",
        content:
          "Paste a website URL or product name. The agent detects offerings and compares each against competitors.",
      },
    ],
    links: [{ rel: "canonical", href: "/compare" }],
  }),
  component: ComparePage,
});

function ComparePage() {
  const [mode, setMode] = useState<"website" | "manual">("website");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [product, setProduct] = useState("");
  const [category, setCategory] = useState("");
  const [context, setContext] = useState("");
  const [competitors, setCompetitors] = useState<string[]>(["", ""]);
  const [expandedIdx, setExpandedIdx] = useState(0);

  const run = useServerFn(compareProducts);
  const detect = useServerFn(detectWebsiteProducts);

  const detectMutation = useMutation({
    mutationFn: async () => {
      if (!websiteUrl.trim()) throw new Error("Paste a website URL");
      return detect({ data: { websiteUrl: websiteUrl.trim() } });
    },
    onError: (e: Error) => toast.error(e.message),
    onSuccess: (catalog) => {
      toast.success(
        `Found ${catalog.products.length} product${catalog.products.length > 1 ? "s" : ""} on ${catalog.companyName}`,
      );
    },
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const list = competitors.map((c) => c.trim()).filter(Boolean);
      if (list.length === 0) throw new Error("Add at least one competitor");

      if (mode === "website") {
        if (!websiteUrl.trim()) throw new Error("Paste a website URL");
        return run({
          data: {
            inputMode: "website",
            websiteUrl: websiteUrl.trim(),
            competitors: list,
            category: category.trim() || undefined,
            productContext: context.trim() || undefined,
          },
        });
      }

      if (!product.trim()) throw new Error("Name your product");
      return run({
        data: {
          inputMode: "manual",
          product: product.trim(),
          competitors: list,
          category: category.trim() || undefined,
          productContext: context.trim() || undefined,
        },
      });
    },
    onError: (e: Error) => toast.error(e.message),
    onSuccess: () => setExpandedIdx(0),
  });

  const data = mutation.data as MultiCompareResult | undefined;
  const catalog = detectMutation.data;

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <header className="mb-12 max-w-4xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
            Product Comparer
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">
            See your edge against the <span className="italic text-stamp">whole shelf</span>.
          </h1>
          <p className="mt-6 max-w-[58ch] text-pretty text-lg text-muted-foreground">
            Paste a company website — the agent reads the page, detects every
            product or plan, and runs a separate comparison against your rivals.
            Or enter a single product manually.
          </p>
        </header>

        <section className="mb-8 rounded-2xl bg-card p-2 ring-1 ring-black/5">
          <div className="flex gap-1 border-b border-border px-3 pb-2 pt-1">
            <ModeTab
              active={mode === "website"}
              onClick={() => setMode("website")}
              icon={<LinkIcon className="size-3.5" />}
            >
              Website URL
            </ModeTab>
            <ModeTab
              active={mode === "manual"}
              onClick={() => setMode("manual")}
              icon={<FileText className="size-3.5" />}
            >
              Manual
            </ModeTab>
          </div>

          <div className="grid gap-8 p-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              {mode === "website" ? (
                <>
                  <Label>Your website</Label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://your-company.com or product page"
                      className="flex-1 rounded-lg border border-border bg-transparent px-4 py-3 outline-none focus:border-stamp"
                    />
                    <button
                      type="button"
                      disabled={detectMutation.isPending}
                      onClick={() => detectMutation.mutate()}
                      className="shrink-0 rounded-lg border border-border px-4 py-3 text-xs font-semibold uppercase tracking-widest text-stamp hover:bg-stamp-soft disabled:opacity-60"
                    >
                      {detectMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        "Scan"
                      )}
                    </button>
                  </div>
                  {catalog && (
                    <div className="rounded-xl bg-secondary/50 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stamp">
                        {catalog.companyName} · {catalog.products.length} product
                        {catalog.products.length > 1 ? "s" : ""} detected
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {catalog.websiteSummary}
                      </p>
                      <ul className="mt-4 space-y-2">
                        {catalog.products.map((p) => (
                          <li
                            key={p.name}
                            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
                          >
                            <span className="font-medium">{p.name}</span>
                            <span className="text-muted-foreground"> · {p.category}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <Label>Your product</Label>
                  <input
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    placeholder="e.g. Loom Studio"
                    className="w-full rounded-lg border border-border bg-transparent px-4 py-3 outline-none focus:border-stamp"
                  />
                </>
              )}

              <Label>Category (optional)</Label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Async video collaboration"
                className="w-full rounded-lg border border-border bg-transparent px-4 py-3 outline-none focus:border-stamp"
              />

              <Label>Extra context (optional)</Label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Pricing notes, target segment, features to emphasize…"
                rows={4}
                className="w-full resize-y rounded-lg border border-border bg-transparent px-4 py-3 outline-none focus:border-stamp"
              />
            </div>

            <div className="lg:col-span-6">
              <Label>Competitors (1–5)</Label>
              <div className="mt-2 space-y-2">
                {competitors.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={c}
                      onChange={(e) =>
                        setCompetitors((arr) =>
                          arr.map((v, j) => (j === i ? e.target.value : v)),
                        )
                      }
                      placeholder={`Competitor ${i + 1}`}
                      className="flex-1 rounded-lg border border-border bg-transparent px-4 py-3 outline-none focus:border-stamp"
                    />
                    {competitors.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCompetitors((arr) => arr.filter((_, j) => j !== i))
                        }
                        className="rounded-lg border border-border px-3 text-muted-foreground hover:text-ink"
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {competitors.length < 5 && (
                <button
                  type="button"
                  onClick={() => setCompetitors((arr) => [...arr, ""])}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-stamp"
                >
                  <Plus className="size-3" /> Add competitor
                </button>
              )}

              <button
                type="button"
                disabled={mutation.isPending}
                onClick={() => mutation.mutate()}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper disabled:opacity-60"
              >
                {mutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <GitCompare className="size-4" />
                )}
                {mutation.isPending
                  ? mode === "website" && (catalog?.products.length ?? 0) > 1
                    ? `Comparing ${catalog?.products.length ?? "…"} products`
                    : "Comparing"
                  : mode === "website"
                    ? "Analyze website & compare"
                    : "Run comparison"}
              </button>
            </div>
          </div>
        </section>

        {mutation.isPending && (
          <div className="mb-12 rounded-2xl bg-card p-8 ring-1 ring-black/5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
              Running analysis
            </p>
            <ul className="mt-4 space-y-2 font-mono text-sm text-muted-foreground">
              {(mode === "website"
                ? [
                    "Fetching website content…",
                    "Detecting products and plans on the page…",
                    ...(catalog?.products.map(
                      (p) => `Researching & comparing ${p.name}…`,
                    ) ?? ["Researching competitors via web…"]),
                  ]
                : [
                    "Researching your product via web…",
                    "Researching competitors…",
                    "Building scored matrix…",
                  ]
              ).map((line, i) => (
                <li key={line} className="animate-token" style={{ animationDelay: `${i * 400}ms` }}>
                  <span className="mr-2 text-stamp">›</span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        <AnimatePresence mode="wait">
          {data && !mutation.isPending && (
            <motion.section
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-10"
            >
              <div className="rounded-2xl bg-stamp-soft px-6 py-4">
                <p className="text-xs font-mono uppercase tracking-widest text-stamp">
                  ✓ {data.comparisons.length} comparison
                  {data.comparisons.length > 1 ? "s" : ""} complete
                  {data.inputMode === "website" && data.sourceUrl
                    ? ` — sourced from ${data.sourceUrl}`
                    : " — web research + Gemini"}
                </p>
                {data.websiteSummary && (
                  <p className="mt-2 text-sm text-muted-foreground">{data.websiteSummary}</p>
                )}
              </div>

              {data.comparisons.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {data.comparisons.map((c, i) => (
                    <button
                      key={c.yourProduct.name}
                      type="button"
                      onClick={() => setExpandedIdx(i)}
                      className={cn(
                        "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                        expandedIdx === i
                          ? "bg-ink text-paper"
                          : "bg-secondary text-muted-foreground hover:text-ink",
                      )}
                    >
                      {c.yourProduct.name}
                    </button>
                  ))}
                </div>
              )}

              {data.comparisons.map((comparison, i) => (
                <div
                  key={comparison.yourProduct.name}
                  className={cn(
                    data.comparisons.length > 1 && expandedIdx !== i && "hidden",
                    "space-y-10",
                  )}
                >
                  {data.comparisons.length > 1 && (
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
                          Product {i + 1} of {data.comparisons.length}
                          {data.companyName ? ` · ${data.companyName}` : ""}
                        </p>
                        <h2 className="mt-1 font-serif text-3xl italic">
                          {comparison.yourProduct.name}
                        </h2>
                      </div>
                      {data.comparisons.length > 1 && i < data.comparisons.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setExpandedIdx(i + 1)}
                          className="text-xs font-semibold uppercase tracking-widest text-stamp"
                        >
                          Next product →
                        </button>
                      )}
                    </div>
                  )}
                  <ComparisonBlock comparison={comparison} />
                </div>
              ))}
            </motion.section>
          )}
        </AnimatePresence>
      </main>
      <SiteFooter />
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest",
        active ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
      {children}
    </p>
  );
}

function ComparisonBlock({ comparison }: { comparison: CompareResult }) {
  return (
    <>
      <Summary data={comparison} />
      <Matrix matrix={comparison.matrix} />
      <Cards data={comparison} />
      <Verdict v={comparison.verdict} />
    </>
  );
}

function Summary({ data }: { data: CompareResult }) {
  return (
    <div className="rounded-2xl bg-ink p-8 text-paper">
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
        Category · {data.category}
      </p>
      <p className="mt-4 font-serif text-2xl leading-snug italic">{data.summary}</p>
    </div>
  );
}

function Matrix({ matrix }: { matrix: CompareResult["matrix"] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-black/5">
      <div className="border-b border-border p-6">
        <h3 className="font-serif text-2xl">Scored matrix</h3>
        <p className="text-sm text-muted-foreground">0–10 per criterion. Higher is better.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50">
            <tr>
              <th className="p-3 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Product
              </th>
              {matrix.criteria.map((c) => (
                <th
                  key={c}
                  className="p-3 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground"
                >
                  {c}
                </th>
              ))}
              <th className="p-3 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Note
              </th>
            </tr>
          </thead>
          <tbody>
            {matrix.rows.map((r, ri) => (
              <tr key={ri} className="border-t border-border">
                <td className="p-3 font-serif text-lg italic">{r.product}</td>
                {matrix.criteria.map((_, i) => {
                  const s = r.scores[i] ?? 0;
                  const tone =
                    s >= 8
                      ? "bg-stamp text-paper"
                      : s >= 5
                        ? "bg-stamp-soft text-stamp"
                        : "bg-secondary text-muted-foreground";
                  return (
                    <td key={i} className="p-3">
                      <span
                        className={cn(
                          "inline-grid size-8 place-items-center rounded font-mono text-xs",
                          tone,
                        )}
                      >
                        {s}
                      </span>
                    </td>
                  );
                })}
                <td className="p-3 text-muted-foreground">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Cards({ data }: { data: CompareResult }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <ProductCard
        name={data.yourProduct.name}
        positioning={data.yourProduct.positioning}
        pros={data.yourProduct.pros}
        cons={data.yourProduct.cons}
        badge="Your product"
        accent
        footer={
          <p className="mt-4 border-l-2 border-stamp/50 pl-3 text-sm italic text-muted-foreground">
            {data.yourProduct.standout}
          </p>
        }
      />
      {data.competitors.map((c) => (
        <ProductCard
          key={c.name}
          name={c.name}
          positioning={c.positioning}
          pros={c.pros}
          cons={c.cons}
          badge={`${c.threat.toUpperCase()} threat`}
          threat={c.threat}
        />
      ))}
    </div>
  );
}

function ProductCard({
  name,
  positioning,
  pros,
  cons,
  badge,
  accent,
  threat,
  footer,
}: {
  name: string;
  positioning: string;
  pros: string[];
  cons: string[];
  badge?: string;
  accent?: boolean;
  threat?: "high" | "medium" | "low";
  footer?: React.ReactNode;
}) {
  const badgeTone = accent
    ? "bg-ink text-paper"
    : threat === "high"
      ? "bg-destructive text-paper"
      : threat === "medium"
        ? "bg-stamp text-paper"
        : "bg-secondary text-muted-foreground";

  return (
    <article
      className={cn(
        "rounded-2xl p-8 ring-1",
        accent ? "bg-card ring-stamp/40" : "bg-card ring-black/5",
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-3xl italic">{name}</h3>
        {badge && (
          <span
            className={cn(
              "rounded px-2 py-1 text-[10px] font-bold uppercase tracking-tight",
              badgeTone,
            )}
          >
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{positioning}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Pros
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {pros.map((p) => (
              <li key={p} className="flex gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-700" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-destructive">
            Cons
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {cons.map((p) => (
              <li key={p} className="flex gap-2">
                <Minus className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {footer}
    </article>
  );
}

function Verdict({ v }: { v: CompareResult["verdict"] }) {
  return (
    <div className="grid gap-8 rounded-2xl bg-card p-8 ring-1 ring-black/5 lg:grid-cols-2">
      <div>
        <h3 className="font-serif text-2xl">Best for</h3>
        <ul className="mt-4 space-y-3">
          {v.bestFor.map((b) => (
            <li key={b.product} className="border-l-2 border-stamp/40 pl-4">
              <p className="font-medium">{b.product}</p>
              <p className="text-sm text-muted-foreground">{b.useCase}</p>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-serif text-2xl">Gaps to close</h3>
        <ul className="mt-4 space-y-2 text-sm">
          {v.gapsToClose.map((g, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-mono text-xs text-stamp">0{i + 1}</span>
              <span>{g}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-l-2 border-stamp/50 pl-4 font-serif text-lg italic">
          {v.recommendation}
        </p>
      </div>
    </div>
  );
}

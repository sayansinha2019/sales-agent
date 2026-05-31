import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Search, Copy, Check, Link as LinkIcon, FileText, Upload } from "lucide-react";
import { toast } from "sonner";

import { optimizeSeo } from "@/lib/seo.functions";
import { extractPdfText } from "@/lib/pdf-extract";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/seo")({
  head: () => ({
    meta: [
      { title: "SEO Agent — Atelier" },
      { name: "description", content: "An agent that audits your product page, drafts keywords, meta tags, headings, JSON-LD and a prioritized improvement plan." },
      { property: "og:title", content: "SEO Agent — Atelier" },
      { property: "og:description", content: "A complete on-page SEO package, drafted from your source." },
    ],
    links: [{ rel: "canonical", href: "/seo" }],
  }),
  component: SeoPage,
});

type Result = Awaited<ReturnType<typeof optimizeSeo>>;

function SeoPage() {
  const [mode, setMode] = useState<"url" | "text">("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [keyword, setKeyword] = useState("");
  const [pdfName, setPdfName] = useState<string | null>(null);

  const run = useServerFn(optimizeSeo);
  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "url") {
        if (!url.trim()) throw new Error("Paste a URL");
        return run({ data: { sourceType: "url", url: url.trim(), targetKeyword: keyword || undefined } });
      }
      if (!text.trim()) throw new Error("Paste or upload text");
      return run({ data: { sourceType: "text", text, targetKeyword: keyword || undefined } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onPdf = async (f: File) => {
    setPdfName(f.name);
    try {
      toast.loading("Reading PDF…", { id: "pdf" });
      const t = await extractPdfText(f);
      setText(t);
      toast.success("Parsed", { id: "pdf" });
    } catch {
      toast.error("Could not read PDF", { id: "pdf" });
    }
  };

  const data = mutation.data as Result | undefined;

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <header className="mb-12 max-w-4xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
            SEO Agent
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">
            On-page audit, drafted in <span className="italic text-stamp">one move</span>.
          </h1>
          <p className="mt-6 max-w-[58ch] text-pretty text-lg text-muted-foreground">
            Paste a URL or product brief. The agent returns keywords (primary,
            secondary, long-tail), meta tags, heading structure, JSON-LD, and a
            prioritized improvement list with impact ratings.
          </p>
        </header>

        <section className="mb-12 rounded-2xl bg-card p-2 shadow-sm ring-1 ring-black/5">
          <div className="flex items-center gap-1 border-b border-border px-3 pb-2 pt-1">
            <Tab active={mode === "url"} onClick={() => setMode("url")} icon={<LinkIcon className="size-3.5" />}>URL</Tab>
            <Tab active={mode === "text"} onClick={() => setMode("text")} icon={<FileText className="size-3.5" />}>Text / PDF</Tab>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              (01) Audit · (02) Keywords · (03) JSON-LD
            </span>
          </div>
          <div className="space-y-3 p-3">
            {mode === "url" ? (
              <div className="flex items-center gap-3 rounded-lg px-3">
                <LinkIcon className="size-4 text-muted-foreground" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://your-product.com"
                  className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-zinc-300"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">
                  <Upload className="size-4" />
                  <span>{pdfName ?? "Upload a PDF (optional)"}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onPdf(f);
                    }}
                  />
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Or paste your page content / product brief here…"
                  rows={6}
                  className="w-full resize-y rounded-lg bg-secondary/50 p-4 text-base outline-none placeholder:text-zinc-400"
                />
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Optional: target keyword (e.g. 'async video review')"
                className="flex-1 rounded-lg border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-stamp"
              />
              <button
                disabled={mutation.isPending}
                onClick={() => mutation.mutate()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper ring-1 ring-ink disabled:opacity-60"
              >
                {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                {mutation.isPending ? "Auditing" : "Run SEO audit"}
              </button>
            </div>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {data && !mutation.isPending && (
            <motion.section
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid gap-8"
            >
              {mutation.isSuccess && (
                <p className="text-xs font-mono uppercase tracking-widest text-stamp">
                  ✓ Audit complete — powered by Gemini
                </p>
              )}
              <ScoreCard summary={data.summary} />
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-8">
                  <Keywords kw={data.keywords} />
                  <Improvements items={data.improvements} />
                </div>
                <div className="lg:col-span-5 space-y-8">
                  <Meta meta={data.meta} />
                  <Headings h={data.headings} />
                  <SchemaCard schema={data.schema} />
                  <Ideas ideas={data.contentIdeas} />
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
      <SiteFooter />
    </div>
  );
}

function Tab({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors",
        active ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function ScoreCard({ summary }: { summary: Result["summary"] }) {
  const score = summary.score;
  const tone = score >= 75 ? "text-emerald-600" : score >= 50 ? "text-stamp" : "text-destructive";
  return (
    <div className="grid gap-8 rounded-2xl bg-card p-8 ring-1 ring-black/5 md:grid-cols-3">
      <div className="md:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stamp">Audit</p>
        <h2 className="mt-3 font-serif text-3xl">{summary.productName}</h2>
        <p className="mt-2 italic text-muted-foreground">{summary.currentPositioning}</p>
        <p className="mt-5 border-l-2 border-stamp/40 pl-4 text-base text-ink">{summary.verdict}</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl bg-secondary p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Score</p>
        <p className={cn("font-serif text-7xl", tone)}>{score}</p>
        <p className="text-xs text-muted-foreground">/ 100</p>
      </div>
    </div>
  );
}

function Keywords({ kw }: { kw: Result["keywords"] }) {
  const block = (label: string, list: string[], accent?: boolean) => (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {list.map((k) => (
          <li key={k} className={cn("rounded-full px-3 py-1 text-sm", accent ? "bg-stamp text-paper" : "bg-secondary text-ink")}>
            {k}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="space-y-6 rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <h3 className="font-serif text-2xl">Keywords</h3>
      {block("Primary", kw.primary, true)}
      {block("Secondary", kw.secondary)}
      {block("Long-tail", kw.longTail)}
    </div>
  );
}

function Improvements({ items }: { items: Result["improvements"] }) {
  return (
    <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <h3 className="font-serif text-2xl">Improvements, prioritized</h3>
      <ol className="mt-6 space-y-5">
        {items.map((it, i) => (
          <li key={i} className="grid grid-cols-[auto_1fr_auto] gap-4">
            <span className="font-mono text-xs text-stamp">0{i + 1}</span>
            <div>
              <p className="font-medium">{it.area}</p>
              <p className="mt-1 text-sm text-muted-foreground">{it.issue}</p>
              <p className="mt-2 text-sm">→ {it.fix}</p>
            </div>
            <span
              className={cn(
                "h-fit rounded px-2 py-1 text-[10px] font-bold uppercase tracking-tight",
                it.impact === "high" && "bg-stamp text-paper",
                it.impact === "medium" && "bg-stamp-soft text-stamp",
                it.impact === "low" && "bg-secondary text-muted-foreground",
              )}
            >
              {it.impact}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Meta({ meta }: { meta: Result["meta"] }) {
  return (
    <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <h3 className="font-serif text-2xl">Meta tags</h3>
      <div className="mt-4 space-y-4 text-sm">
        <Row label="title" value={meta.title} />
        <Row label="description" value={meta.description} />
        <Row label="og:title" value={meta.ogTitle} />
        <Row label="og:description" value={meta.ogDescription} />
      </div>
      <CopyBtn text={`<title>${meta.title}</title>\n<meta name="description" content="${meta.description}">\n<meta property="og:title" content="${meta.ogTitle}">\n<meta property="og:description" content="${meta.ogDescription}">`} />
    </div>
  );
}

function Headings({ h }: { h: Result["headings"] }) {
  return (
    <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <h3 className="font-serif text-2xl">Heading structure</h3>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">H1</p>
      <p className="font-serif text-xl italic">{h.h1}</p>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">H2s</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {h.h2.map((x, i) => <li key={i} className="border-l-2 border-stamp/40 pl-3">{x}</li>)}
      </ul>
    </div>
  );
}

function SchemaCard({ schema }: { schema: Result["schema"] }) {
  return (
    <div className="rounded-2xl bg-ink p-8 text-paper">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stamp">JSON-LD · {schema.type}</p>
      <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-paper/80">
        {schema.jsonLd}
      </pre>
      <CopyBtn inverted text={schema.jsonLd} />
    </div>
  );
}

function Ideas({ ideas }: { ideas: Result["contentIdeas"] }) {
  return (
    <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <h3 className="font-serif text-2xl">Content ideas</h3>
      <ul className="mt-4 space-y-4">
        {ideas.map((x) => (
          <li key={x.title}>
            <p className="font-medium">{x.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{x.angle}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-ink">{value}</p>
    </div>
  );
}

function CopyBtn({ text, inverted }: { text: string; inverted?: boolean }) {
  const [c, setC] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setC(true);
        setTimeout(() => setC(false), 1500);
      }}
      className={cn(
        "mt-4 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium",
        inverted ? "text-paper/80 hover:bg-paper/10" : "text-ink hover:bg-secondary",
      )}
    >
      {c ? <Check className="size-3" /> : <Copy className="size-3" />}
      {c ? "Copied" : "Copy"}
    </button>
  );
}

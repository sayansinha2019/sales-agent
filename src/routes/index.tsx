import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  FileText,
  Link as LinkIcon,
  Loader2,
  Upload,
  Copy,
  Check,
  Sparkle,
} from "lucide-react";
import { toast } from "sonner";

import { analyzeProduct } from "@/lib/analyze.functions";
import { extractPdfText } from "@/lib/pdf-extract";
import { OpenOutreachPanel } from "@/routes/outreach";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Atelier — AI campaign studio" },
      {
        name: "description",
        content:
          "Upload a PDF or paste a product URL. Our agent drafts your full multi-channel campaign — Instagram, LinkedIn, blog, ads.",
      },
    ],
  }),
  component: Atelier,
});

type Campaign = Awaited<ReturnType<typeof analyzeProduct>>;

const ANALYSIS_LINES = [
  "Scanning source material…",
  "Mapping product DNA — features, audience, voice…",
  "Locating the narrative threads…",
  "Pulling three core value pillars…",
  "Drafting the LinkedIn executive note…",
  "Composing the Instagram carousel beats…",
  "Setting the blog's opening cadence…",
  "Sharpening ad copy to a single edge…",
];

function Atelier() {
  const [mode, setMode] = useState<"url" | "pdf">("url");
  const [url, setUrl] = useState("");
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [pdfText, setPdfText] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = useServerFn(analyzeProduct);
  type AnalyzePayload = { sourceType: "url" | "pdf" | "text"; url?: string; text?: string };
  const mutation = useMutation({
    mutationFn: async (payload: AnalyzePayload) => analyze({ data: payload }),
    onError: (e: Error) => toast.error(e.message ?? "Analysis failed"),
  });

  const onPickPdf = async (file: File) => {
    setPdfName(file.name);
    setPdfText("");
    try {
      toast.loading("Reading PDF…", { id: "pdf" });
      const text = await extractPdfText(file);
      setPdfText(text);
      toast.success("PDF parsed", { id: "pdf" });
    } catch (e) {
      toast.error("Could not read PDF", { id: "pdf" });
      console.error(e);
    }
  };

  const submit = useCallback(() => {
    if (mode === "url") {
      if (!url.trim()) return toast.error("Paste a product URL");
      mutation.mutate({ sourceType: "url", url: url.trim() });
    } else {
      if (!pdfText) return toast.error("Upload a PDF first");
      mutation.mutate({ sourceType: "pdf", text: pdfText });
    }
  }, [mode, url, pdfText, mutation]);

  const data = mutation.data as Campaign | undefined;

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <Hero />

        <section id="intake" className="mb-24 scroll-mt-24">
          <Intake
            mode={mode}
            setMode={setMode}
            url={url}
            setUrl={setUrl}
            pdfName={pdfName}
            onPickPdf={onPickPdf}
            fileRef={fileRef}
            onSubmit={submit}
            loading={mutation.isPending}
          />
        </section>

        <AnimatePresence mode="wait">
          {mutation.isPending && (
            <motion.section
              key="thinking"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-24"
            >
              <ThinkingPanel />
            </motion.section>
          )}

          {data && !mutation.isPending && (
            <motion.section
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
              className="mb-24 grid gap-12 lg:grid-cols-12"
            >
              <aside className="lg:col-span-4">
                <div className="sticky top-28">
                  <BriefCard brief={data.brief} />
                </div>
              </aside>

              <div className="space-y-12 lg:col-span-8">
                <InstagramCard ig={data.instagram} />
                <LinkedInCard li={data.linkedin} />
                <BlogCard blog={data.blog} />
                <AdsCard ads={data.ads} />
                <OpenOutreachPanel
                  openOutreach={data.openOutreach}
                  productName={data.brief.productName}
                />
              </div>
            </motion.section>
          )}

          {!mutation.isPending && !data && (
            <motion.section
              key="specimens"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-24"
            >
              <Specimens />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <SiteFooter />

      {data && !mutation.isPending && <StatusDock brief={data.brief} />}
    </div>
  );
}

/* -------------------------------------------------------------------------- */


function Hero() {
  return (
    <section className="mb-20 grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <p className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
          <Sparkle className="size-3.5" /> The campaign atelier
        </p>
        <h1 className="font-serif text-5xl leading-[1.02] text-balance md:text-7xl">
          Hand your product to the agent.{" "}
          <span className="italic text-stamp">Receive a campaign.</span>
        </h1>
        <p className="mt-8 max-w-[52ch] text-pretty text-lg leading-relaxed text-muted-foreground">
          Upload a PDF whitepaper or paste a product URL. Our Gemini-powered
          creative director deconstructs the source, writes the brief, and
          drafts the full multi-channel push — Instagram, LinkedIn, blog and
          ads — in a single move.
        </p>
      </div>
      <div className="hidden lg:col-span-4 lg:flex lg:items-end">
        <div className="w-full border-l border-border pl-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Edition 01 · 2026
          </p>
          <p className="mt-3 font-serif text-2xl italic leading-tight">
            "Specificity is the soul of taste."
          </p>
        </div>
      </div>
    </section>
  );
}

function Intake(props: {
  mode: "url" | "pdf";
  setMode: (m: "url" | "pdf") => void;
  url: string;
  setUrl: (v: string) => void;
  pdfName: string | null;
  onPickPdf: (f: File) => void;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onSubmit: () => void;
  loading: boolean;
}) {
  const { mode, setMode, url, setUrl, pdfName, onPickPdf, fileRef, onSubmit, loading } = props;

  return (
    <div className="group relative">
      <div className="absolute -inset-1 rounded-2xl bg-stamp/5 opacity-0 blur-xl transition-opacity duration-700 group-focus-within:opacity-100" />
      <div className="relative rounded-2xl bg-card p-2 shadow-sm ring-1 ring-black/5">
        <div className="flex items-center gap-1 border-b border-border px-3 pb-2 pt-1">
          <ModeTab active={mode === "url"} onClick={() => setMode("url")} icon={<LinkIcon className="size-3.5" />}>
            URL
          </ModeTab>
          <ModeTab active={mode === "pdf"} onClick={() => setMode("pdf")} icon={<FileText className="size-3.5" />}>
            PDF
          </ModeTab>
          <div className="ml-auto font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            (01) Extracting DNA · (02) Synthesis · (03) Drafting
          </div>
        </div>

        <div className="flex items-stretch gap-2 p-2">
          {mode === "url" ? (
            <div className="flex flex-1 items-center gap-3 px-3">
              <LinkIcon className="size-4 shrink-0 text-muted-foreground" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSubmit()}
                placeholder="https://your-product.com  —  or a press page, a docs site, a launch post…"
                className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-zinc-300"
              />
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="flex flex-1 items-center gap-3 rounded-lg px-3 py-4 text-left transition-colors hover:bg-secondary"
            >
              <Upload className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate text-lg">
                {pdfName ?? (
                  <span className="text-zinc-300">
                    Drop a product PDF — whitepaper, deck, one-pager…
                  </span>
                )}
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onPickPdf(f);
                }}
              />
            </button>
          )}

          <button
            disabled={loading}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2 text-sm font-medium text-paper ring-1 ring-ink transition-all hover:bg-zinc-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkle className="size-4" />}
            {loading ? "Analyzing" : "Analyze product"}
          </button>
        </div>
      </div>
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

function ThinkingPanel() {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="flex items-center gap-2">
          <span className="size-2 animate-pulse rounded-full bg-stamp" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
            Live analysis
          </span>
        </div>
        <h2 className="mt-4 font-serif text-3xl">Creative Intelligence</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          The agent is reading your source, identifying the value pillars, and
          drafting copy in your product's actual voice.
        </p>
      </div>
      <div className="lg:col-span-8">
        <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
          <ul className="space-y-3 font-mono text-[13px] leading-relaxed text-muted-foreground">
            {ANALYSIS_LINES.map((line, i) => (
              <li
                key={line}
                className="animate-token"
                style={{ animationDelay: `${i * 600}ms` }}
              >
                <span className="mr-2 text-stamp">›</span>
                {line}
              </li>
            ))}
            <li className="inline-block h-4 w-1.5 bg-stamp animate-cursor" />
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Cards ------------------------------------- */

function BriefCard({ brief }: { brief: Campaign["brief"] }) {
  return (
    <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
        Brief
      </p>
      <h3 className="mt-3 font-serif text-3xl leading-tight">{brief.productName}</h3>
      <p className="mt-3 text-pretty text-base italic text-muted-foreground">
        {brief.oneLiner}
      </p>

      <dl className="mt-6 space-y-4 text-sm">
        <Field label="Audience" value={brief.audience} />
        <Field label="Tone" value={brief.tone} />
      </dl>

      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Value pillars
      </p>
      <ul className="mt-2 space-y-1.5 font-serif text-lg italic">
        {brief.pillars.map((p, i) => (
          <li key={p} className="flex gap-3">
            <span className="font-mono text-xs not-italic text-stamp">0{i + 1}</span>
            {p}
          </li>
        ))}
      </ul>

      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Director's notes
      </p>
      <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
        {brief.notes.map((n) => (
          <li key={n} className="border-l border-stamp/40 pl-3">{n}</li>
        ))}
      </ul>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-ink">{value}</dd>
    </div>
  );
}

function ChannelHeading({
  channel,
  badge,
  dot,
}: {
  channel: string;
  badge?: string;
  dot: "square" | "round";
}) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="grid size-8 place-items-center rounded bg-secondary ring-1 ring-black/5">
          <span
            className={cn(
              "size-3.5 bg-zinc-500",
              dot === "round" ? "rounded-full" : "rounded-sm",
            )}
          />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Channel
          </p>
          <p className="font-medium leading-none">{channel}</p>
        </div>
      </div>
      {badge && (
        <span className="stamp-chip rounded px-2 py-1 text-[10px] font-bold uppercase tracking-tight">
          {badge}
        </span>
      )}
    </div>
  );
}

function ChannelShell({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <div className="group relative">
      <div className={cn("absolute -left-4 top-0 bottom-0 w-px", accent ? "bg-stamp/40" : "bg-border")} />
      <div className="pl-8">{children}</div>
    </div>
  );
}

function InstagramCard({ ig }: { ig: Campaign["instagram"] }) {
  return (
    <ChannelShell accent>
      <ChannelHeading channel="Instagram Carousel" badge="Visual" dot="round" />
      <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-black/5 transition-transform group-hover:-translate-y-1">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {ig.carousel.map((slide, i) => (
            <div
              key={i}
              className="flex aspect-square flex-col justify-between rounded-xl bg-gradient-to-br from-stamp-soft to-secondary p-4 ring-1 ring-black/5"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-stamp">
                Slide 0{i + 1}
              </span>
              <div>
                <p className="font-serif text-lg italic leading-tight">{slide.title}</p>
                <p className="mt-2 text-xs leading-snug text-muted-foreground line-clamp-4">{slide.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl bg-secondary/60 p-4">
          <p className="text-sm leading-relaxed text-ink">{ig.caption}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ig.hashtags.map((h) => (
              <span key={h} className="text-xs text-stamp">#{h.replace(/^#/, "")}</span>
            ))}
          </div>
        </div>
        <CopyRow text={`${ig.caption}\n\n${ig.hashtags.map((h) => "#" + h.replace(/^#/, "")).join(" ")}`} />
      </div>
    </ChannelShell>
  );
}

function LinkedInCard({ li }: { li: Campaign["linkedin"] }) {
  const full = `${li.hook}\n\n${li.post}\n\n${li.cta}`;
  return (
    <ChannelShell>
      <ChannelHeading channel="LinkedIn — Thought Leadership" badge="Approved" dot="square" />
      <div className="rounded-2xl bg-card p-8 shadow-sm ring-1 ring-black/5 transition-transform group-hover:-translate-y-1">
        <p className="font-serif text-2xl leading-tight">{li.hook}</p>
        <p className="mt-5 whitespace-pre-line text-pretty text-base leading-relaxed text-zinc-700">
          {li.post}
        </p>
        <p className="mt-5 text-sm font-medium text-stamp">{li.cta}</p>
        <CopyRow text={full} />
      </div>
    </ChannelShell>
  );
}

function BlogCard({ blog }: { blog: Campaign["blog"] }) {
  return (
    <ChannelShell accent>
      <ChannelHeading channel="Editorial Blog — Long form" badge="Draft" dot="square" />
      <div className="rounded-2xl bg-ink p-10 text-paper shadow-sm ring-1 ring-ink transition-transform group-hover:-translate-y-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
          Feature
        </p>
        <h3 className="mt-3 font-serif text-4xl italic leading-tight">{blog.title}</h3>
        <p className="mt-3 text-lg text-paper/70">{blog.subtitle}</p>

        <p className="mt-8 text-pretty text-base leading-relaxed text-paper/85">
          {blog.intro}
        </p>

        <div className="mt-8 border-t border-paper/15 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/50">
            Outline
          </p>
          <ol className="mt-3 space-y-2 text-sm text-paper/80">
            {blog.outline.map((o, i) => (
              <li key={o} className="flex gap-3">
                <span className="font-mono text-stamp">§{i + 1}</span>
                <span>{o}</span>
              </li>
            ))}
          </ol>
        </div>
        <CopyRow inverted text={`# ${blog.title}\n*${blog.subtitle}*\n\n${blog.intro}\n\n${blog.outline.map((o, i) => `${i + 1}. ${o}`).join("\n")}`} />
      </div>
    </ChannelShell>
  );
}

function AdsCard({ ads }: { ads: Campaign["ads"] }) {
  return (
    <ChannelShell>
      <ChannelHeading channel="Ads — Google + Meta" badge="Performance" dot="round" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Google search
          </p>
          <ul className="mt-4 space-y-4">
            {ads.google.map((g, i) => (
              <li key={i} className="border-l border-stamp/40 pl-3">
                <p className="font-medium text-ink">{g.headline}</p>
                <p className="text-sm text-muted-foreground">{g.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-stamp p-6 text-paper shadow-sm ring-1 ring-stamp">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/70">
            Meta — primary placement
          </p>
          <p className="mt-4 text-pretty text-base leading-relaxed">{ads.meta.primaryText}</p>
          <p className="mt-5 font-serif text-2xl italic leading-tight">{ads.meta.headline}</p>
          <p className="mt-2 text-sm text-paper/80">{ads.meta.description}</p>
        </div>
      </div>
    </ChannelShell>
  );
}

function CopyRow({ text, inverted }: { text: string; inverted?: boolean }) {
  const [copied, setCopied] = useState(false);
  const onCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="mt-5 flex items-center justify-between border-t pt-3" style={{ borderColor: inverted ? "rgba(252,252,249,0.12)" : undefined }}>
      <span
        className={cn(
          "text-[10px] font-semibold uppercase tracking-[0.2em]",
          inverted ? "text-paper/40" : "text-muted-foreground",
        )}
      >
        Ready to ship
      </span>
      <button
        onClick={onCopy}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
          inverted
            ? "text-paper/80 hover:bg-paper/10"
            : "text-ink hover:bg-secondary",
        )}
      >
        {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/* --------------------------- Static sections ------------------------------ */

function Specimens() {
  const items = useMemo(
    () => [
      {
        kind: "Method",
        title: "Read the source like a manuscript.",
        body: "We parse your PDF or scrape the URL, then map the product's actual vocabulary — features, claims, edges, what's left unsaid.",
      },
      {
        kind: "Voice",
        title: "Write in your product's tone, not ours.",
        body: "The agent extracts cadence and posture from the source so every channel sounds like it came from your founder, not a template.",
      },
      {
        kind: "Channels",
        title: "Four surfaces, one continuous idea.",
        body: "Instagram carousel, LinkedIn long-form, blog opener, Google + Meta ads — each tuned to its medium, all pointing the same direction.",
      },
    ],
    [],
  );

  return (
    <div id="method" className="grid gap-10 border-t border-border pt-16 md:grid-cols-3">
      {items.map((it) => (
        <div key={it.title}>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">
            {it.kind}
          </p>
          <h3 className="mt-4 font-serif text-2xl leading-tight">{it.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
        </div>
      ))}
    </div>
  );
}

function StatusDock({ brief }: { brief: Campaign["brief"] }) {
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
      className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-6 rounded-2xl bg-ink px-5 py-3 text-paper shadow-2xl ring-1 ring-ink"
    >
      <div className="flex items-center gap-2.5">
        <span className="size-2 rounded-full bg-stamp" />
        <span className="text-sm font-medium">{brief.productName} — analyzed</span>
      </div>
      <div className="h-4 w-px bg-paper/20" />
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="text-[11px] font-semibold uppercase tracking-widest text-paper/60 hover:text-paper"
      >
        New brief
      </button>
      <button
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-lg bg-stamp px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-paper ring-1 ring-stamp"
      >
        Export <ArrowUpRight className="size-3" />
      </button>
    </motion.div>
  );
}


import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Copy,
  FileText,
  Link as LinkIcon,
  Loader2,
  Radio,
  Terminal,
  Upload,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import {
  generateOutreachCampaign,
  getOpenOutreachStatus,
  launchOpenOutreachDocker,
  saveOpenOutreachConfig,
  type OutreachResult,
} from "@/lib/outreach.functions";
import type { CampaignResult } from "@/lib/analyze.functions";
import { extractPdfText } from "@/lib/pdf-extract";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/outreach")({
  head: () => ({
    meta: [
      { title: "OpenOutreach Pipeline — Atelier" },
      {
        name: "description",
        content:
          "Configure autonomous LinkedIn lead discovery with OpenOutreach.",
      },
    ],
    links: [{ rel: "canonical", href: "/outreach" }],
  }),
  component: OutreachPage,
});

const PIPELINE_STEPS = [
  { label: "Discover", desc: "AI generates LinkedIn searches from your ICP" },
  { label: "Qualify", desc: "Bayesian ML + LLM scores each profile" },
  { label: "Engage", desc: "Personalized connects and follow-ups" },
  { label: "Learn", desc: "Every reply sharpens the next round" },
];

function OutreachPage() {
  const [mode, setMode] = useState<"url" | "pdf">("url");
  const [url, setUrl] = useState("");
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [pdfText, setPdfText] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const generate = useServerFn(generateOutreachCampaign);
  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "url") {
        if (!url.trim()) throw new Error("Paste a product URL");
        return generate({
          data: {
            sourceType: "url",
            url: url.trim(),
            bookingLink: bookingLink || undefined,
          },
        });
      }
      if (!pdfText) throw new Error("Upload a PDF first");
      return generate({
        data: {
          sourceType: "pdf",
          text: pdfText,
          bookingLink: bookingLink || undefined,
        },
      });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onPickPdf = async (file: File) => {
    setPdfName(file.name);
    setPdfText("");
    try {
      toast.loading("Reading PDF…", { id: "pdf" });
      setPdfText(await extractPdfText(file));
      toast.success("PDF parsed", { id: "pdf" });
    } catch {
      toast.error("Could not read PDF", { id: "pdf" });
    }
  };

  const submit = useCallback(() => mutation.mutate(), [mutation]);
  const data = mutation.data as OutreachResult | undefined;

  const statusFn = useServerFn(getOpenOutreachStatus);
  const statusQuery = useQuery({
    queryKey: ["openoutreach-status"],
    queryFn: () => statusFn(),
    refetchInterval: 15_000,
  });

  return (
    <div className="paper-texture min-h-screen text-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-6 pb-32 pt-16">
        <OpenOutreachStatusBar status={statusQuery.data} loading={statusQuery.isLoading} />
        <header className="mb-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-stamp">
              <Radio className="size-3.5" /> OpenOutreach · integrated
            </p>
            <h1 className="font-serif text-5xl leading-[1.02] md:text-7xl">
              Describe the product.{" "}
              <span className="italic text-stamp">Let the pipeline run.</span>
            </h1>
            <p className="mt-8 max-w-[54ch] text-pretty text-lg leading-relaxed text-muted-foreground">
              Powered by{" "}
              <a
                href="https://openoutreach.app/"
                target="_blank"
                rel="noreferrer"
                className="text-stamp underline-offset-4 hover:underline"
              >
                OpenOutreach
              </a>
              — upload a PDF or URL, Gemini drafts your ICP and campaign objective,
              then export a ready-to-run config for self-hosted Docker or cloud.
            </p>
          </div>
          <div className="hidden lg:col-span-4 lg:flex lg:items-end">
            <div className="w-full border-l border-border pl-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Active learning loop
              </p>
              <div className="mt-4 space-y-3">
                {PIPELINE_STEPS.map((s, i) => (
                  <div key={s.label} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px]",
                        mutation.isPending && "bg-stamp text-paper animate-pulse",
                      )}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{s.label}</p>
                      <p className="text-xs text-muted-foreground">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>

        <IntakeSection
          mode={mode}
          setMode={setMode}
          url={url}
          setUrl={setUrl}
          pdfName={pdfName}
          onPickPdf={onPickPdf}
          fileRef={fileRef}
          bookingLink={bookingLink}
          setBookingLink={setBookingLink}
          onSubmit={submit}
          loading={mutation.isPending}
        />

        <AnimatePresence mode="wait">
          {data && !mutation.isPending && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 space-y-10"
            >
              <ResultSections data={data} onStatusRefresh={() => statusQuery.refetch()} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <SiteFooter />
    </div>
  );
}

function IntakeSection(props: {
  mode: "url" | "pdf";
  setMode: (m: "url" | "pdf") => void;
  url: string;
  setUrl: (v: string) => void;
  pdfName: string | null;
  onPickPdf: (f: File) => void;
  fileRef: React.RefObject<HTMLInputElement | null>;
  bookingLink: string;
  setBookingLink: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  const p = props;
  return (
    <section className="rounded-2xl bg-card p-2 shadow-sm ring-1 ring-black/5">
      <div className="flex gap-1 border-b border-border px-3 pb-2 pt-1">
        <ModeTab active={p.mode === "url"} onClick={() => p.setMode("url")}>
          <LinkIcon className="size-3.5" /> URL
        </ModeTab>
        <ModeTab active={p.mode === "pdf"} onClick={() => p.setMode("pdf")}>
          <FileText className="size-3.5" /> PDF
        </ModeTab>
      </div>
      <div className="space-y-3 p-3">
        {p.mode === "url" ? (
          <input
            type="url"
            value={p.url}
            onChange={(e) => p.setUrl(e.target.value)}
            placeholder="https://your-product.com"
            className="w-full rounded-lg bg-secondary/40 px-4 py-4 text-lg outline-none"
          />
        ) : (
          <button
            onClick={() => p.fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-lg bg-secondary/40 px-4 py-4"
          >
            <Upload className="size-4" />
            <span>{p.pdfName ?? "Upload product PDF…"}</span>
            <input
              ref={p.fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) p.onPickPdf(f);
              }}
            />
          </button>
        )}
        <input
          value={p.bookingLink}
          onChange={(e) => p.setBookingLink(e.target.value)}
          placeholder="Optional booking link (https://cal.com/you)"
          className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-stamp"
        />
        <button
          disabled={p.loading}
          onClick={p.onSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-3 text-sm font-medium text-paper disabled:opacity-60"
        >
          {p.loading ? <Loader2 className="size-4 animate-spin" /> : <Zap className="size-4" />}
          {p.loading ? "Generating campaign" : "Generate OpenOutreach config"}
        </button>
      </div>
    </section>
  );
}

function ModeTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest",
        active ? "bg-ink text-paper" : "text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

function OpenOutreachStatusBar({
  status,
  loading,
}: {
  status?: {
    running: boolean;
    dockerAvailable: boolean;
    containerRunning: boolean;
    containerName: string;
    vncUrl: string;
  };
  loading: boolean;
}) {
  const launch = useServerFn(launchOpenOutreachDocker);
  const queryClient = useQueryClient();
  const launchMutation = useMutation({
    mutationFn: () => launch(),
    onSuccess: (res) => {
      toast.message(res.message);
      queryClient.invalidateQueries({ queryKey: ["openoutreach-status"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const running = status?.running;
  const tone = loading
    ? "bg-secondary text-muted-foreground"
    : running
      ? "bg-emerald-100 text-emerald-800 ring-emerald-200"
      : "bg-stamp-soft text-stamp ring-stamp/20";

  return (
    <div className={cn("mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 ring-1", tone)}>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "size-2.5 rounded-full",
            running ? "bg-emerald-500 animate-pulse" : "bg-stamp",
          )}
        />
        <div>
          <p className="text-sm font-medium">
            {loading
              ? "Checking OpenOutreach…"
              : running
                ? "OpenOutreach container is running locally"
                : "OpenOutreach is not running on this machine"}
          </p>
          {status && (
            <p className="text-xs opacity-80">
              Docker {status.dockerAvailable ? "available" : "not found"} ·{" "}
              {status.containerRunning ? `container ${status.containerName}` : "no active container"}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {status?.running && (
          <a
            href={status.vncUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-ink px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-paper"
          >
            Open live view
          </a>
        )}
        <button
          type="button"
          disabled={launchMutation.isPending}
          onClick={() => launchMutation.mutate()}
          className="rounded-lg border border-current px-3 py-2 text-[11px] font-semibold uppercase tracking-widest"
        >
          {launchMutation.isPending ? "Starting…" : running ? "Restart docker" : "Start docker"}
        </button>
      </div>
    </div>
  );
}

function ResultSections({
  data,
  onStatusRefresh,
}: {
  data: OutreachResult;
  onStatusRefresh: () => void;
}) {
  const save = useServerFn(saveOpenOutreachConfig);
  const saveMutation = useMutation({
    mutationFn: () => save({ data: { onboardJson: data.onboardJson } }),
    onSuccess: (res) => {
      toast.success(`Saved to ${res.savedPath}`);
      if (res.copy.copied) toast.success(res.copy.message);
      else toast.message(res.copy.message);
      onStatusRefresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const json = JSON.stringify(data.onboardJson, null, 2);
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl bg-card p-8 ring-1 ring-black/5 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stamp">Campaign</p>
          <h2 className="font-serif text-3xl">{data.campaignName}</h2>
          <Detail label="Product description" text={data.productDescription} />
          <Detail label="Campaign objective" text={data.campaignObjective} />
          <Detail label="Ideal customer profile" text={data.idealCustomerProfile} />
          <div className="flex flex-wrap gap-2">
            {data.searchKeywords.map((k) => (
              <span key={k} className="rounded-full bg-stamp-soft px-3 py-1 text-sm text-stamp">
                {k}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl bg-ink p-8 text-paper">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stamp">Connection opener</p>
            <p className="mt-4 text-sm leading-relaxed">{data.connectionOpener}</p>
          </div>
          <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Follow-up</p>
            <p className="mt-4 text-sm">{data.followUpMessage}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-card p-8 ring-1 ring-black/5">
        <div className="flex items-center gap-2">
          <Terminal className="size-4 text-stamp" />
          <h3 className="font-serif text-2xl">Launch OpenOutreach</h3>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Self-host with Docker or use{" "}
          <a href="https://openoutreach.app/" target="_blank" rel="noreferrer" className="text-stamp">
            OpenOutreach Cloud
          </a>
          . Save onboard.json for non-interactive setup.
        </p>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <CodeCopy label="Docker" code={data.dockerCommand} />
          <CodeCopy label="Cloud CLI" code={data.cloudCommand} />
        </div>
        <pre className="mt-6 max-h-64 overflow-auto rounded-xl bg-secondary/60 p-4 font-mono text-[11px]">{json}</pre>
        <div className="mt-4 flex flex-wrap gap-3">
          <CodeCopy label="onboard.json" code={json} />
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-stamp px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-paper"
          >
            {saveMutation.isPending ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Check className="size-3" />
            )}
            Save & push to docker
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-ink p-10 text-paper">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">Pipeline stages</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {(
            [
              ["Discover", data.pipeline.discover],
              ["Qualify", data.pipeline.qualify],
              ["Engage", data.pipeline.engage],
              ["Learn", data.pipeline.learn],
            ] as const
          ).map(([label, text], i) => (
            <div key={label} className="border-l border-paper/20 pl-5">
              <p className="font-mono text-xs text-stamp">
                0{i + 1} · {label}
              </p>
              <p className="mt-2 text-sm text-paper/85">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Detail({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm leading-relaxed">{text}</p>
    </div>
  );
}

function CodeCopy({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <pre className="mt-2 overflow-x-auto rounded-xl bg-secondary/60 p-4 font-mono text-[11px]">{code}</pre>
      <button
        onClick={() => {
          navigator.clipboard.writeText(code);
          setCopied(true);
          toast.success("Copied");
          setTimeout(() => setCopied(false), 1500);
        }}
        className="mt-2 inline-flex items-center gap-1 text-[11px] text-stamp"
      >
        {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
        Copy
      </button>
    </div>
  );
}

export function OpenOutreachPanel({
  openOutreach,
  productName,
}: {
  openOutreach: CampaignResult["openOutreach"];
  productName: string;
}) {
  const json = JSON.stringify(
    {
      campaign_name: openOutreach.campaignName,
      product_description: openOutreach.productDescription,
      campaign_objective: openOutreach.campaignObjective,
    },
    null,
    2,
  );

  return (
    <div className="rounded-2xl bg-ink p-8 text-paper">
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stamp">OpenOutreach pipeline</p>
      <h3 className="mt-2 font-serif text-2xl italic">{productName} — LinkedIn outreach ready</h3>
      <p className="mt-4 text-sm text-paper/75">{openOutreach.idealCustomerProfile}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {openOutreach.searchKeywords.map((k) => (
          <span key={k} className="rounded bg-paper/10 px-2 py-0.5 text-xs">
            {k}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm italic text-paper/85">{openOutreach.connectionOpener}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/outreach"
          className="rounded-lg bg-stamp px-4 py-2 text-[11px] font-bold uppercase tracking-widest"
        >
          Full config →
        </Link>
        <button
          onClick={() => {
            navigator.clipboard.writeText(json);
            toast.success("Campaign JSON copied");
          }}
          className="rounded-lg border border-paper/20 px-4 py-2 text-[11px] uppercase tracking-widest"
        >
          Copy JSON
        </button>
      </div>
    </div>
  );
}

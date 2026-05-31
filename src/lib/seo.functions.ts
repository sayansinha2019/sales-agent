import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getAiModel } from "./ai-model.server";
import { resolveSource } from "./source-ingest.server";

const InputSchema = z.object({
  sourceType: z.enum(["url", "text"]),
  url: z.string().url().optional(),
  text: z.string().max(80_000).optional(),
  targetKeyword: z.string().max(120).optional(),
});

const SeoSchema = z.object({
  summary: z.object({
    productName: z.string(),
    currentPositioning: z.string(),
    score: z.number().min(0).max(100),
    verdict: z.string(),
  }),
  keywords: z.object({
    primary: z.array(z.string()).min(3).max(6),
    secondary: z.array(z.string()).min(4).max(10),
    longTail: z.array(z.string()).min(4).max(8),
  }),
  meta: z.object({
    title: z.string().max(70),
    description: z.string().max(170),
    ogTitle: z.string().max(70),
    ogDescription: z.string().max(170),
  }),
  headings: z.object({
    h1: z.string(),
    h2: z.array(z.string()).min(3).max(7),
  }),
  improvements: z
    .array(
      z.object({
        area: z.string(),
        issue: z.string(),
        fix: z.string(),
        impact: z.enum(["high", "medium", "low"]),
      }),
    )
    .min(4)
    .max(8),
  schema: z.object({
    type: z.string(),
    jsonLd: z.string(),
  }),
  contentIdeas: z
    .array(z.object({ title: z.string(), angle: z.string() }))
    .min(3)
    .max(6),
});

export const optimizeSeo = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    getAiModel();

    const { source } = await resolveSource({
      sourceType: data.sourceType,
      url: data.url,
      text: data.text,
    });
    if (source.length < 60) throw new Error("Source too short");

    const model = getAiModel();

    const { output } = await generateText({
      model,
      system: `You are a senior SEO strategist. Produce sharp, search-intent-driven recommendations. Avoid generic advice — every suggestion must reference the actual product. Keywords must be realistic and intent-matched. JSON-LD must be valid stringified JSON.`,
      prompt: `SOURCE:
"""
${source}
"""

${data.targetKeyword ? `Target primary keyword (if reasonable): ${data.targetKeyword}` : ""}

Analyze SEO posture and return a complete optimization package: keywords (primary/secondary/long-tail), meta tags, heading structure, prioritized improvements with impact ratings, schema.org JSON-LD, and content expansion ideas.`,
      output: Output.object({ schema: SeoSchema }),
    });

    return output;
  });

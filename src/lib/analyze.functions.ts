import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getAiModel } from "./ai-model.server";
import {
  enrichOnboardJson,
  OPENOUTREACH_DOCKER_RUN_INTERACTIVE,
} from "./openoutreach.shared";
import { resolveSource } from "./source-ingest.server";

const InputSchema = z.object({
  sourceType: z.enum(["url", "pdf", "text"]),
  url: z.string().url().optional(),
  text: z.string().max(80_000).optional(),
});

const OpenOutreachSchema = z.object({
  campaignName: z.string(),
  productDescription: z.string(),
  campaignObjective: z.string(),
  idealCustomerProfile: z.string(),
  searchKeywords: z.array(z.string()).min(3).max(8),
  outreachAngles: z.array(z.string()).min(2).max(5),
  connectionOpener: z.string(),
});

const CampaignSchema = z.object({
  brief: z.object({
    productName: z.string(),
    oneLiner: z.string(),
    audience: z.string(),
    tone: z.string(),
    pillars: z.array(z.string()).min(3).max(5),
    notes: z.array(z.string()).min(3).max(6),
  }),
  instagram: z.object({
    caption: z.string(),
    hashtags: z.array(z.string()).min(4).max(10),
    carousel: z
      .array(z.object({ title: z.string(), body: z.string() }))
      .min(3)
      .max(5),
  }),
  linkedin: z.object({
    hook: z.string(),
    post: z.string(),
    cta: z.string(),
  }),
  blog: z.object({
    title: z.string(),
    subtitle: z.string(),
    outline: z.array(z.string()).min(4).max(7),
    intro: z.string(),
  }),
  ads: z.object({
    google: z
      .array(z.object({ headline: z.string(), description: z.string() }))
      .min(3)
      .max(4),
    meta: z.object({
      primaryText: z.string(),
      headline: z.string(),
      description: z.string(),
    }),
  }),
  openOutreach: OpenOutreachSchema,
});

export type CampaignResult = z.infer<typeof CampaignSchema>;

export const analyzeProduct = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    getAiModel();

    const { source, label } = await resolveSource(data);
    if (source.length < 60) {
      throw new Error("Source content too short to analyze");
    }

    const model = getAiModel();

    const system = `You are a senior creative director and GTM strategist at a premium brand atelier. You analyze product source material and produce sharp, editorial-quality multi-channel campaign assets AND an OpenOutreach LinkedIn lead-gen configuration.

OpenOutreach is an autonomous LinkedIn outreach engine: it takes product_description + campaign_objective, generates search queries, qualifies leads with ML, sends connection requests, and runs AI follow-ups. Your openOutreach block must be production-ready for that system.

Voice: confident, specific, never generic. No fluff, no clichés like "revolutionary" or "game-changer". Always concrete.`;

    const prompt = `SOURCE (${label}):
"""
${source}
"""

Deconstruct this product. Produce:
1. A creative brief and complete multi-channel campaign (Instagram carousel, LinkedIn thought-leadership post, long-form blog opener, Google + Meta ads).
2. An openOutreach configuration: campaignName, productDescription (detailed, for LLM qualification), campaignObjective (specific ICP + goal), idealCustomerProfile, searchKeywords (LinkedIn search terms), outreachAngles, connectionOpener (short personalized note).

Be specific to THIS product — reference real features and language from the source.`;

    const { output } = await generateText({
      model,
      system,
      prompt,
      output: Output.object({ schema: CampaignSchema }),
    });

    return output;
  });

export function buildOpenOutreachOnboardJson(
  openOutreach: CampaignResult["openOutreach"],
  extras?: { bookingLink?: string; seedUrls?: string },
) {
  return enrichOnboardJson({
    campaign_name: openOutreach.campaignName,
    product_description: openOutreach.productDescription,
    campaign_objective: openOutreach.campaignObjective,
    booking_link: extras?.bookingLink ?? "",
    seed_urls: extras?.seedUrls ?? "",
  });
}

export const OPENOUTREACH_DOCKER_CMD = OPENOUTREACH_DOCKER_RUN_INTERACTIVE;

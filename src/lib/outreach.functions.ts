import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  buildOpenOutreachOnboardJson,
  OPENOUTREACH_DOCKER_CMD,
} from "./analyze.functions";
import { getAiModel } from "./ai-model.server";
import {
  checkOpenOutreachStatus,
  copyOnboardJsonToContainer,
  saveOnboardJsonToDisk,
  startOpenOutreachContainer,
} from "./openoutreach.server";
import { enrichOnboardJson, type OnboardJson } from "./openoutreach.shared";
import { resolveSource } from "./source-ingest.server";

const InputSchema = z.object({
  sourceType: z.enum(["url", "pdf", "text"]),
  url: z.string().url().optional(),
  text: z.string().max(80_000).optional(),
  bookingLink: z.string().url().optional().or(z.literal("")),
  seedUrls: z.string().max(4000).optional(),
});

const OutreachSchema = z.object({
  campaignName: z.string(),
  productDescription: z.string(),
  campaignObjective: z.string(),
  idealCustomerProfile: z.string(),
  searchKeywords: z.array(z.string()).min(3).max(8),
  outreachAngles: z.array(z.string()).min(2).max(5),
  connectionOpener: z.string(),
  followUpMessage: z.string(),
  pipeline: z.object({
    discover: z.string(),
    qualify: z.string(),
    engage: z.string(),
    learn: z.string(),
  }),
});

export type OutreachResult = z.infer<typeof OutreachSchema> & {
  onboardJson: OnboardJson;
  dockerCommand: string;
  cloudCommand: string;
};

export const getOpenOutreachStatus = createServerFn({ method: "GET" }).handler(
  async () => checkOpenOutreachStatus(),
);

export const saveOpenOutreachConfig = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ onboardJson: z.record(z.unknown()) }).parse(input),
  )
  .handler(async ({ data }) => {
    const parsed = z
      .object({
        campaign_name: z.string(),
        product_description: z.string(),
        campaign_objective: z.string(),
        booking_link: z.string().optional(),
        seed_urls: z.string().optional(),
        llm_provider: z.string().optional(),
        llm_api_key: z.string().optional(),
        ai_model: z.string().optional(),
        llm_api_base: z.string().optional(),
        connect_daily_limit: z.number().optional(),
        follow_up_daily_limit: z.number().optional(),
      })
      .parse(data.onboardJson);

    const config = enrichOnboardJson({
      campaign_name: parsed.campaign_name,
      product_description: parsed.product_description,
      campaign_objective: parsed.campaign_objective,
      booking_link: parsed.booking_link ?? "",
      seed_urls: parsed.seed_urls ?? "",
      llm_provider: parsed.llm_provider,
      llm_api_key: parsed.llm_api_key,
      ai_model: parsed.ai_model,
      llm_api_base: parsed.llm_api_base,
      connect_daily_limit: parsed.connect_daily_limit,
      follow_up_daily_limit: parsed.follow_up_daily_limit,
    });

    const { path: savedPath } = await saveOnboardJsonToDisk(config);
    const copy = await copyOnboardJsonToContainer(savedPath);

    return { savedPath, copy };
  });

export const launchOpenOutreachDocker = createServerFn({
  method: "POST",
}).handler(async () => startOpenOutreachContainer());

export const generateOutreachCampaign = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    getAiModel();

    const { source, label } = await resolveSource(data);
    if (source.length < 60) {
      throw new Error("Source content too short to configure outreach");
    }

    const model = getAiModel();

    const { output } = await generateText({
      model,
      system: `You configure OpenOutreach — an autonomous LinkedIn lead-gen engine (https://openoutreach.app). It uses product_description + campaign_objective to generate LinkedIn searches, qualify leads with Bayesian ML, send connection requests, and run AI follow-ups.

Produce production-ready config. Be specific: job titles, company stages, industries, pain points. searchKeywords must be realistic LinkedIn search strings.`,
      prompt: `Product source (${label}):
"""
${source}
"""

Generate a complete OpenOutreach campaign configuration plus pipeline stage descriptions matching OpenOutreach's loop: discover (search LinkedIn for ICP) → qualify (ML + LLM) → engage (personalized connect + follow-up) → learn (Bayesian update from replies).`,
      output: Output.object({ schema: OutreachSchema }),
    });

    const onboardJson = buildOpenOutreachOnboardJson(output, {
      bookingLink: data.bookingLink || undefined,
      seedUrls: data.seedUrls,
    });

    return {
      ...output,
      onboardJson,
      dockerCommand: OPENOUTREACH_DOCKER_CMD,
      cloudCommand: `curl -fsSL https://openoutreach.app/install | sh && openoutreach signup && openoutreach up ./data`,
    } satisfies OutreachResult;
  });

export const configureOutreachFromBrief = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        productName: z.string(),
        oneLiner: z.string(),
        audience: z.string(),
        pillars: z.array(z.string()),
        productDescription: z.string().optional(),
        bookingLink: z.string().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    getAiModel();
    const model = getAiModel();

    const { output } = await generateText({
      model,
      system: `You configure OpenOutreach LinkedIn campaigns from a product brief. Be specific and actionable.`,
      prompt: `Product: ${data.productName}
One-liner: ${data.oneLiner}
Audience: ${data.audience}
Pillars: ${data.pillars.join("; ")}
${data.productDescription ? `\nFull description:\n${data.productDescription}` : ""}

Generate OpenOutreach campaign config.`,
      output: Output.object({ schema: OutreachSchema }),
    });

    return {
      ...output,
      onboardJson: buildOpenOutreachOnboardJson(output, {
        bookingLink: data.bookingLink,
      }),
      dockerCommand: OPENOUTREACH_DOCKER_CMD,
      cloudCommand: `curl -fsSL https://openoutreach.app/install | sh && openoutreach signup && openoutreach up ./data`,
    } satisfies OutreachResult;
  });

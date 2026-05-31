import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";
import { createLovableAiGateway } from "./ai-gateway.server";

export function getAiApiKey(): string {
  const gemini = process.env.GEMINI_API_KEY?.trim();
  if (gemini) return gemini;
  const lovable = process.env.LOVABLE_API_KEY?.trim();
  if (lovable) return lovable;
  throw new Error(
    "Missing AI API key. Set GEMINI_API_KEY (recommended) or LOVABLE_API_KEY in your environment.",
  );
}

export function getAiProvider(): "gemini" | "lovable" {
  return process.env.GEMINI_API_KEY?.trim() ? "gemini" : "lovable";
}

/** Primary model for structured generation (campaign, SEO, compare, outreach). */
export function getAiModel(): LanguageModel {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    const google = createGoogleGenerativeAI({ apiKey: geminiKey });
    return google("gemini-2.5-flash");
  }

  const lovableKey = process.env.LOVABLE_API_KEY?.trim();
  if (lovableKey) {
    return createLovableAiGateway(lovableKey)("google/gemini-3-flash-preview");
  }

  throw new Error(
    "Missing AI API key. Set GEMINI_API_KEY (recommended) or LOVABLE_API_KEY in your environment.",
  );
}

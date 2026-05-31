import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getAiModel } from "./ai-model.server";
import { fetchUrlText } from "./source-ingest.server";
import { researchProduct } from "./web-research.server";

const CompetitorsSchema = z.array(z.string().min(1).max(200)).min(1).max(5);

const InputSchema = z
  .object({
    inputMode: z.enum(["manual", "website"]),
    websiteUrl: z.string().url().optional(),
    product: z.string().max(200).optional(),
    productContext: z.string().max(20_000).optional(),
    competitors: CompetitorsSchema,
    category: z.string().max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.inputMode === "website") {
      if (!data.websiteUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Paste a website URL",
          path: ["websiteUrl"],
        });
      }
    } else if (!data.product?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Name your product",
        path: ["product"],
      });
    }
  });

const ProductProfileSchema = z.object({
  name: z.string(),
  description: z.string(),
  category: z.string(),
  keyFeatures: z.array(z.string()).min(2).max(8),
  targetBuyer: z.string(),
});

const ProductCatalogSchema = z.object({
  companyName: z.string(),
  websiteSummary: z.string(),
  products: z.array(ProductProfileSchema).min(1).max(8),
});

const CompareSchema = z.object({
  category: z.string(),
  summary: z.string(),
  yourProduct: z.object({
    name: z.string(),
    positioning: z.string(),
    pros: z.array(z.string()).min(3).max(8),
    cons: z.array(z.string()).min(2).max(6),
    standout: z.string(),
  }),
  competitors: z
    .array(
      z.object({
        name: z.string(),
        positioning: z.string(),
        pros: z.array(z.string()).min(3).max(8),
        cons: z.array(z.string()).min(2).max(6),
        threat: z.enum(["high", "medium", "low"]),
      }),
    )
    .min(1)
    .max(5),
  matrix: z.object({
    criteria: z.array(z.string()).min(5).max(10),
    rows: z
      .array(
        z.object({
          product: z.string(),
          scores: z.array(z.number().min(0).max(10)),
          note: z.string(),
        }),
      )
      .min(2)
      .max(6),
  }),
  verdict: z.object({
    bestFor: z
      .array(z.object({ product: z.string(), useCase: z.string() }))
      .min(2)
      .max(5),
    recommendation: z.string(),
    gapsToClose: z.array(z.string()).min(2).max(5),
  }),
});

const MultiCompareSchema = z.object({
  inputMode: z.enum(["manual", "website"]),
  sourceUrl: z.string().optional(),
  companyName: z.string().optional(),
  websiteSummary: z.string().optional(),
  detectedProducts: z.array(ProductProfileSchema).optional(),
  comparisons: z.array(CompareSchema).min(1).max(8),
});

export type CompareResult = z.infer<typeof CompareSchema>;
export type MultiCompareResult = z.infer<typeof MultiCompareSchema>;
export type DetectedProduct = z.infer<typeof ProductProfileSchema>;

async function extractProductsFromWebsite(
  url: string,
  pageText: string,
): Promise<z.infer<typeof ProductCatalogSchema>> {
  const model = getAiModel();

  const { output } = await generateText({
    model,
    system: `You analyze company websites and catalog every distinct product, plan, SKU, or service offering visible in the content. If the site sells one product with tiers, list each tier as a separate product. If it's a single-product company, return one product. Be specific — use names and features from the page, not generic labels.`,
    prompt: `Website URL: ${url}

Page content:
"""
${pageText}
"""

Extract the company name, a one-paragraph website summary, and every distinct product/service offering found on this page. For each product include name, description, category, key features, and target buyer.`,
    output: Output.object({ schema: ProductCatalogSchema }),
  });

  return output;
}

async function buildResearchBlocks(
  productName: string,
  category: string | undefined,
  productContext: string | undefined,
  competitors: string[],
): Promise<string> {
  const names = [productName, ...competitors];
  const researchBlocks: string[] = [];

  for (const name of names) {
    try {
      researchBlocks.push(await researchProduct(name, category));
    } catch {
      researchBlocks.push(
        `Product: ${name}\n(No web research available — use general knowledge.)`,
      );
    }
  }

  if (productContext) {
    researchBlocks.unshift(
      `=== Product context (${productName}) ===\n${productContext.slice(0, 12_000)}`,
    );
  }

  return researchBlocks.join("\n\n---\n\n");
}

async function runSingleComparison(input: {
  product: string;
  category?: string;
  productContext?: string;
  competitors: string[];
}): Promise<CompareResult> {
  const researchBlocks = await buildResearchBlocks(
    input.product,
    input.category,
    input.productContext,
    input.competitors,
  );

  const model = getAiModel();

  const { output } = await generateText({
    model,
    system: `You are a product analyst. Compare products with surgical precision using web research: feature-level details, pricing posture, UX, integrations, ecosystem, target buyer. Be honest about weaknesses. Matrix scores are 0-10; scores array length MUST equal criteria array length.`,
    prompt: `Main product: ${input.product}
${input.category ? `Category: ${input.category}` : ""}
Competitors: ${input.competitors.join(", ")}

=== WEB RESEARCH ===
${researchBlocks}

Produce a detailed comparison: positioning, specific pros/cons, scored matrix, verdict with use-case fit and gaps to close.`,
    output: Output.object({ schema: CompareSchema }),
  });

  return output;
}

export const compareProducts = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    getAiModel();

    const competitors = data.competitors.map((c) => c.trim()).filter(Boolean);
    if (competitors.length === 0) {
      throw new Error("Add at least one competitor");
    }

    if (data.inputMode === "manual") {
      const comparison = await runSingleComparison({
        product: data.product!.trim(),
        category: data.category?.trim() || undefined,
        productContext: data.productContext?.trim() || undefined,
        competitors,
      });

      return {
        inputMode: "manual" as const,
        comparisons: [comparison],
      } satisfies MultiCompareResult;
    }

    const url = data.websiteUrl!.trim();
    const pageText = await fetchUrlText(url, 30_000);
    if (pageText.length < 80) {
      throw new Error("Could not extract enough content from that URL");
    }

    const catalog = await extractProductsFromWebsite(url, pageText);

    const comparisons: CompareResult[] = [];
    for (const product of catalog.products) {
      const productContext = [
        `Company: ${catalog.companyName}`,
        `Website summary: ${catalog.websiteSummary}`,
        `Product: ${product.name}`,
        `Description: ${product.description}`,
        `Target buyer: ${product.targetBuyer}`,
        `Key features: ${product.keyFeatures.join("; ")}`,
        data.productContext?.trim()
          ? `Additional notes: ${data.productContext.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const comparison = await runSingleComparison({
        product: product.name,
        category: data.category?.trim() || product.category,
        productContext,
        competitors,
      });
      comparisons.push(comparison);
    }

    return {
      inputMode: "website" as const,
      sourceUrl: url,
      companyName: catalog.companyName,
      websiteSummary: catalog.websiteSummary,
      detectedProducts: catalog.products,
      comparisons,
    } satisfies MultiCompareResult;
  });

/** Preview products detected on a website without running full comparison. */
export const detectWebsiteProducts = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ websiteUrl: z.string().url() }).parse(input),
  )
  .handler(async ({ data }) => {
    getAiModel();
    const pageText = await fetchUrlText(data.websiteUrl, 30_000);
    if (pageText.length < 80) {
      throw new Error("Could not extract enough content from that URL");
    }
    return extractProductsFromWebsite(data.websiteUrl, pageText);
  });

export const OPENOUTREACH_CONTAINER =
  process.env.OPENOUTREACH_CONTAINER_NAME ?? "openoutreach-atelier";
export const OPENOUTREACH_VOLUME =
  process.env.OPENOUTREACH_VOLUME ?? "openoutreach_db";

export const OPENOUTREACH_DOCKER_RUN_INTERACTIVE = `docker run --pull always -it -p 5900:5900 -p 6080:6080 -v ${OPENOUTREACH_VOLUME}:/app --name ${OPENOUTREACH_CONTAINER} ghcr.io/eracle/openoutreach:latest`;

export const OPENOUTREACH_DOCKER_RUN_DETACHED = `docker run --pull always -d -p 5900:5900 -p 6080:6080 -v ${OPENOUTREACH_VOLUME}:/app --name ${OPENOUTREACH_CONTAINER} ghcr.io/eracle/openoutreach:latest`;

export type OnboardJson = {
  campaign_name: string;
  product_description: string;
  campaign_objective: string;
  booking_link: string;
  seed_urls: string;
  llm_provider: string;
  llm_api_key: string;
  ai_model: string;
  llm_api_base: string;
  connect_daily_limit: number;
  follow_up_daily_limit: number;
};

export function enrichOnboardJson(
  base: Omit<
    OnboardJson,
    "llm_provider" | "llm_api_key" | "ai_model" | "llm_api_base"
  > &
    Partial<
      Pick<
        OnboardJson,
        "llm_provider" | "llm_api_key" | "ai_model" | "llm_api_base"
      >
    >,
): OnboardJson {
  const geminiKey =
    typeof process !== "undefined"
      ? process.env.GEMINI_API_KEY?.trim()
      : undefined;
  return {
    campaign_name: base.campaign_name,
    product_description: base.product_description,
    campaign_objective: base.campaign_objective,
    booking_link: base.booking_link ?? "",
    seed_urls: base.seed_urls ?? "",
    llm_provider: base.llm_provider ?? "openai_compatible",
    llm_api_key: base.llm_api_key ?? geminiKey ?? "",
    ai_model: base.ai_model ?? "gemini-2.5-flash",
    llm_api_base:
      base.llm_api_base ??
      "https://generativelanguage.googleapis.com/v1beta/openai/",
    connect_daily_limit: base.connect_daily_limit ?? 20,
    follow_up_daily_limit: base.follow_up_daily_limit ?? 30,
  };
}

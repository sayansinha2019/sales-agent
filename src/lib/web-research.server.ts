import { fetchUrlText, htmlToPlainText } from "./source-ingest.server";

export type WebSearchHit = {
  title: string;
  url: string;
  snippet: string;
};

const SEARCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml",
};

function decodeDdgUrl(href: string): string {
  if (href.startsWith("//duckduckgo.com/l/?")) {
    const u = new URL(`https:${href}`);
    const target = u.searchParams.get("uddg");
    if (target) return decodeURIComponent(target);
  }
  if (href.startsWith("http")) return href;
  return href;
}

function stripTags(html: string): string {
  return htmlToPlainText(html.replace(/<[^>]+>/g, " "));
}

/** DuckDuckGo HTML search — no API key required. */
export async function searchWeb(
  query: string,
  limit = 5,
): Promise<WebSearchHit[]> {
  const res = await fetch(
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    { headers: SEARCH_HEADERS },
  );
  if (!res.ok) throw new Error(`Web search failed (${res.status})`);

  const html = await res.text();
  const hits: WebSearchHit[] = [];
  const blockRegex =
    /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:class="result__snippet"[^>]*>([\s\S]*?)<\/a>|<td[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/td>)/gi;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) && hits.length < limit) {
    const rawUrl = match[1] ?? "";
    const title = stripTags(match[2] ?? "");
    const snippet = stripTags(match[3] ?? match[4] ?? "");
    const url = decodeDdgUrl(rawUrl);
    if (title && url.startsWith("http")) {
      hits.push({ title, url, snippet });
    }
  }

  return hits;
}

export async function researchProduct(
  name: string,
  category?: string,
): Promise<string> {
  const query = `${name} ${category ?? "software"} features pricing reviews integrations`;
  const hits = await searchWeb(query, 4);

  const parts: string[] = [
    `Product: ${name}`,
    category ? `Category: ${category}` : "",
    "",
    "=== Web search results ===",
  ];

  for (const hit of hits) {
    parts.push(`• ${hit.title} (${hit.url})`);
    parts.push(`  ${hit.snippet}`);
  }

  const official = hits.find((h) => {
    const host = h.url.toLowerCase();
    const slug = name.toLowerCase().replace(/\s+/g, "");
    return host.includes(slug) || host.includes(name.toLowerCase().split(" ")[0] ?? "");
  });

  const pageUrl = official?.url ?? hits[0]?.url;
  if (pageUrl) {
    try {
      const pageText = await fetchUrlText(pageUrl, 10_000);
      parts.push("", `=== Page content (${pageUrl}) ===`, pageText);
    } catch {
      // Search snippets are enough fallback
    }
  }

  return parts.filter(Boolean).join("\n").slice(0, 14_000);
}

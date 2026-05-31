const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 AtelierBot/1.0",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

export function htmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchUrlText(url: string, maxChars = 20_000): Promise<string> {
  const res = await fetch(url, { headers: FETCH_HEADERS, redirect: "follow" });
  if (!res.ok) throw new Error(`Failed to fetch URL (${res.status})`);
  const html = await res.text();
  return htmlToPlainText(html).slice(0, maxChars);
}

export async function resolveSource(input: {
  sourceType: "url" | "pdf" | "text";
  url?: string;
  text?: string;
}): Promise<{ source: string; label: string }> {
  if (input.sourceType === "url" && input.url) {
    return { source: await fetchUrlText(input.url), label: input.url };
  }
  if (input.text?.trim()) {
    const label =
      input.sourceType === "pdf" ? "Uploaded PDF" : "Pasted text";
    return { source: input.text.slice(0, 40_000), label };
  }
  throw new Error("Provide a URL or text content");
}

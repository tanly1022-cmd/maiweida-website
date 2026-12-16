const SOURCE_KEY = "maivida-enquiry-source";
const MAX_AGE = 30 * 60 * 1000;
const sources: Record<string, string> = {
  chatgpt: "ChatGPT", "chatgpt.com": "ChatGPT", "www.chatgpt.com": "ChatGPT", "chat.openai.com": "ChatGPT",
  perplexity: "Perplexity", "perplexity.ai": "Perplexity", "www.perplexity.ai": "Perplexity",
  claude: "Claude", "claude.ai": "Claude", "www.claude.ai": "Claude",
  copilot: "Copilot", "copilot.microsoft.com": "Copilot",
  gemini: "Gemini", "gemini.google.com": "Gemini",
  grok: "Grok", "grok.com": "Grok", "www.grok.com": "Grok",
};
const labels = new Set(Object.values(sources));
type SourceStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Retain only a known channel label, never a URL, query, prompt or contact detail. */
export function identifyEnquirySource(href: string, referrer: string): string | undefined {
  try {
    const source = new URL(href).searchParams.get("utm_source")?.trim().toLowerCase();
    if (source && Object.hasOwn(sources, source)) return sources[source];
  } catch { /* A malformed location must not break an enquiry. */ }
  try {
    const url = new URL(referrer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.hostname.includes(".") && Object.hasOwn(sources, url.hostname) ? sources[url.hostname] : undefined;
  } catch { return undefined; }
}

export function savedEnquirySource(storage: SourceStorage, now = Date.now()): string | undefined {
  try {
    const raw = storage.getItem(SOURCE_KEY);
    if (!raw) return undefined;
    const record = raw.length <= 256 ? JSON.parse(raw) : null;
    if (record && labels.has(record.source) && Number.isFinite(record.at) && now >= record.at && now - record.at < MAX_AGE) return record.source;
    storage.removeItem(SOURCE_KEY);
  } catch { /* Storage may be disabled. */ }
  return undefined;
}

export function captureEnquirySource(href: string, referrer: string, storage: SourceStorage, now = Date.now()): string | undefined {
  const source = identifyEnquirySource(href, referrer);
  if (!source) return savedEnquirySource(storage, now);
  try { storage.setItem(SOURCE_KEY, JSON.stringify({ source, at: now })); } catch { /* Optional attribution. */ }
  return source;
}

export function rememberBrowserEnquirySource() {
  try { captureEnquirySource(window.location.href, document.referrer, window.sessionStorage); } catch { /* Enquiries work without storage. */ }
}

export function browserEnquirySource(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try { return savedEnquirySource(window.sessionStorage); } catch { return undefined; }
}

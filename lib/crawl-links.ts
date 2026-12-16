/** Ordinary HTML links only: JSON-LD, scripts and buttons are not navigation edges. */
export function internalLinkPaths(html: string, origin: string, pagePath: string): string[] {
  const paths = new Set<string>();
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  for (const match of markup.matchAll(/<a\b[^>]*\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    try {
      const url = new URL((match[1] ?? match[2]).replace(/&amp;/g, "&"), new URL(pagePath, origin));
      if (url.origin !== origin) continue;
      paths.add(url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`);
    } catch { /* Invalid links cannot make another page reachable. */ }
  }
  return [...paths];
}

export function reachablePagePaths(pages: ReadonlyMap<string, string>, origin: string): Set<string> {
  const reached = new Set<string>();
  const queue = ["/"];
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i];
    if (reached.has(path) || !pages.has(path)) continue;
    reached.add(path);
    for (const link of internalLinkPaths(pages.get(path)!, origin, path)) if (!reached.has(link)) queue.push(link);
  }
  return reached;
}

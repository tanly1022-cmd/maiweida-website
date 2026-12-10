import { catalogueIndex, catalogueRanges, catalogueUrl, CATALOGUE_PATH } from "./catalogue";
export const CATALOGS_PATH = CATALOGUE_PATH;
export const productCatalogs = catalogueRanges.map(range => ({
  id: range.id, number: range.number, title: range.title, description: range.description,
  pages: range.pages, contentPages: range.contentPages, label: range.chinese,
  size: `${range.pages} pages`, url: catalogueUrl(range),
}));
const allowedUrls = new Set([catalogueIndex.url, ...productCatalogs.map(book => book.url)]);
/** No legacy cloud links or environment overrides can reintroduce a retired book. */
export function catalogDownloadUrl(url: string): string | undefined { return allowedUrls.has(url) ? url : undefined; }

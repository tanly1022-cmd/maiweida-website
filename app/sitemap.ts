import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/seo";
import { getAllCatalogueSeries } from "@/lib/catalogue-data";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return buildSitemapEntries(undefined, getAllCatalogueSeries()); }

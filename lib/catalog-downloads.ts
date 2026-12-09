export const CATALOGS_PATH = "/catalogs/";

function catalogUrl(override: string | undefined, fallback: string): string {
  if (!override?.trim()) return fallback;
  const url = new URL(override.trim());
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Catalog links must use a public HTTPS URL.");
  return url.href;
}

export function catalogDownloadUrl(url: string): string | undefined {
  const source = new URL(url);
  const id = source.hostname === "drive.google.com" && source.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)(?:\/|$)/)?.[1];
  if (id) return `https://drive.google.com/uc?export=download&id=${id}`;
  return source.pathname.toLowerCase().endsWith(".pdf") ? source.href : undefined;
}

export const productCatalogs = [
  { id: "comprehensive", title: "Comprehensive Product Catalog", description: "An overview of MAIVIDA product categories and solutions.", size: "163.5 MB", label: "Complete range", url: catalogUrl(process.env.NEXT_PUBLIC_CATALOG_COMPREHENSIVE_URL, "https://drive.google.com/file/d/1ypTsaZkS6xG3kCnr92GDJm8GSK7yUoDK/view?usp=drive_link") },
  { id: "cutting-tools", title: "Carbide Cutting Tools", description: "Cutting-tool ranges, including carbide tools and related products.", size: "38 MB", label: "Machining", url: catalogUrl(process.env.NEXT_PUBLIC_CATALOG_CUTTING_TOOLS_URL, "https://drive.google.com/file/d/1zHKcAE0-O_RYGUdxld2KVx8vDZyZsVvc/view?usp=drive_link") },
  { id: "mining", title: "Mining & Construction Tools", description: "Carbide products for mining, construction and related applications.", size: "20.7 MB", label: "Mining & construction", url: catalogUrl(process.env.NEXT_PUBLIC_CATALOG_MINING_URL, "https://drive.google.com/file/d/1qYGap9VCnejLN423YKVjPsUDCXYRRj_Z/view?usp=drive_link") },
  { id: "rods", title: "Carbide Rods", description: "MAIVIDA hard-alloy rod product information.", size: "15.8 MB", label: "Rod references", url: catalogUrl(process.env.NEXT_PUBLIC_CATALOG_RODS_URL, "https://drive.google.com/file/d/1uo0TOC_dONQWQtgeiro2WKu1k6xSJ6gd/view?usp=drive_link") },
];

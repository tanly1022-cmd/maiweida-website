import type { Product } from "./catalog-core";

export const END_MILLS_PATH = "/solid-carbide-end-mills/";
export const END_MILLS_TITLE = "Solid Carbide End Mills";
export const END_MILLS_DESCRIPTION = "Compare solid carbide square, ball nose, corner radius and aluminum end mills from MAIVIDA. View catalog dimensions and request a quote from Zhuzhou, China.";

export const END_MILL_FAMILIES = [
  { id: "square-end-mills", title: "Square End Mills", description: "Square-end geometry for shoulders, side milling and slots. Compare the standard and extended series below by cutting diameter, flute length and shank size." },
  { id: "ball-nose-end-mills", title: "Ball Nose End Mills", description: "Ball-nose geometry for contoured surfaces and profile machining. Open a series to compare the catalog tip radius, cutting diameter and length combinations." },
  { id: "corner-radius-end-mills", title: "Corner Radius End Mills", description: "Corner-radius geometry for shoulders and profiles. Check the R dimension in the model table; radius options vary with the selected diameter and series." },
  { id: "aluminum-end-mills", title: "Aluminum End Mills", description: "The JNM-3P series uses three-flute square-end geometry for aluminum machining. Compare its listed dimensions and share your workpiece and machining conditions." },
] as const;

export function featuredEndMills(products: Product[]): Product[] {
  return END_MILL_FAMILIES.flatMap(family => {
    const product = products.find(item => item.endMill && item.categoryId === family.id && item.endMill.length === "Standard")
      ?? products.find(item => item.endMill && item.categoryId === family.id);
    return product ? [product] : [];
  });
}

export type EndMillFilters = { category?: string; length?: string; diameter?: string; flutes?: string; query?: string };

export function filterEndMillSeries(products: Product[], filters: EndMillFilters): Product[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  return products.filter(product => {
    const series = product.endMill;
    if (!series || !END_MILL_FAMILIES.some(family => family.id === product.categoryId)) return false;
    if (filters.category && product.categoryId !== filters.category) return false;
    if (filters.length && series.length !== filters.length) return false;
    const seriesMatches = [product.model, product.name].some(text => text?.toLowerCase().includes(query));
    // Every dimensional condition must hold on the same real catalog row.
    return series.variants.some(variant => (!filters.diameter || variant.diameter === Number(filters.diameter))
      && (!filters.flutes || variant.flutes === Number(filters.flutes))
      && (!query || seriesMatches || variant.model.toLowerCase().includes(query)));
  });
}

function range(values: number[]): string {
  const min = Math.min(...values), max = Math.max(...values);
  return min === max ? String(min) : `${min}–${max}`;
}

// These are the endpoints of listed dimensions, not a promise of every intermediate size.
export function endMillSummary(product: Product) {
  const variants = product.endMill?.variants;
  if (!variants?.length) return undefined;
  return {
    diameter: range(variants.map(v => v.diameter)),
    fluteLength: range(variants.map(v => v.fluteLength)),
    overallLength: range(variants.map(v => v.overallLength)),
    shankDiameter: range(variants.map(v => v.shankDiameter)),
    flutes: [...new Set(variants.map(v => v.flutes))].sort((a, b) => a - b).join("/"),
    options: variants.length,
  };
}

export function endMillHeading(product: Product): string {
  return `${product.model} Solid Carbide ${product.name || "End Mills"}`;
}

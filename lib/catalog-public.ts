import type { Product } from "./catalog-core";

/** List data only. Never spread a detail record across the client boundary. */
export type PublicCard = Pick<Product, "id" | "model" | "name" | "category" | "categoryId" | "categoryParent" | "categoryParentId" | "image" | "isFamilyReference" | "insertFamily" | "insertSeries"> & {
  cardKind: "standard" | "insert" | "end-mill" | "mining";
  models?: string[];
  endMill?: { geometry: string; length: string; count: number; diameter: [number, number] };
  miningTool?: { appearanceId?: string; appearanceName?: string; count: number; diameter: [number, number] };
};

export function toPublicCard(product: Product): PublicCard {
  const { id, model, name, category, categoryId, categoryParent, categoryParentId, image, isFamilyReference, insertFamily, insertSeries } = product;
  const card: PublicCard = { id, model, name, category, categoryId, categoryParent, categoryParentId, image, isFamilyReference, insertFamily, insertSeries,
    cardKind: product.endMill ? "end-mill" : product.miningTool ? "mining" : insertFamily ? "insert" : "standard" };
  if (product.endMill) {
    const series = product.endMill, diameters = series.variants.map(v => v.diameter);
    card.endMill = { geometry: series.geometry, length: series.length, count: series.variants.length, diameter: [Math.min(...diameters), Math.max(...diameters)] };
    card.models = series.variants.map(v => v.model);
  }
  if (product.miningTool) {
    const series = product.miningTool, diameters = series.variants.map(v => Number(v.values[0]));
    card.miningTool = { appearanceId: series.appearanceId, appearanceName: series.appearanceName, count: series.variants.length, diameter: [Math.min(...diameters), Math.max(...diameters)] };
    card.models = series.variants.map(v => v.model);
  }
  return card;
}

export function filterPublicCards(products: PublicCard[], query: string, category: string): PublicCard[] {
  const words = query.toLocaleLowerCase("en").trim().split(/\s+/).filter(Boolean);
  return products.filter(p => (!category || [p.category, p.categoryId, p.categoryParent, p.categoryParentId].includes(category)) &&
    words.every(word => [p.model, p.name, p.category, p.categoryParent, p.miningTool?.appearanceName, ...(p.models ?? [])].filter(Boolean).join(" ").toLocaleLowerCase("en").includes(word)));
}

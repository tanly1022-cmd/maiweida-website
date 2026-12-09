import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { normalizeCatalog, normalizeCategories, populatedCategories } from "./catalog-core";

// Read on the server only, including private catalog image provenance. Never import raw source rows on the client.
const rawCategories: unknown = JSON.parse(readFileSync(join(process.cwd(), "data/categories.json"), "utf8").replace(/^\uFEFF/, ""));
const rawProducts: unknown = JSON.parse(readFileSync(join(process.cwd(), "data/products.json"), "utf8").replace(/^\uFEFF/, ""));
const rawEndMills: unknown = JSON.parse(readFileSync(join(process.cwd(), "data/end-mills.json"), "utf8"));
const rawMiningTools: unknown = JSON.parse(readFileSync(join(process.cwd(), "data/mining-tools.json"), "utf8"));
if (!Array.isArray(rawProducts) || !Array.isArray(rawEndMills) || !Array.isArray(rawMiningTools)) throw new Error("Catalog sources must be arrays.");
export const categories = normalizeCategories(rawCategories);
export const products = normalizeCatalog([...rawProducts, ...rawEndMills, ...rawMiningTools], categories).map(product => ({
  ...product,
  image: product.image && existsSync(join(process.cwd(), "public", product.image)) ? product.image : undefined,
  drawing: product.drawing && existsSync(join(process.cwd(), "public", product.drawing)) ? product.drawing : undefined,
  pdf: product.pdf && existsSync(join(process.cwd(), "public", product.pdf)) ? product.pdf : undefined
})).filter(product => !product.isFamilyReference || !!product.image);
export const navigationCategories = populatedCategories(categories, products);
export const categoryCounts: Record<string, number> = Object.fromEntries(navigationCategories.flatMap(p => [[p.name, p.count], ...p.children.map(c => [c.name, c.count])]));
export function getProduct(id: string) { return products.find(p => p.id === id); }
export function getFeaturedProducts() {
  // Deliberate category/model picks, never whichever records happen to come first.
  const picks = [
    { category: "drilling-tools", id: "mwd-p123-family-01", model: "UD20" },
    { category: "tooling-systems", id: "mwd-p143-t01-r002-c01", model: "BT30-ER16-70" },
  ];
  return picks.map(pick => {
    const product = products.find(item => item.categoryParentId === pick.category && item.id === pick.id && item.model === pick.model && item.image);
    if (!product) throw new Error("Missing featured catalog model: " + pick.model);
    return product;
  });
}

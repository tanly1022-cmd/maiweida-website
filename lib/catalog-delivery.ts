import { createHash } from "node:crypto";
import { groupProducts } from "./catalog-core";
import type { PublicCard } from "./catalog-public";
import { encodeCardShard, type CatalogDelivery } from "./catalog-card-shards";

export const CATALOG_PAGE_SIZE = 24;
export function createCatalogDelivery(cards: PublicCard[]) {
  // Balance the current 1,860 records into four 465-record shards.
  const size = Math.ceil(cards.length / Math.max(1, Math.ceil(cards.length / 500)));
  const version = createHash("sha256").update(JSON.stringify(cards)).digest("hex").slice(0, 12);
  const chunks = Array.from({ length: Math.ceil(cards.length / size) }, (_, index) => cards.slice(index * size, (index + 1) * size));
  const groups = groupProducts(cards), indices = new Map(cards.map((card, index) => [card.id, index]));
  const manifest: CatalogDelivery = {
    totalProducts: cards.length, totalGroups: groups.length,
    shards: chunks.map((chunk, index) => ({ url: `/data/catalog-cards-${index + 1}.json?v=${version}`, start: index * size, count: chunk.length,
      categoryIds: [...new Set(chunk.flatMap(card => [card.categoryId, card.categoryParentId].filter((id): id is string => !!id)))] })),
    pages: Array.from({ length: Math.ceil(groups.length / CATALOG_PAGE_SIZE) }, (_, index) => {
      const rows = groups.slice(index * CATALOG_PAGE_SIZE, (index + 1) * CATALOG_PAGE_SIZE).flatMap(group => group.variants.map(card => indices.get(card.id)!));
      return { rows, shards: [...new Set(rows.map(row => Math.floor(row / size)))] };
    }),
  };
  const firstRows = new Set(manifest.pages[0]?.rows ?? []);
  return { manifest, initialCards: cards.filter((_, index) => firstRows.has(index)), shards: chunks.map(encodeCardShard) };
}

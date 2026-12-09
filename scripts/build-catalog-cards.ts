import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeCatalog, normalizeCategories } from "../lib/catalog-core";
import { toPublicCard } from "../lib/catalog-public";
import { createCatalogDelivery } from "../lib/catalog-delivery";

const read = (name: string) => JSON.parse(readFileSync(join("data", name + ".json"), "utf8").replace(/^\uFEFF/, ""));
const categories = normalizeCategories(read("categories"));
const products = normalizeCatalog([...read("products"), ...read("end-mills"), ...read("mining-tools")], categories).map(product => ({
  ...product, image: product.image && existsSync(join("public", product.image)) ? product.image : undefined,
})).filter(product => !product.isFamilyReference || !!product.image);
const { manifest, shards } = createCatalogDelivery(products.map(toPublicCard));
const directory = join("public", "data");
mkdirSync(directory, { recursive: true });
const expected = new Set(shards.map((_, index) => `catalog-cards-${index + 1}.json`));
// Only delete obsolete files owned by this generator; never touch other data.
for (const name of readdirSync(directory)) if (/^catalog-cards-\d+\.json$/.test(name) && !expected.has(name)) unlinkSync(join(directory, name));
const sizes = shards.map((shard, index) => {
  const json = JSON.stringify(shard), bytes = Buffer.byteLength(json);
  assert.ok(bytes < 100_000, `Catalog shard ${index + 1} exceeds 100 KB: ${bytes}`);
  assert.doesNotMatch(json, /[\u3400-\u9fff]|"(?:description|specs|grades|drawing|pdf|sourcePage|needsReview|[^" ]*_zh)"/u);
  writeFileSync(join(directory, `catalog-cards-${index + 1}.json`), json + "\n");
  return { file: `catalog-cards-${index + 1}.json`, records: shard.cards.length, bytes: bytes + 1 };
});
console.log(JSON.stringify({ products: manifest.totalProducts, groups: manifest.totalGroups, shards: sizes }, null, 2));

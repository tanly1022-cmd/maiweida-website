import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { normalizeCatalog, normalizeCategories, groupProducts } from "../lib/catalog-core";
import { productMetadata } from "../lib/seo";
import { toPublicCard, filterPublicCards } from "../lib/catalog-public";
import { createCatalogDelivery } from "../lib/catalog-delivery";
import { decodeCardShard } from "../lib/catalog-card-shards";
import { HomeHero } from "../components/home-hero";
const read = (file: string) => readFileSync(file, "utf8").replace(/^\uFEFF/, "");
const json = (file: string) => JSON.parse(read(file));
const categories = normalizeCategories(json("data/categories.json"));
const products = normalizeCatalog(["products", "end-mills", "mining-tools"].flatMap(name => json(`data/${name}.json`)), categories).map(p => ({ ...p, image: p.image && existsSync(join("public", p.image)) ? p.image : undefined })).filter(p => !p.isFamilyReference || !!p.image);
const cards = products.map(toPublicCard), delivery = createCatalogDelivery(cards);

test("public list allowlist excludes all specifications, grades, sources and private fields", () => {
  assert.equal(cards.length, 1860);
  const forbidden = /^(description|specs|grades|drawing|pdf|sourcePage|gradeRecommendations|needsReview|source_reference|.*_zh.*)$/;
  function check(value: unknown) {
    if (!value || typeof value !== "object") return;
    for (const [key, item] of Object.entries(value)) { assert.doesNotMatch(key, forbidden); check(item); }
  }
  check(cards);
  assert.doesNotMatch(JSON.stringify(cards), /[\u3400-\u9fff]/u);
});
test("compact grouping retains every original group, representative and variant in order", () => {
  const shape = (groups: ReturnType<typeof groupProducts>) => groups.map(g => [g.key, g.product.id, g.variants.map(p => p.id)]);
  assert.deepEqual(shape(groupProducts(cards)), shape(groupProducts(products)));
  assert.equal(groupProducts(cards).length, 620);
});
test("every catalog model, including end mill/mining variant codes, remains searchable globally", () => {
  for (const p of products) for (const model of [p.model, ...(p.endMill?.variants.map(v => v.model) ?? []), ...(p.miningTool?.variants.map(v => v.model) ?? [])]) {
    assert.ok(filterPublicCards(cards, model, "").some(found => found.id === p.id), model);
  }
});
test("four balanced JSON shards are lossless, 400-500 rows each and below decimal 100 KB", () => {
  assert.equal(delivery.shards.length, 4);
  for (const shard of delivery.shards) {
    assert.ok(shard.cards.length >= 400 && shard.cards.length <= 500);
    assert.ok(Buffer.byteLength(JSON.stringify(shard)) + 1 < 100_000);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(delivery.shards.flatMap(decodeCardShard))), JSON.parse(JSON.stringify(cards)));
});
test("SSR embeds only 24 complete groups; page manifests retain every model exactly once", () => {
  assert.equal(groupProducts(delivery.initialCards).length, 24);
  const rows = delivery.manifest.pages.flatMap(page => page.rows);
  assert.equal(new Set(rows).size, cards.length);
  assert.equal(rows.length, cards.length);
  for (const [page, slice] of delivery.manifest.pages.entries()) {
    const selected = new Set(slice.rows);
    const loaded = slice.shards.flatMap(index => decodeCardShard(delivery.shards[index]).filter((_, offset) => selected.has(delivery.manifest.shards[index].start + offset)));
    assert.deepEqual(groupProducts(loaded).map(g => g.key), groupProducts(cards).slice(page * 24, (page + 1) * 24).map(g => g.key));
  }
});
test("no-JS server hero keeps muted autoplay video but renders no mute button", () => {
  const html = renderToStaticMarkup(createElement(HomeHero));
  assert.match(html, /<video[^>]+muted/);
  assert.doesNotMatch(html, /<button/);
  assert.match(html, /Watch full screen ↗/);
  assert.match(html, /text-\[13px\]/);
});
test("v5 prioritises terms while preserving all six original terms verbatim", () => {
  const home = read("app/page.tsx");
  assert.ok(home.indexOf('id="terms"') < home.indexOf('id="how-to-start"'));
  assert.ok(home.indexOf('id="how-to-start"') < home.indexOf('id="featured-models"'));
  for (const value of ["Within 2 working days, with a fit / no-fit answer before any price.", "10 pcs per standard model. One piece for a trial cut.", "15-25 days after drawing approval, standard models from stock where available.", "FOB, CIF or DDP - quoted against your forwarder and destination, not fixed in advance.", "Written on the quotation and fixed before the order. Trial orders are welcome.", "Individual tube, then export carton. Neutral packing on request."]) assert.ok(home.includes(value));
});
test("SEO differentiates true dimensions/provenance without inventing facts for identical rows", () => {
  const snippets = new Map<string, string[]>();
  for (const product of products) {
    const text = productMetadata(product).description!;
    snippets.set(text, [...(snippets.get(text) ?? []), product.id]);
  }
  const duplicatePages = [...snippets.values()].filter(ids => ids.length > 1).reduce((sum, ids) => sum + ids.length, 0);
  assert.equal(duplicatePages, 32);
  const repeatedModel = products.filter(p => p.model === "DIN69871.A50-B16-45");
  assert.equal(new Set(repeatedModel.map(p => productMetadata(p).description)).size, 2);
  assert.ok(productMetadata(products.find(p => p.id === "mwd-p045-family-01")!).description!.includes("Catalog page 45."));
});

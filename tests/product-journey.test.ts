import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { normalizeCatalog, normalizeCategories } from "../lib/catalog-core";
import { END_MILL_FAMILIES, featuredEndMills, filterEndMillSeries } from "../lib/end-mill-catalog";
import { CATALOGS_PATH, catalogDownloadUrl, productCatalogs } from "../lib/catalog-downloads";
import { buildSitemapEntries, canonicalUrl } from "../lib/seo";
import { CatalogDownloads } from "../components/catalog-downloads";
import { EndMillRelated } from "../components/end-mill-related";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const products = normalizeCatalog(read("data/end-mills.json"), normalizeCategories(read("data/categories.json")));

test("homepage recommends one real standard end mill from each geometry", () => {
  const featured = featuredEndMills(products);
  assert.deepEqual(featured.map(product => product.categoryId), END_MILL_FAMILIES.map(family => family.id));
  assert.ok(featured.every(product => product.endMill!.length === "Standard"));
  assert.deepEqual(featuredEndMills([]), []);
});

test("all 313 catalog options remain findable using combined exact-row filters", () => {
  assert.equal(filterEndMillSeries(products, {}).length, 17);
  for (const product of products) for (const variant of product.endMill!.variants) {
    const result = filterEndMillSeries(products, { category: product.categoryId, length: product.endMill!.length, diameter: String(variant.diameter), flutes: String(variant.flutes), query: variant.model });
    assert.ok(result.some(item => item.id === product.id), variant.model);
  }
  assert.deepEqual(filterEndMillSeries(products, { diameter: "9999" }), []);
  assert.deepEqual(filterEndMillSeries(products, { category: "missing" }), []);
});

test("filters never combine diameter, flute count or model from different rows", () => {
  const product = { ...products[0], endMill: { ...products[0].endMill!, variants: [
    { ...products[0].endMill!.variants[0], id: "a", model: "FIRST", diameter: 6, flutes: 2 },
    { ...products[0].endMill!.variants[1], id: "b", model: "SECOND", diameter: 10, flutes: 4 },
  ] } };
  assert.deepEqual(filterEndMillSeries([product], { diameter: "6", flutes: "4" }), []);
  assert.deepEqual(filterEndMillSeries([product], { diameter: "10", query: "FIRST" }), []);
  assert.equal(filterEndMillSeries([product], { diameter: "10", flutes: "4", query: "second" }).length, 1);
});

test("four catalog resources retain reading links, matching download IDs and the legacy section anchor", () => {
  assert.equal(productCatalogs.length, 4);
  const html = renderToStaticMarkup(createElement(CatalogDownloads));
  assert.match(html, /id="product-catalogs"/);
  for (const catalog of productCatalogs) {
    const url = new URL(catalog.url), download = catalogDownloadUrl(catalog.url);
    assert.equal(url.protocol, "https:");
    assert.ok(html.includes(catalog.title.replaceAll("&", "&amp;")));
    assert.ok(html.includes(`href="${catalog.url.replaceAll("&", "&amp;")}"`));
    if (url.hostname === "drive.google.com") {
      assert.ok(download);
      assert.equal(new URL(download).searchParams.get("id"), url.pathname.split("/")[3]);
    }
  }
  assert.equal(catalogDownloadUrl("https://example.com/catalog.pdf"), "https://example.com/catalog.pdf");
  assert.equal(catalogDownloadUrl("https://example.com/catalog"), undefined);
  assert.equal(catalogDownloadUrl("https://example.com/file/d/unrelated/view"), undefined);
  const urls = buildSitemapEntries(products).map(entry => entry.url);
  assert.equal(urls.filter(url => url === canonicalUrl(CATALOGS_PATH)).length, 1);
});

test("related series stay in the selected geometry, preserve distinct series and link to catalogs", () => {
  for (const product of products) {
    const html = renderToStaticMarkup(createElement(EndMillRelated, { product, products }));
    for (const candidate of products) {
      const expected = candidate.id !== product.id && candidate.categoryId === product.categoryId;
      assert.equal(html.includes(`href="/products/${candidate.id}/"`) || html.includes(`href="/products/${candidate.id}"`), expected, candidate.id);
    }
    assert.match(html, /href="\/catalogs\/?"/);
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogueInsertBrowser } from "../components/catalogue-insert-browser";
import { CatalogueProductCard } from "../components/catalogue-product-card";
import { CatalogueSpecifications } from "../components/catalogue-specifications";
import { catalogueRanges, catalogueRows, catalogueUrl, type CatalogueRange, type CatalogueSeries } from "../lib/catalogue";
import { seriesPath } from "../lib/catalogue-products";
import { checkCatalogueRange } from "../scripts/lib/check-catalogue-range";

const source: CatalogueSeries[] = JSON.parse(readFileSync("data/catalogue-series.json", "utf8"));
function rangeHtml(range: CatalogueRange, items: CatalogueSeries[]) {
  const schema = { "@type": "CollectionPage", mainEntity: { itemListElement: items.map((item, index) => ({ position: index + 1, url: `https://maivida.com${seriesPath(item)}` })) } };
  const cards = items.length > 12 ? renderToStaticMarkup(createElement(CatalogueInsertBrowser, { items }))
    : items.map(item => renderToStaticMarkup(createElement(CatalogueProductCard, { item }))).join("");
  const rows = catalogueRows(items);
  const comparison = range.id !== "inserts" && range.id !== "solid-carbide" && rows.length
    ? `<section id="specifications">${renderToStaticMarkup(createElement(CatalogueSpecifications, { rows, category: range.title }))}</section>` : "";
  return `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
    + (items.length ? `<section id="featured-series">${cards}</section>` : '<section id="range-availability">No models currently listed</section>')
    + comparison + `<section id="range-download"><a href="${catalogueUrl(range)}">PDF · ${range.pages} pages</a></section><section id="range-enquiry"></section>`;
}

test("export validation accepts real paginated cards, detail discovery, insert pages and empty ranges", () => {
  for (const range of catalogueRanges) {
    const items = source.filter(item => item.category === range.id);
    checkCatalogueRange(rangeHtml(range, items), range, items);
  }
});

test("pagination still rejects missing first-page images, broken detail links and undiscoverable later products", () => {
  const range = catalogueRanges.find(range => range.id === "turning")!;
  const items = source.filter(item => item.category === range.id);
  const html = rangeHtml(range, items);
  assert.ok(items.length > 12);
  assert.ok(!html.includes(`href="${seriesPath(items[12]).replace(/\/$/, "")}`));
  assert.throws(() => checkCatalogueRange(html.replace(`src="${items[0].image}"`, 'src="/missing.webp"'), range, items), /missing visible image/);
  const brokenLinks = html.replaceAll(`href="${seriesPath(items[0])}"`, 'href="/missing/"')
    .replaceAll(`href="${seriesPath(items[0]).replace(/\/$/, "")}"`, 'href="/missing/"');
  assert.throws(() => checkCatalogueRange(brokenLinks, range, items), /missing visible detail link/);
  assert.throws(() => checkCatalogueRange(html.replace(`https://maivida.com${seriesPath(items[12])}`, "https://maivida.com/missing/"), range, items), /incomplete product discovery list/);
  assert.throws(() => checkCatalogueRange(html.replace("Page 1 of", "Page 2 of"), range, items), /wrong pagination count/);
});

test("export validation requires comparison tables only where verified model rows are displayed", () => {
  const range = catalogueRanges.find(range => range.id === "turning")!;
  const items = source.filter(item => item.category === range.id && item.models.length);
  assert.ok(items.length);
  assert.throws(() => checkCatalogueRange(rangeHtml(range, items).replace('id="specifications"', 'id="missing"'), range, items), /comparison table/);
  const tableOnly = source.filter(item => item.category === range.id && !item.models.length);
  assert.ok(tableOnly.length);
  checkCatalogueRange(rangeHtml(range, tableOnly), range, tableOnly);
});

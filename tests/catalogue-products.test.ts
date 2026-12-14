import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogueModelSelector } from "../components/catalogue-model-selector";
import { CatalogueProductCard } from "../components/catalogue-product-card";
import { modelEnquiryPath, selectedGrade, seriesPath, seriesSchema, seriesSlug } from "../lib/catalogue-products";
import { catalogueRanges, type CatalogueSeries } from "../lib/catalogue";
import { buildSitemapEntries, canonicalUrl, STATIC_PAGE_PATHS } from "../lib/seo";
import source from "../data/catalogue-series.json";

const series = source as CatalogueSeries[];
const cnmg = series.find(item => item.code === "CNMG-PM4")!;

test("each approved family has one stable detail URL, not a separate card per size", () => {
  assert.equal(series.length, 389);
  assert.equal(new Set(series.map(seriesPath)).size, series.length);
  assert.equal(seriesPath(cnmg), "/products/inserts/cnmg-pm4/");
  assert.equal(seriesSlug("BT-ER"), "bt-er");
  for (const item of series) {
    assert.ok(catalogueRanges.some(range => range.id === item.category));
    const card = renderToStaticMarkup(createElement(CatalogueProductCard, { item }));
    assert.ok(card.includes(`href="${seriesPath(item)}"`) || card.includes(`href="${seriesPath(item).replace(/\/$/, "")}"`));
    assert.ok(card.includes(`src="${item.image}"`));
    assert.match(card, /View product &amp; specifications/);
  }
});

test("model selector server-renders readable parameters and only reviewed model/grade combinations", () => {
  const html = renderToStaticMarkup(createElement(CatalogueModelSelector, { series: cnmg }));
  for (const model of cnmg.models) assert.ok(html.includes(model.model));
  for (const grade of cnmg.models[0].grades!) assert.ok(html.includes(`value="${grade}"`));
  assert.match(html, /Inscribed circle/);
  assert.match(html, /12.70 mm/);
  assert.match(html, /Nose radius/);
  assert.match(html, /0.4 mm/);
  assert.match(html, /aria-live="polite"/);
  assert.doesNotMatch(html, /hnsant|jgcarbide|sourcePage|sourceImage|sha256/);
});

test("a grade selected on one model cannot leak to an incompatible model", () => {
  assert.equal(selectedGrade({ ...cnmg.models[0], grades: ["A", "B"] }, "B"), "B");
  assert.equal(selectedGrade({ ...cnmg.models[0], grades: ["C"] }, "B"), "C");
  assert.equal(selectedGrade({ ...cnmg.models[0], grades: undefined }, "B"), "");
});

test("model and grade survive contextual enquiry URLs, including punctuation", () => {
  const url = new URL(modelEnquiryPath("CNMG120408-PM4", "JGP25T"), "https://maivida.com");
  assert.equal(url.pathname, "/contact/");
  assert.equal(url.searchParams.get("model"), "CNMG120408-PM4 / Grade: JGP25T");
  const special = new URL(modelEnquiryPath("A&B / #1", "G+2"), "https://maivida.com");
  assert.equal(special.searchParams.get("model"), "A&B / #1 / Grade: G+2");
  assert.equal(special.hash, "");
});

test("verified CNMG dimensions remain exact and unverified RDMT dimensions are not invented", () => {
  assert.deepEqual(cnmg.models.map(model => model.model), ["CNMG120404-PM4", "CNMG120408-PM4", "CNMG120412-PM4"]);
  assert.deepEqual(cnmg.models.map(model => model.specifications!.find(spec => spec.label === "Nose radius (Re)")!.value), ["0.4 mm", "0.8 mm", "1.2 mm"]);
  assert.equal(cnmg.pdfPage, 11);
  const rdmt = series.find(item => item.code === "RDMT-TN")!;
  assert.equal(rdmt.pdfPage, undefined);
  assert.deepEqual(rdmt.models[0].grades, ["JGA10A"]);
  assert.match(rdmt.models[0].dimensions, /not verified/);
  assert.ok(rdmt.models[0].specifications!.every(spec => !/\d/.test(spec.value)));
});

test("detail schema and sitemap include only reviewed series without reviving retired model URLs", () => {
  const urls = buildSitemapEntries([{ id: "retired-product" }], series).map(entry => entry.url);
  assert.equal(urls.length, STATIC_PAGE_PATHS.length + series.length);
  for (const item of series) {
    assert.ok(urls.includes(canonicalUrl(seriesPath(item))));
    const schema = seriesSchema(item, "https://maivida.com");
    assert.equal(schema["@type"], "ProductGroup");
    assert.equal(schema.url, canonicalUrl(seriesPath(item)));
    assert.deepEqual((schema.hasVariant ?? []).map(model => model.model), item.models.map(model => model.model));
    assert.doesNotMatch(JSON.stringify(schema), /"offers"|"aggregateRating"|"review"|hnsant|jgcarbide/);
  }
  assert.ok(!urls.some(url => url.includes("retired-product")));
});

test("static detail routes are explicitly generated and unavailable model URLs return not found", () => {
  const route = readFileSync("app/products/[range]/[series]/page.tsx", "utf8");
  assert.match(route, /generateStaticParams/);
  assert.match(route, /dynamicParams = false/);
  assert.match(route, /notFound\(\)/);
  assert.match(route, /params: Promise/);
  assert.match(route, /id="model-specifications"/);
  assert.match(route, /Open catalogue \(PDF\)/);
});

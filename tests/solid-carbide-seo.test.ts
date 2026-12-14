import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import source from "../data/catalogue-series.json";
import type { CatalogueSeries } from "../lib/catalogue";
import { solidCarbideSummary } from "../lib/solid-carbide-content";
import { seriesPath, seriesSchema } from "../lib/catalogue-products";
import { buildSitemapEntries, seriesMetadata } from "../lib/seo";
import { breadcrumbSchema } from "../lib/breadcrumbs";
import { Breadcrumbs } from "../components/ui";
import { SolidCarbideGuide } from "../components/solid-carbide-guide";

const series = (source as CatalogueSeries[]).filter(item => item.category === "solid-carbide");

test("all solid carbide snippets reflect their reviewed diameter range and application", () => {
  const descriptions = new Set<string>();
  for (const item of series) {
    const summary = solidCarbideSummary(item)!;
    const diameters = item.models.map(model => parseFloat(model.specifications!.find(spec => /^Cutting diameter/.test(spec.label))!.value));
    const min = Math.min(...diameters), max = Math.max(...diameters);
    assert.equal(summary.diameter, `${min}${min === max ? "" : `–${max}`} mm`);
    const metadata = seriesMetadata(item);
    assert.ok(metadata.description!.includes(`Cutting diameters ${summary.diameter}.`), item.code);
    assert.ok(metadata.description!.includes(`${item.models.length} model options`), item.code);
    assert.ok(String(metadata.title).includes("Solid Carbide"));
    assert.ok(String(metadata.title).includes(item.code));
    assert.equal(String(metadata.title).includes("for Aluminum"), item.code.startsWith("AL-"));
    assert.doesNotMatch(metadata.description!, /in stock|HRC|TiAlN|certified|guaranteed|factory|manufacturer|USD|\$/i);
    descriptions.add(metadata.description!);
  }
  assert.equal(descriptions.size, 32);
  assert.equal(solidCarbideSummary((source as CatalogueSeries[]).find(item => item.category === "inserts")!), undefined);
});

test("missing dimensions do not generate a partial or guessed diameter range", () => {
  const original = series[0];
  const incomplete = { ...original, models: [original.models[0], { ...original.models[1], specifications: [] }] };
  const summary = solidCarbideSummary(incomplete)!;
  assert.equal(summary.diameter, undefined);
  assert.doesNotMatch(summary.description, /Cutting diameters|NaN|undefined|Infinity/);
  assert.equal(solidCarbideSummary({ ...original, models: [] }), undefined);
});

test("a crawlable series index exposes all 32 detail links independently of client pagination", () => {
  const html = renderToStaticMarkup(createElement(SolidCarbideGuide, { series }));
  const links = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1].replace(/\/$/, ""));
  for (const item of series) {
    assert.ok(links.includes(seriesPath(item).replace(/\/$/, "")), item.code);
    assert.ok(html.includes(`${item.models.length} model options`));
  }
  for (const id of ["square-end-mills", "ball-nose-end-mills", "corner-radius-end-mills", "solid-carbide-drills"])
    assert.ok(html.includes(`id="${id}"`));
  assert.doesNotMatch(html, /JGM-|JHM-|JNM-|JPM-|hnsant|jgcarbide/);
});

test("solid carbide structured variants carry exact size and model identifiers without invented offers", () => {
  for (const item of series) {
    const schema = seriesSchema(item, "https://maivida.com");
    assert.deepEqual(schema.variesBy, ["https://schema.org/size"]);
    assert.equal(schema["@id"], `https://maivida.com${seriesPath(item)}#product-group`);
    assert.equal(schema.hasVariant!.length, item.models.length);
    for (const [index, variant] of schema.hasVariant!.entries()) {
      assert.equal(variant.sku, item.models[index].model);
      assert.ok("size" in variant);
      assert.equal(variant.size, item.models[index].dimensions);
      assert.equal(variant.inProductGroupWithID, item.code);
    }
    assert.doesNotMatch(JSON.stringify(schema), /"offers"|"aggregateRating"|"review"|"gtin"/);
  }
});

test("image sitemap entries associate only reviewed product photos with their canonical detail pages", () => {
  const entries = buildSitemapEntries(undefined, series);
  for (const item of series) {
    const entry = entries.find(entry => entry.url === `https://maivida.com${seriesPath(item)}`)!;
    assert.deepEqual(entry.images, [`https://maivida.com${item.image}`]);
    assert.equal(entry.lastModified, undefined);
  }
  assert.ok(entries.filter(entry => !entry.url.includes("/products/solid-carbide/") || entry.url.endsWith("/solid-carbide/")).every(entry => entry.images === undefined));
});

test("breadcrumb structured data matches the visible route and escapes product text safely", () => {
  const items = [{ label: "Products", href: "/products/" }, { label: "Solid Carbide", href: "/products/solid-carbide/" }, { label: "SD-4E </script>" }];
  const schema = breadcrumbSchema(items)!;
  assert.equal(schema["@type"], "BreadcrumbList");
  assert.deepEqual(schema.itemListElement.map(item => item.name), ["Home", ...items.map(item => item.label)]);
  assert.deepEqual(schema.itemListElement.map(item => item.position), [1, 2, 3, 4]);
  assert.equal(schema.itemListElement[2].item, "https://maivida.com/products/solid-carbide/");
  assert.equal(schema.itemListElement[3].item, undefined);
  const html = renderToStaticMarkup(createElement(Breadcrumbs, { items }));
  assert.equal((html.match(/type="application\/ld\+json"/g) ?? []).length, 1);
  assert.ok(html.includes('aria-label="Breadcrumb"'));
  assert.ok(html.includes('aria-current="page"'));
  const serialized = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)![1];
  assert.ok(!serialized.includes("</script>"));
  assert.deepEqual(JSON.parse(serialized), schema);
  assert.equal(breadcrumbSchema([]), undefined);
});

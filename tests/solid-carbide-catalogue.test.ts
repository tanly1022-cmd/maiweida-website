import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogueInsertBrowser } from "../components/catalogue-insert-browser";
import { CatalogueModelSelector } from "../components/catalogue-model-selector";
import { SolidCarbideModelTable } from "../components/solid-carbide-model-table";
import { catalogueRows, type CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries } from "../lib/catalogue-image-policy";
import { seriesSchema } from "../lib/catalogue-products";
import source from "../data/catalogue-series.json";
import approvals from "../data/catalogue-image-approvals.json";

const series = (source as CatalogueSeries[]).filter(item => item.category === "solid-carbide");
const evidence: {
  rowCount: number; publishedModelCount: number;
  records: { series: string; originalPdfPage: number; models: { model: string; originalPdfPage: number; printedPage: number; values: Record<string, string> }[]; technicalSheets: { src: string; sha256: string }[] }[];
  excluded: { model: string; originalPdfPage: number; reason: string }[];
} = JSON.parse(readFileSync("tests/fixtures/solid-carbide-sources.json", "utf8"));

test("solid carbide catalogue covers every checked row with an exact source or an explicit exclusion", () => {
  assert.equal(series.length, 32);
  assert.equal(series.filter(item => !/^(SD|TD)0/.test(item.code)).length, 24);
  assert.equal(series.filter(item => /^(SD|TD)0/.test(item.code)).length, 8);
  assert.equal(new Set(series.map(item => item.subcategory)).size, 4);
  const models = series.flatMap(item => item.models);
  assert.equal(models.length, 1888);
  assert.equal(evidence.rowCount, models.length + evidence.excluded.length);
  assert.equal(evidence.publishedModelCount, models.length);
  assert.equal(evidence.excluded.length, 14);
  assert.equal(new Set(models.map(model => model.model)).size, models.length);
  assert.deepEqual(selectApprovedCatalogueSeries(series, approvals), series);
  for (const item of series) {
    assert.ok(/^(SD-|SG-|AL-|SD0|TD0)/.test(item.code), item.code);
    const record = evidence.records.find(record => record.series === item.code)!;
    assert.deepEqual(item.models.map(model => model.model), record.models.map(model => model.model));
    assert.equal(item.pdfPage, record.originalPdfPage - 1);
    for (const sheet of record.technicalSheets) {
      assert.equal(createHash("sha256").update(readFileSync(join("public", sheet.src))).digest("hex"), sheet.sha256);
    }
    for (const model of item.models) {
      const row = record.models.find(row => row.model === model.model)!;
      const value = (label: string) => model.specifications!.find(spec => spec.label === label)!.value;
      assert.equal(model.pdfPage, row.originalPdfPage - 1);
      assert.equal(model.printedPages, String(row.printedPage));
      if (/^(SD|TD)0/.test(item.code)) {
        for (const [key, label] of [["d2(h6)", "Shank diameter (d2)"], ["l1", "Overall length (l1)"], ["l2", "Flute length (l2)"], ["l3", "Recommended drilling depth (l3)"], ["l4", "Shank length (l4)"]]) {
          assert.equal(value(label), row.values[key] + " mm", model.model);
        }
        assert.equal(parseFloat(value("Cutting diameter (d1)")), Number(model.model.match(/\.(\d+)\.D/)![1]) / 100);
        assert.equal(parseFloat(value("Shank diameter (d2)")), Number(model.model.split(".D")[1]));
        assert.equal(value("Coolant"), item.code.endsWith("C") ? "Internal coolant" : "External coolant");
      } else {
        for (const [key, label] of [["D", "Cutting diameter (D)"], ["d", "Shank diameter (d)"], ["H", "Cutting length (H)"], ["L", "Overall length (L)"]]) {
          assert.equal(value(label), row.values[key] + " mm", model.model);
        }
        assert.equal(value("Flutes (Z)"), row.values.Z);
        if (row.values.R) assert.equal(value(item.code.includes("B") ? "Ball radius (R)" : "Corner radius (R)"), row.values.R + " mm");
      }
      assert.equal(model.grades, undefined, "No grade is inferred from coating or stock symbols.");
    }
  }
});

test("conflicting catalogue model codes are withheld rather than silently repaired", () => {
  const published = new Set(series.flatMap(item => item.models.map(model => model.model)));
  for (const row of evidence.excluded) {
    assert.ok(row.reason);
    assert.ok(row.originalPdfPage > 0);
    assert.ok(!published.has(row.model), row.model);
  }
  assert.ok(!published.has("SD03.0210.D3.0"));
  assert.ok(!published.has("SD05.0230.D3.0"));
});

test("each drill row keeps its own PDF reference across a multipage series", () => {
  const rows = catalogueRows(series);
  assert.equal(rows.find(row => row.model === "SD03.0550.D6.0")!.pdfPage, 20);
  assert.equal(rows.find(row => row.model === "SD03.0550.D6.0")!.printedPages, "37");
  assert.equal(rows.find(row => row.model === "TD05C.2000.D20.0")!.pdfPage, 40);
});

test("solid carbide category and model tables render bounded pages while selectors retain all models", () => {
  const category = renderToStaticMarkup(createElement(CatalogueInsertBrowser, { items: series, productType: "Solid Carbide" }));
  assert.equal((category.match(/<article /g) ?? []).length, 12);
  assert.match(category, /32 product groups/);
  assert.match(category, /1888 model options/);
  for (const type of new Set(series.map(item => item.subcategory))) assert.ok(category.includes(type!));
  const sd03 = series.find(item => item.code === "SD03")!;
  const html = renderToStaticMarkup(createElement(SolidCarbideModelTable, { code: sd03.code, models: sd03.models }));
  assert.equal((html.match(/<tr>/g) ?? []).length, 26);
  assert.match(html, /Page 1 of 11/);
  assert.ok(!html.includes(sd03.models[25].model));
  assert.match(html, /overflow-x-auto/);
  const selector = renderToStaticMarkup(createElement(CatalogueModelSelector, { series: sd03 }));
  for (const model of sd03.models) assert.ok(selector.includes(model.model));
  assert.match(selector, /Cutting grade \/ coating/);
  assert.match(selector, /Catalogue reference/);
  const schema = seriesSchema(sd03, "https://maivida.com");
  assert.equal(schema.hasVariant!.length, sd03.models.length);
  assert.doesNotMatch(JSON.stringify(series), /JGM-|JHM-|JPM-|JNM-|hnsant|jgcarbide|SANT|Jinggong/);
  const range = readFileSync("components/catalogue-range.tsx", "utf8");
  assert.match(range, /range.id !== "solid-carbide" && catalogueRows/);
  assert.doesNotMatch(readFileSync("app/industries/page.tsx", "utf8"), /no individual models listed/);
});

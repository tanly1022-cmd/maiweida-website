import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogueInsertBrowser } from "../components/catalogue-insert-browser";
import { CatalogueModelSelector } from "../components/catalogue-model-selector";
import type { CatalogueSeries } from "../lib/catalogue";
import { seriesPath } from "../lib/catalogue-products";
import { buildSitemapEntries } from "../lib/seo";
import source from "../data/catalogue-series.json";

const inserts = (source as CatalogueSeries[]).filter(item => item.category === "inserts");
const original = JSON.parse(readFileSync("data/products.json", "utf8")).filter((row: { id: string }) => row.id.startsWith("mwd-insert-"));
const provenance = JSON.parse(readFileSync("tests/fixtures/series-specification-sources.json", "utf8"));
const catalogue = inserts.filter(item => item.pdfPage !== undefined);
const exclusions: { series: string; family: string; image: string; models: string[]; reason: string }[] =
  JSON.parse(readFileSync("tests/fixtures/insert-image-exclusions.json", "utf8")).records;
const excludedModels = new Set(exclusions.flatMap(item => item.models));
const labels: Record<string, string> = {
  "I.C.": "Inscribed circle (I.C.)", L: "Length (L)", S: "Thickness (S)", d: "Hole diameter (d)",
  Re: "Nose radius (Re)", W: "Width (W)", b: "Cutting width (b)", t: "Thickness (t)",
  Pitch: "Thread pitch", La: "Length (La)", "I.W.": "Width (I.W.)", br: "Width (br)", ap: "Cutting depth (ap)",
};

test("retained catalogue models preserve exact dimensions and grades while every excluded model is accounted for", () => {
  assert.equal(catalogue.length, 166);
  const models = catalogue.flatMap(item => item.models);
  assert.equal(models.length, 513);
  assert.equal(new Set(models.map(model => model.model)).size, 513);
  assert.equal(exclusions.length, 16);
  assert.equal(excludedModels.size, 24);
  assert.deepEqual(new Set([...models.map(model => model.model), ...excludedModels]),
    new Set(original.map((row: { model: string }) => row.model)));
  for (const row of original) {
    if (excludedModels.has(row.model)) {
      const excluded = exclusions.find(item => item.models.includes(row.model))!;
      assert.equal(excluded.family, row.insert_family);
      continue;
    }
    const item = catalogue.find(item => item.models.some(model => model.model === row.model))!;
    assert.ok(item, row.model);
    const model = item.models.find(model => model.model === row.model)!;
    assert.equal(item.subcategory, row.category_en);
    assert.equal(item.printedPages, String(row.source_printed_page));
    assert.deepEqual(model.grades, row.grades, row.model);
    assert.deepEqual(model.gradeRecommendations, row.grade_recommendations, row.model);
    for (const spec of row.specs) {
      assert.equal(model.specifications?.find(value => value.label === labels[spec.label_en])?.value,
        spec.value + (spec.unit ? ` ${spec.unit}` : ""), `${row.model}: ${spec.label_en}`);
    }
    const evidence = provenance.records.find((record: { series: string }) => record.series === item.code)!;
    assert.ok(evidence.models.includes(row.model));
    assert.equal(item.pdfPage, evidence.originalPdfPage - 1);
    assert.ok(item.pdfPage! > 0 && item.pdfPage! <= 78);
  }
});

test("blurred groups have no published image, model selection, detail URL or sitemap entry", () => {
  const approvals = JSON.parse(readFileSync("data/catalogue-image-approvals.json", "utf8"));
  const urls = new Set(buildSitemapEntries([], source as CatalogueSeries[]).map(item => item.url));
  for (const rejected of exclusions) {
    assert.ok(rejected.reason.length > 0);
    assert.ok(!inserts.some(item => item.code === rejected.series || item.image === rejected.image));
    assert.ok(!inserts.some(item => item.models.some(model => rejected.models.includes(model.model))));
    assert.ok(!approvals.some((item: { series: string }) => item.series === rejected.series));
    assert.ok(!existsSync(join("public", rejected.image)), rejected.image);
    assert.ok(!urls.has(`https://maivida.com${seriesPath({ category: "inserts", code: rejected.series })}`));
  }
});

test("different photographs and chipbreakers do not collapse into misleading shared series", () => {
  const find = (model: string) => catalogue.find(item => item.models.some(row => row.model === model))!;
  for (const [a, b] of [
    ["CNMG120404-PM3", "CNMG120404-PM4"],
    ["TCMT090204-HS2", "TCMT16T304-HS2"],
    ["CCMT060204-SM3", "CCMT060204-PF3"],
    ["T16IR-11WS", "T16ER-11WS"],
  ]) assert.notEqual(find(a).image, find(b).image);
  const sn = find("RDMT10T3MO-SN");
  const tn = inserts.find(item => item.code === "RDMT-TN")!;
  assert.notEqual(sn.image, tn.image);
  assert.equal(tn.pdfPage, undefined);
  assert.match(tn.models[0].dimensions, /not verified/);
});

test("catalogue browser exposes seven insert types and a bounded initial product grid", () => {
  const html = renderToStaticMarkup(createElement(CatalogueInsertBrowser, { items: inserts }));
  assert.equal((html.match(/<article /g) ?? []).length, 12);
  for (const group of new Set(inserts.map(item => item.subcategory))) assert.ok(html.includes(group!));
  assert.match(html, /167 product groups/);
  assert.match(html, /514 model options/);
  assert.match(html, /Find a model or chipbreaker/);
});

test("source grade symbols remain readable and a blank source grade remains unselected", () => {
  const pm4 = inserts.find(item => item.code === "CNMG-PM4")!;
  const html = renderToStaticMarkup(createElement(CatalogueModelSelector, { series: pm4 }));
  assert.match(html, /General/);
  assert.match(html, /JGP15S/);
  const pf4 = inserts.find(item => item.models.some(model => model.model === "TNMG160404-PF4"))!;
  assert.deepEqual(pf4.models[0].grades, []);
  const blank = renderToStaticMarkup(createElement(CatalogueModelSelector, { series: pf4 }));
  assert.match(blank, /confirm for your application/);
});

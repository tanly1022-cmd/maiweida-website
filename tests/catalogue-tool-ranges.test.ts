import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogueProductCard } from "../components/catalogue-product-card";
import { CatalogueTableEnquiry } from "../components/catalogue-table-enquiry";
import { CatalogueTechnicalSheets } from "../components/catalogue-technical-sheets";
import type { CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries, type CatalogueImageApproval } from "../lib/catalogue-image-policy";
import { seriesPath, seriesSchema } from "../lib/catalogue-products";

const series: CatalogueSeries[] = JSON.parse(readFileSync("data/catalogue-series.json", "utf8"));
const approvals: CatalogueImageApproval[] = JSON.parse(readFileSync("data/catalogue-image-approvals.json", "utf8"));
type SheetSource = { publicImage: string; width: number; height: number; sha256: string };
const provenance: {
  records: { series: string; key: string; technicalSheets: SheetSource[] }[];
  coverage: { key: string; status: string; series?: string; reason?: string }[];
} = JSON.parse(readFileSync("tests/fixtures/tool-range-sources.json", "utf8"));
const tables = series.filter(item => item.specificationMode === "table");

test("inline and enlarged parameter images preserve source dimensions and load lazily", () => {
  const sheets = tables.find(item => item.technicalSheets!.length > 1)!.technicalSheets!;
  const html = renderToStaticMarkup(createElement(CatalogueTechnicalSheets, { sheets }));
  const images = html.match(/<img\b[^>]*>/g)!;
  assert.equal(images.length, sheets.length + 1);
  for (const image of images) assert.match(image, /loading="lazy"/);
  for (const sheet of sheets) {
    const image = images.find(image => image.includes(`src="${sheet.src}"`))!;
    assert.ok(image);
    assert.ok(image.includes(`width="${sheet.width}"`));
    assert.ok(image.includes(`height="${sheet.height}"`));
  }
  assert.match(html, /<dialog\b/);
  assert.match(html, /Original size/);
});

test("all included tool families have matched native-resolution parameter sheets", () => {
  assert.equal(provenance.records.length, 188);
  assert.equal(new Set(provenance.records.map(item => item.series)).size, 188);
  assert.equal(tables.length, 177);
  assert.equal(series.filter(item => item.category === "turning").length, 125);
  assert.equal(series.filter(item => item.category === "milling").length, 59);
  assert.equal(series.filter(item => item.category === "holemaking").length, 4);
  assert.equal(provenance.records.reduce((count, item) => count + item.technicalSheets.length, 0), 189);
  for (const record of provenance.records) {
    const item = series.find(item => item.code === record.series)!;
    assert.ok(item, record.series);
    assert.deepEqual(item.technicalSheets?.map(sheet => sheet.src), record.technicalSheets.map(sheet => sheet.publicImage));
    for (const source of record.technicalSheets) {
      const sheet: NonNullable<CatalogueSeries["technicalSheets"]>[number] = item.technicalSheets!.find(candidate => candidate.src === source.publicImage)!;
      assert.equal(sheet.width, source.width);
      assert.equal(sheet.height, source.height);
      assert.equal(createHash("sha256").update(readFileSync(join("public", sheet.src))).digest("hex"), source.sha256);
      assert.doesNotMatch(sheet.src + sheet.alt, /sant|jinggong|jgcarbide|supplier/i);
    }
  }
});

test("each reviewed source is either included or explicitly excluded, including the recovered PE14 table", () => {
  assert.equal(provenance.coverage.length, 192);
  assert.equal(new Set(provenance.coverage.map(item => item.key)).size, 192);
  const included = provenance.coverage.filter(item => item.status === "included");
  assert.deepEqual(new Set(included.map(item => item.key)), new Set(provenance.records.map(item => item.key)));
  for (const item of provenance.coverage.filter(item => item.status === "excluded")) assert.ok(item.reason);
  assert.ok(included.some(item => item.key === "en-pe14" && item.series === "PE14"));
  assert.ok(!series.some(item => item.code === "AC01" || item.code === "148C"));
});

test("table-only approval rejects missing, duplicate or mismatched technical evidence", () => {
  const item = tables[0];
  const review = approvals.find(review => review.series === item.code)!;
  assert.deepEqual(selectApprovedCatalogueSeries([item], [review]), [item]);
  for (const invalid of [
    { ...review, tableOnly: false },
    { ...review, technicalSheets: [] },
    { ...review, technicalSheets: [...review.technicalSheets!, review.technicalSheets![0]] },
    { ...review, technicalSheets: review.technicalSheets!.map(sheet => ({ ...sheet, width: sheet.width + 1 })) },
    { ...review, technicalSheets: review.technicalSheets!.map(sheet => ({ ...sheet, sha256: "unreviewed" })) },
  ]) assert.deepEqual(selectApprovedCatalogueSeries([item], [invalid]), []);
  assert.deepEqual(selectApprovedCatalogueSeries([{ ...item, technicalSheets: [] }], [{ ...review, technicalSheets: [] }]), []);
  const badPath = "/images/specifications/../unreviewed.webp";
  assert.deepEqual(selectApprovedCatalogueSeries([
    { ...item, technicalSheets: item.technicalSheets!.map(sheet => ({ ...sheet, src: badPath })) },
  ], [{ ...review, technicalSheets: review.technicalSheets!.map(sheet => ({ ...sheet, src: badPath })) }]), []);
  const fakeModel = { model: "UNVERIFIED", dimensions: "unknown", material: "unknown" };
  assert.deepEqual(selectApprovedCatalogueSeries([{ ...item, models: [fakeModel] }], [review]), []);
});

test("table-only products render usable enquiry links without fabricated model counts or schema variants", () => {
  for (const item of tables) {
    assert.deepEqual(item.models, []);
    const schema = seriesSchema(item, "https://maivida.com");
    assert.equal(schema.hasVariant, undefined);
    assert.equal(schema.variesBy, undefined);
  }
  const item = tables[0];
  const card = renderToStaticMarkup(createElement(CatalogueProductCard, { item }));
  assert.match(card, /Model &amp; dimension table/);
  assert.doesNotMatch(card, /0 model|1 model option/);
  const renderedPaths = [...card.matchAll(/href="([^"]+)"/g)].map(match => match[1].replace(/\/$/, ""));
  assert.ok(renderedPaths.includes(seriesPath(item).replace(/\/$/, "")));
  const enquiry = renderToStaticMarkup(createElement(CatalogueTableEnquiry, { code: item.code }));
  const enquiryHref = [...enquiry.matchAll(/href="([^"]+)"/g)].find(match => match[1].includes("?model="))![1];
  const enquiryUrl = new URL(enquiryHref, "https://maivida.com");
  assert.equal(enquiryUrl.pathname.replace(/\/$/, ""), "/contact");
  assert.equal(enquiryUrl.searchParams.get("model"), item.code);
  assert.match(enquiry, /Model code from the table \(optional\)/);
  assert.match(enquiry, /#technical-specifications/);
});

test("different mounting connections and reverse-hand boring bars remain separate families", () => {
  const groups = [["RB02", "RB02-MT"], ["PT01", "PT01-DISC", "PT01-T-SLOT"], ["DF01", "DF01-DENSE"], ["S-PDSNR", "S-PDSNL"], ["S-PDUNR", "S-PDUNL"]];
  for (const codes of groups) {
    const items = codes.map(code => series.find(item => item.code === code)!);
    assert.ok(items.every(Boolean), codes.join(", "));
    assert.equal(new Set(items.map(item => item.image)).size, codes.length);
    assert.equal(new Set(items.map(item => item.technicalSheets![0].src)).size, codes.length);
    assert.equal(new Set(items.map(item => seriesPath(item))).size, codes.length);
  }
});

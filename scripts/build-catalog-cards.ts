// The historical script name is retained so the existing build command needs no change.
// The current site exports six range tables, not the retired per-model JSON shards.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { catalogueIndex, catalogueRanges, catalogueUrl, type CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries, type CatalogueImageApproval } from "../lib/catalogue-image-policy";
import { seriesPath } from "../lib/catalogue-products";
const series = JSON.parse(readFileSync("data/catalogue-series.json", "utf8")) as CatalogueSeries[];
const approvals = JSON.parse(readFileSync("data/catalogue-image-approvals.json", "utf8")) as CatalogueImageApproval[];
assert.deepEqual(selectApprovedCatalogueSeries(series, approvals), series, "Every listed series and model must have an approved photograph");
assert.equal(new Set(series.map(item => item.code)).size, series.length, "Duplicate series codes");
assert.equal(new Set(series.map(seriesPath)).size, series.length, "Duplicate product detail paths");
for (const item of series) {
  assert.ok(catalogueRanges.some(range => range.id === item.category), `Unknown catalogue range: ${item.category}`);
  assert.ok(item.models.every(model => model.specifications?.length), `Missing readable model parameters: ${item.code}`);
  assert.equal(Boolean(item.pdfPage), Boolean(item.printedPages), `Incomplete catalogue page reference: ${item.code}`);
}
for (const range of catalogueRanges) {
  const selected = series.filter(item => item.category === range.id);
  // Expanded ranges are paginated; approval and matching data determine inclusion.
  assert.ok(existsSync(join("public", range.image)), `Missing range cover: ${range.image}`);
  for (const item of selected) {
    const image = join("public", item.image);
    assert.ok(existsSync(image), `Missing series image: ${item.image}`);
    const review = approvals.find(review => review.series === item.code && review.image === item.image)!;
    assert.equal(createHash("sha256").update(readFileSync(image)).digest("hex"), review.sha256, `Changed reviewed image: ${item.image}`);
    assert.ok(item.models.length > 0 || (item.specificationMode === "table" && item.technicalSheets?.length), `Missing model rows or matched parameter table: ${item.code}`);
    for (const sheet of review.technicalSheets ?? []) {
      const file = join("public", sheet.src);
      assert.ok(existsSync(file), `Missing technical sheet: ${sheet.src}`);
      assert.equal(createHash("sha256").update(readFileSync(file)).digest("hex"), sheet.sha256, `Changed technical sheet: ${sheet.src}`);
    }
  }
}
for (const url of [catalogueIndex.url, ...catalogueRanges.map(catalogueUrl)]) {
  const file = join("public", url);
  assert.ok(existsSync(file), `Missing catalogue: ${url}`);
  assert.equal(readFileSync(file).subarray(0, 5).toString(), "%PDF-", `Invalid catalogue PDF: ${url}`);
  assert.ok(statSync(file).size < 100_000_000, `Catalogue exceeds repository file limit: ${url}`);
}
console.log(`Catalogue assets ready: six ranges, ${series.length} featured series, seven PDFs. No legacy shards generated.`);

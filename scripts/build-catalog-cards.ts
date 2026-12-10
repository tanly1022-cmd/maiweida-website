// The historical script name is retained so the existing build command needs no change.
// The current site exports six range tables, not the retired per-model JSON shards.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { catalogueIndex, catalogueRanges, catalogueUrl, type CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries, type CatalogueImageApproval } from "../lib/catalogue-image-policy";
const series = JSON.parse(readFileSync("data/catalogue-series.json", "utf8")) as CatalogueSeries[];
const approvals = JSON.parse(readFileSync("data/catalogue-image-approvals.json", "utf8")) as CatalogueImageApproval[];
assert.deepEqual(selectApprovedCatalogueSeries(series, approvals), series, "Every listed series and model must have an approved photograph");
assert.equal(new Set(series.map(item => item.code)).size, series.length, "Duplicate series codes");
for (const item of series) {
  assert.ok(catalogueRanges.some(range => range.id === item.category), `Unknown catalogue range: ${item.category}`);
}
for (const range of catalogueRanges) {
  const selected = series.filter(item => item.category === range.id);
  // Ranges without reviewed photographs intentionally retain only their PDF and enquiry.
  assert.ok(selected.length <= 5, `${range.id}: expected at most 5 featured series`);
  assert.ok(existsSync(join("public", range.image)), `Missing range cover: ${range.image}`);
  for (const item of selected) {
    const image = join("public", item.image);
    assert.ok(existsSync(image), `Missing series image: ${item.image}`);
    const review = approvals.find(review => review.series === item.code && review.image === item.image)!;
    assert.equal(createHash("sha256").update(readFileSync(image)).digest("hex"), review.sha256, `Changed reviewed image: ${item.image}`);
    assert.ok(item.models.length > 0, `Missing model rows: ${item.code}`);
  }
}
for (const url of [catalogueIndex.url, ...catalogueRanges.map(catalogueUrl)]) {
  const file = join("public", url);
  assert.ok(existsSync(file), `Missing catalogue: ${url}`);
  assert.equal(readFileSync(file).subarray(0, 5).toString(), "%PDF-", `Invalid catalogue PDF: ${url}`);
  assert.ok(statSync(file).size < 100_000_000, `Catalogue exceeds repository file limit: ${url}`);
}
console.log(`Catalogue assets ready: six ranges, ${series.length} featured series, seven PDFs. No legacy shards generated.`);

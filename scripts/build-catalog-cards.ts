// The historical script name is retained so the existing build command needs no change.
// The current site exports six range tables, not the retired per-model JSON shards.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { catalogueIndex, catalogueRanges, catalogueUrl, type CatalogueSeries } from "../lib/catalogue";
const series = JSON.parse(readFileSync("data/catalogue-series.json", "utf8")) as CatalogueSeries[];
for (const range of catalogueRanges) {
  const selected = series.filter(item => item.category === range.id);
  assert.ok(selected.length >= 3 && selected.length <= 5, `${range.id}: expected 3–5 featured series`);
  for (const item of selected) {
    assert.ok(existsSync(join("public", item.image)), `Missing series image: ${item.image}`);
    assert.ok(item.models.length > 0, `Missing model rows: ${item.code}`);
  }
}
for (const url of [catalogueIndex.url, ...catalogueRanges.map(catalogueUrl)]) {
  const file = join("public", url);
  assert.ok(existsSync(file), `Missing catalogue: ${url}`);
  assert.ok(statSync(file).size < 100_000_000, `Catalogue exceeds repository file limit: ${url}`);
}
console.log(`Catalogue assets ready: six ranges, ${series.length} featured series, seven PDFs. No legacy shards generated.`);

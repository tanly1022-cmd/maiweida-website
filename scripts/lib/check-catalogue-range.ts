import assert from "node:assert/strict";
import { catalogueUrl, type CatalogueRange, type CatalogueSeries } from "../../lib/catalogue";
import { seriesPath } from "../../lib/catalogue-products";

/** Validate the initial page of a paginated range and discovery of every detail page. */
export function checkCatalogueRange(html: string, range: CatalogueRange, selected: CatalogueSeries[]) {
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  for (const id of ["range-download", "range-enquiry"])
    assert.ok(html.includes(`id="${id}"`), `${range.id}: missing ${id}`);

  const hasComparison = range.id !== "inserts" && range.id !== "solid-carbide" && selected.some(item => item.models.length > 0);
  assert.equal(html.includes('id="specifications"'), hasComparison, `${range.id}: comparison table must match verified model rows`);
  if (hasComparison) {
    assert.match(html, /overflow-x-auto/);
    for (const item of selected) for (const model of item.models)
      assert.ok(html.includes(model.model), `${range.id}: missing model ${model.model}`);
  }

  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  const collection = schemas.find(schema => schema["@type"] === "CollectionPage");
  assert.ok(collection, `${range.id}: missing collection schema`);
  const links = collection.mainEntity?.itemListElement as { position: number; url: string }[];
  assert.ok(Array.isArray(links), `${range.id}: missing product discovery list`);
  assert.deepEqual(links.map(link => new URL(link.url).pathname), selected.map(seriesPath), `${range.id}: incomplete product discovery list`);
  assert.deepEqual(links.map(link => link.position), selected.map((_, index) => index + 1), `${range.id}: invalid product positions`);

  const cards = html.match(/<article\b[\s\S]*?<\/article>/g) ?? [];
  const visible = selected.slice(0, 12);
  assert.equal(cards.length, visible.length, `${range.id}: wrong initial product card count`);
  for (const [index, item] of visible.entries()) {
    assert.ok(cards[index].includes(`src="${item.image}"`), `${range.id}: missing visible image ${item.code}`);
    const hrefs = [...cards[index].matchAll(/\bhref="([^"]+)"/g)].map(match => match[1].replace(/\/$/, ""));
    assert.ok(hrefs.includes(seriesPath(item).replace(/\/$/, "")), `${range.id}: missing visible detail link ${item.code}`);
  }
  assert.equal(html.includes('id="featured-series"'), selected.length > 0, `${range.id}: product grid must match reviewed series`);
  if (selected.length > 12) {
    assert.ok(html.includes(`${selected.length} product groups`), `${range.id}: wrong product count`);
    assert.ok(html.includes(`Page 1 of ${Math.ceil(selected.length / 12)}`), `${range.id}: wrong pagination count`);
    assert.match(html, /type="search"/, `${range.id}: missing product search`);
    assert.match(html, /<nav\b[^>]*aria-label="[^"]*product pages"/, `${range.id}: missing pagination controls`);
  } else if (!selected.length) {
    assert.ok(html.includes('id="range-availability"'), `${range.id}: missing catalogue-only notice`);
    assert.match(html, /No models currently listed/);
  }
  assert.ok(html.includes(catalogueUrl(range)), `${range.id}: wrong book`);
  assert.ok(html.includes(`PDF · ${range.pages} pages`), `${range.id}: wrong PDF page count`);
}

import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, posix } from "node:path";
import { catalogueIndex, catalogueRanges, catalogueUrl, type CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries } from "../lib/catalogue-image-policy";
import source from "../data/catalogue-series.json";
import approvals from "../data/catalogue-image-approvals.json";
import { homeVideo } from "../lib/home-video";
import { DEFAULT_SEO_TITLE } from "../lib/seo";
import { seriesPath } from "../lib/catalogue-products";

const root = "out";
assert.ok(existsSync(root), "Run npm run build first.");
function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
}
const files = walk(root);
// Exact-case lookup catches errors that Windows accepts but Netlify/Linux rejects.
const inventory = new Set(files.map(file => relative(root, file).replaceAll("\\", "/")));
const checked = new Set<string>();
function checkAsset(value: string, page: string) {
  const src = value.replaceAll("&amp;", "&");
  if (src.startsWith("data:")) return;
  assert.ok(!/^https?:|^\/\//i.test(src), `Unexpected remote image in ${page}: ${src}`);
  assert.ok(!src.includes("_next/image"), `Runtime image API in ${page}: ${src}`);
  const clean = decodeURIComponent(src.split(/[?#]/)[0]);
  const asset = clean.startsWith("/") ? clean.slice(1) : posix.normalize(posix.join(posix.dirname(page), clean));
  assert.ok(inventory.has(asset), `Missing or case-mismatched image in ${page}: ${src}`);
  checked.add(asset);
}
let imageTags = 0;
for (const file of files.filter(file => file.endsWith(".html"))) {
  const page = relative(root, file).replaceAll("\\", "/");
  const html = readFileSync(file, "utf8");
  for (const tag of html.match(/<img\b[^>]*>/g) ?? []) {
    const src = tag.match(/\bsrc="([^"]+)"/);
    assert.ok(src, `Image without src in ${page}`);
    checkAsset(src[1], page);
    assert.ok(!/\bsrcset=/i.test(tag), `Unexpected image srcset in ${page}`);
    if (page.startsWith("products/")) assert.ok(tag.includes('loading="lazy"'), `Non-lazy catalog image in ${page}`);
    assert.match(tag, /\balt="[^"]+"/, `Image without descriptive alt in ${page}`);
    imageTags++;
  }
  assert.doesNotMatch(html, /name_zh_ref|category_zh_ref|description_zh_ref/, `Private fields in ${page}`);
  const whatsapp = (html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? []).filter(tag => tag.includes('class="whatsapp-contact"'));
  assert.equal(whatsapp.length, 1, `Expected one shared WhatsApp FAB in ${page}`);
  assert.ok(whatsapp[0].includes('href="https://wa.me/8618673309556"'), `Wrong WhatsApp business number in ${page}`);
  assert.match(whatsapp[0], /aria-label="Contact MAIVIDA on WhatsApp/);
  assert.ok(whatsapp[0].includes('<svg'), `WhatsApp icon missing in ${page}`);
  assert.equal(whatsapp[0].replace(/<[^>]*>/g, "").trim(), "", `WhatsApp FAB must have no visible text in ${page}`);
  assert.doesNotMatch(html, /YOUR_PHONE_NUMBER|Setup pending/, `Stale WhatsApp placeholder in ${page}`);
}

const approvedSeries = selectApprovedCatalogueSeries(source as CatalogueSeries[], approvals);
for (const range of catalogueRanges) {
  const page = `products/${range.id}/index.html`;
  assert.ok(inventory.has(page), `Missing range page: ${page}`);
  // React separates interpolated text with comments; compare the visible label.
  const html = readFileSync(join(root, page), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const selected = approvedSeries.filter(series => series.category === range.id);
  for (const id of ["range-download", "range-enquiry"]) assert.ok(html.includes(`id="${id}"`), `${range.id}: missing ${id}`);
  assert.equal(html.includes('id="specifications"'), selected.length > 0, `${range.id}: model table must match reviewed series`);
  if (selected.length) {
    assert.match(html, /overflow-x-auto/);
    for (const item of selected) {
      assert.ok(html.includes(item.image), `${range.id}: missing reviewed series image ${item.code}`);
      assert.ok(html.includes(`href="${seriesPath(item)}"`), `${range.id}: missing detail link ${item.code}`);
      for (const model of item.models) assert.ok(html.includes(model.model), `${range.id}: missing model ${model.model}`);
    }
  } else {
    assert.ok(html.includes('id="range-availability"'), `${range.id}: missing catalogue-only notice`);
    assert.match(html, /No models currently listed/);
    assert.ok(!html.includes('id="featured-series"'), `${range.id}: unexpected empty product grid`);
  }
  assert.ok(html.includes(catalogueUrl(range)), `${range.id}: wrong book`);
  assert.ok(html.includes(`PDF · ${range.pages} pages`));
}
for (const item of approvedSeries) {
  const path = seriesPath(item);
  const file = join(root, path, "index.html");
  assert.ok(existsSync(file), `Missing product detail: ${path}`);
  const html = readFileSync(file, "utf8");
  assert.ok(html.includes(item.image), `Missing detail image: ${item.code}`);
  assert.ok(html.includes('id="model-specifications"'), `Missing online specifications: ${item.code}`);
  assert.ok(html.includes('"@type":"ProductGroup"'), `Missing product schema: ${item.code}`);
  for (const model of item.models) assert.ok(html.includes(model.model), `Missing detail model: ${model.model}`);
  assert.match(html, /\/contact\/\?model=/, `Missing contextual enquiry: ${item.code}`);
}
for (const url of [catalogueIndex.url, ...catalogueRanges.map(catalogueUrl)]) {
  const file = join(root, url);
  assert.ok(existsSync(file), `Missing PDF: ${url}`);
  assert.equal(readFileSync(file).subarray(0, 5).toString(), "%PDF-");
  assert.deepEqual(readFileSync(file), readFileSync(join("public", url)), `PDF changed during export: ${url}`);
}
const home = readFileSync(join(root, "index.html"), "utf8");
assert.ok(home.includes(DEFAULT_SEO_TITLE.replaceAll("&", "&amp;")));
const main = home.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
assert.equal((main.match(/<section\b/g) ?? []).length, 5, "Homepage must have exactly five sections");
const hero = main.match(/<section[^>]*aria-labelledby="home-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.match(hero, /Send Enquiry/);
assert.equal((hero.match(/<a\b/g) ?? []).length, 1);
assert.match(hero, /<a\b[^>]*href="\/contact\/"/);
const video = hero.match(/<video\b[^>]*>/)?.[0];
assert.ok(video, "Homepage hero video missing");
assert.ok(video.includes(`src="${homeVideo.src}"`), "Wrong homepage video");
assert.ok(video.includes(`poster="${homeVideo.poster}"`), "Homepage video poster missing");
assert.match(video, /\bcontrols(?:="")?(?:\s|>)/);
checkAsset(homeVideo.src, "index.html");
checkAsset(homeVideo.poster, "index.html");
assert.doesNotMatch(hero, /home-carousel|<iframe/);
const downloads = home.match(/<section id="product-catalogs"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.equal((downloads.match(/ download(?:="")?/g) ?? []).length, 7);
assert.doesNotMatch(downloads, /target="_blank"|drive.google/);
for (const page of files.filter(file => file.endsWith(".html"))) {
  const html = readFileSync(page, "utf8");
  assert.doesNotMatch(html, /Maivida Tech|drive\.google\.com\/file\/|ZCCCT|Taegutec|Kyocera|Sandvik|Mitsubishi|Korloy|Sumitomo|Walter|Iscar|Jinggong|hnsant|sundicuttingtools/i, `Retired copy or third-party brand in ${page}`);
}
assert.ok(![...inventory].some(file => /^data\/catalog-cards-\d+\.json$/.test(file)), "Retired public card shards must not be exported");
console.log(`Static export checks passed: six ranges, seven PDFs, ${imageTags} image tags, ${checked.size} local assets, five-section homepage.`);

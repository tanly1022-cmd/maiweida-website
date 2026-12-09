import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, posix } from "node:path";
import { normalizeCatalog, normalizeCategories } from "../lib/catalog-core";
import { DEFAULT_SEO_TITLE } from "../lib/seo";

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
const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const categories = normalizeCategories(readJson("data/categories.json"));
const products = normalizeCatalog([...readJson("data/products.json"), ...readJson("data/end-mills.json"), ...readJson("data/mining-tools.json")], categories).map(product => ({
  ...product, image: product.image && existsSync(join("public", product.image)) ? product.image : undefined,
})).filter(product => !product.isFamilyReference || !!product.image);
for (const product of products) {
  assert.ok(inventory.has(`products/${product.id}/index.html`), `Missing product route: ${product.id}`);
  checkAsset(product.image ?? (product.endMill ? product.drawing : undefined) ?? "/images/product-placeholder.svg", `products/${product.id}/index.html`);
}
const bannerImages = readJson("data/end-mill-image-sources.json").carouselImages as { path: string }[];
for (const asset of [...bannerImages.map(image => image.path), "/images/product-placeholder.svg", "/images/og-cover.png"]) checkAsset(asset, "index.html");
const home = readFileSync(join(root, "index.html"), "utf8");
assert.ok(home.includes(DEFAULT_SEO_TITLE.replaceAll("&", "&amp;")), "Homepage SEO title missing");
const heroVideo = home.match(/<video\b[^>]*>/i)?.[0];
assert.ok(heroVideo, "Homepage must contain the supplied local video hero");
assert.match(heroVideo, /src="\/media\/maivida-15s\.mp4"/);
assert.match(heroVideo, /poster="\/media\/maivida-15s-poster\.jpg"/);
assert.match(heroVideo, /autoplay/i);
assert.match(heroVideo, /muted/);
assert.match(heroVideo, /loop/);
assert.match(heroVideo, /playsinline/i);
assert.match(heroVideo, /preload="metadata"/);
assert.doesNotMatch(heroVideo, /controls/i);
assert.doesNotMatch(heroVideo, /_next\/image|_next\/static\/media/i);
for (const asset of ["/media/maivida-15s.mp4", "/media/maivida-15s-poster.jpg"]) {
  checkAsset(asset, "index.html");
  assert.deepEqual(readFileSync(join(root, asset)), readFileSync(join("public", asset)), "Exported media differs from its source: " + asset);
}
const about = readFileSync(join(root, "about/index.html"), "utf8");
for (const [page, html, images] of [
  ["index.html", home, ["/media/图_01_钻体微距_1200.jpg", "/media/图_02_刀具群组_1200.jpg", "/media/图_03_磨削冷却_1200.jpg"]],
  ["about/index.html", about, ["/media/图_05_塑盒阵列_1200.jpg", "/media/图_06_塑盒特写_1200.jpg", "/media/图_07_激光打标_1200.jpg"]],
] as const) {
  const sources = new Set([...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(match => decodeURIComponent(match[1])));
  for (const image of images) assert.ok(sources.has(image), `Supplied website image missing from ${page}: ${image}`);
}
for (const image of bannerImages) assert.deepEqual(readFileSync(join(root, image.path)), readFileSync(join("public", image.path)), "Exported banner differs from its source: " + image.path);
assert.doesNotMatch(home, /hero-tool\.svg|Toolholding \/ reference view|Illustration only/, "Obsolete hero placeholder remains");
const catalog = readFileSync(join(root, "products/index.html"), "utf8");
assert.ok((catalog.match(/<img\b/g) ?? []).length <= 24, "Catalog rendered more than one page of images");
console.log(`Static export passed: ${products.length} product routes, ${imageTags} image tags, ${checked.size} exact-case local image assets. Catalog images are lazy; no runtime image API or private reference fields in HTML.`);

const heroSection = home.match(/<section[^>]*aria-labelledby="home-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.match(heroSection, /href="\/contact\/" class="home-carousel-cta"/);
assert.doesNotMatch(heroSection, /local distributors|mailto:|break-anywhere/);
for (const text of ["Three lines, nothing else", "Organised in Zhuzhou", "One person answers", "Terms at a glance", "Within 2 working days", "10 pcs per standard model", "15-25 days after drawing approval"]) assert.ok(home.includes(text), text);
const featured = home.match(/<section id="featured-models"[\s\S]*?<\/section>/)?.[0] ?? "";
assert.equal((featured.match(/<article\b/g) ?? []).length, 3);
for (const text of ["mwd-p123-family-01", "mwd-p143-t01-r002-c01", "Specials made to drawing"]) assert.ok(featured.includes(text), text);
assert.match(about, /kian-zhuzhou\.webp/);
assert.doesNotMatch(about, /Team portrait to follow|border-dashed/);
const header = home.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
assert.doesNotMatch(header, /Industries|href="\/industries/);
assert.match(home, /Applications/);
console.log("Customer-view export checks passed: video hero, form CTA, proof strip, terms, three featured cards, founder and navigation.");

for (const obsolete of ["images/end-mills/hero-ball-nose.png", "images/end-mills/hero-end-mills.jpg"]) assert.ok(!inventory.has(obsolete), "Unreferenced source-site image must not be published: " + obsolete);
for (const name of ["kian-zhuzhou.webp", "kian-zhuzhou-mobile.webp", "kian-zhuzhou-square.webp"]) assert.deepEqual(readFileSync(join(root, "images/home", name)), readFileSync(join("public/images/home", name)), "Portrait export bytes changed: " + name);
console.log("Asset hygiene passed: no obsolete source-site hero images; three portraits exported byte-for-byte.");

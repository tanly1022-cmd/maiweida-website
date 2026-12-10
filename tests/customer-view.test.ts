import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { aboutParagraphs, productLines } from "../lib/positioning";
import { faqs, site } from "../lib/site";
import { normalizeCatalog, normalizeCategories } from "../lib/catalog-core";

const read = (file: string) => readFileSync(file, "utf8");
test("three homepage priorities and About copy follow the six-book brief", () => {
  assert.deepEqual(productLines.map(line => line.title), ["Solid Carbide End Mills & Drills", "U-Drills (Indexable)", "Custom Tooling"]);
  assert.equal(aboutParagraphs.length, 4);
  assert.match(aboutParagraphs[0], /Maivida Cutting Tools Co., Ltd/);
  assert.match(aboutParagraphs[1], /six catalogues/);
  assert.equal(faqs.length, 7);
  const copy = [...aboutParagraphs, site.description, ...faqs.map(faq => faq.answer), read("app/page.tsx"), read("components/footer.tsx")].join(" ");
  assert.doesNotMatch(copy, /Maivida Tech|Three lines, nothing else|world-class|leading manufacturer|one-stop solution/i);
});
test("featured real models match the explicit drilling and tooling categories", () => {
  const categories = normalizeCategories(JSON.parse(read("data/categories.json")));
  const products = normalizeCatalog(JSON.parse(read("data/products.json")), categories);
  for (const [id, category, model, image] of [
    ["mwd-p123-family-01", "drilling-tools", "UD20", "/images/products/UD20.jpg"],
    ["mwd-p143-t01-r002-c01", "tooling-systems", "BT30-ER16-70", "/images/products/BT_ER.jpg"],
  ]) {
    const product = products.find(item => item.id === id);
    assert.ok(product);
    assert.equal(product.categoryParentId, category);
    assert.equal(product.model, model);
    assert.equal(product.image, image);
    assert.ok(read("lib/catalog.ts").includes(id));
  }
  assert.doesNotMatch(read("lib/catalog.ts"), /featuredToolholders|products\.slice/);
});
test("supplied portraits are byte-exact and placeholders are removed", () => {
  const originals = [["kian-zhuzhou.webp","1fcf4791aa39858c67d50cd8885e1b6b35cdfffb3161529f61449311581bbf9f"],["kian-zhuzhou-mobile.webp","f3e6ccbd0065f7f58fe6473812a938b0924f6c9aa472041e994c6d45cf691275"],["kian-zhuzhou-square.webp","904945fc8757e4470135d3dd1e477c3b6ae0cbb494a725d9ca7285a1a03cde16"]];
  for (const [name, digest] of originals) assert.equal(createHash("sha256").update(readFileSync("public/images/home/" + name)).digest("hex"), digest);
  const about = read("app/about/page.tsx");
  assert.match(about, /kian-zhuzhou\.webp/);
  assert.match(about, /Kian, founder/);
  assert.doesNotMatch(about, /Team portrait to follow|border-dashed|our team|our factory/);
  assert.doesNotMatch(read("app/page.tsx"), /kian-zhuzhou-square\.webp/);
});
test("non-exempt banner provenance uses supplied material, not the reference site", () => {
  const sources = JSON.parse(read("data/end-mill-image-sources.json"));
  assert.equal(sources.images.length, 4);
  for (const obsolete of ["hero-ball-nose.png", "hero-end-mills.jpg"]) assert.equal(existsSync("public/images/end-mills/" + obsolete), false);
  assert.doesNotMatch(JSON.stringify([sources.homepageImage, ...sources.carouselImages]), /sundi/i);
  assert.doesNotMatch(read("app/page.tsx"), /HeroCarousel|id="industries"/);
  assert.match(read("app/page.tsx"), /<HomeHero \/>/);
  assert.ok(read("app/page.tsx").indexOf('id="product-lines"') < read("app/page.tsx").indexOf('id="why-maivida"'));
});

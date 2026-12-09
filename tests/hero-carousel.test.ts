import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { HeroCarousel } from "../components/hero-carousel";
import { carouselIndex, shouldRotate } from "../lib/hero-carousel";
import { END_MILL_FAMILIES } from "../lib/end-mill-catalog";

test("carousel server markup has one headline, a visible first slide and inert alternatives", () => {
  const html = renderToStaticMarkup(createElement(HeroCarousel));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((html.match(/aria-roledescription="slide"/g) ?? []).length, 3);
  assert.match(html, /data-active="true"[^>]+aria-hidden="false"/);
  assert.equal((html.match(/aria-hidden="true" inert=""/g) ?? []).length, 2);
  assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1);
  for (const name of ["Start slideshow", "Previous slide", "Next slide"]) assert.ok(html.includes(`aria-label="${name}"`));
  assert.match(html, /loading="eager" fetchPriority="high"/);
  assert.equal((html.match(/loading="lazy"/g) ?? []).length, 2);
  const ids = [...html.matchAll(/id="(home-slide-[^"]+)"/g)].map(match => match[1]);
  for (const id of ids) assert.ok(html.includes(`aria-controls="${id}"`));
  for (const match of html.matchAll(/href="\/solid-carbide-end-mills\/#([^"]+)"/g)) {
    assert.ok(END_MILL_FAMILIES.some(family => family.id === match[1]), match[1]);
  }
  for (const match of html.matchAll(/src="(\/images\/[^"]+)"/g)) assert.ok(existsSync(`public${match[1]}`), match[1]);
});

test("slide navigation wraps both ways and rotation stops when paused or offscreen", () => {
  assert.equal(carouselIndex(2, 1, 3), 0);
  assert.equal(carouselIndex(0, -1, 3), 2);
  assert.equal(carouselIndex(2, -1, 3), 1);
  assert.equal(carouselIndex(1, 0, 3), 1);
  assert.equal(carouselIndex(0, 1, 0), 0);
  for (const playing of [false, true]) for (const visible of [false, true]) for (const inView of [false, true]) {
    assert.equal(shouldRotate(playing, visible, inView), playing && visible && inView);
  }
});

test("desktop and mobile carousel images retain the original source bytes", () => {
  const sources = JSON.parse(readFileSync("data/end-mill-image-sources.json", "utf8")).carouselImages;
  assert.equal(sources.length, 6);
  for (const source of sources) {
    const bytes = readFileSync(`public${source.path}`);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), source.sha256);
    assert.equal(bytes.subarray(0, 4).toString(), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
  }
});

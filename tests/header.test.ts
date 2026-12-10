import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { Header, mainLinks } from "../components/header";
import { MaividaLogo } from "../components/maivida-logo";
import { HomeHero } from "../components/home-hero";
import { catalogueRanges, rangePath } from "../lib/catalogue";

function renderHeader(pathname = "/") {
  return renderToStaticMarkup(createElement(PathnameContext.Provider, { value: pathname }, createElement(Header)));
}

test("mobile menu has a visible Menu label and an accessible touch-sized toggle", () => {
  const html = renderHeader();
  const toggle = html.match(/<button\b[^>]*id="menu-toggle"[\s\S]*?<\/button>/)?.[0];
  assert.ok(toggle);
  assert.match(toggle, /<span>Menu<\/span>/);
  assert.doesNotMatch(toggle, /sr-only/);
  assert.match(toggle, /aria-label="Open menu"/);
  assert.match(toggle, /aria-expanded="false"/);
  assert.match(toggle, /aria-controls="main-navigation"/);
  assert.match(toggle, /type="button"/);
  assert.match(toggle, /min-h-11/);
  assert.match(toggle, /lg:hidden/);
  assert.match(toggle, /data-icon="menu"/);
  assert.match(html, /brand max-w-\[calc\(100%-7rem\)\] lg:max-w-none/);
});

test("collapsed mobile navigation hides its entire wrapper without a reserved blank row", () => {
  const html = renderHeader();
  assert.match(html, /<div class="hidden border-t border-line lg:block"><nav id="main-navigation"/);
  const css = readFileSync("app/globals.css", "utf8");
  assert.doesNotMatch(css, /\.site-header\s*>\s*div:nth-child\(2\)/);
  const source = readFileSync("components/header.tsx", "utf8");
  assert.ok(source.includes('${open ? "block" : "hidden"} border-t border-line lg:block'));
  assert.ok(source.includes('{open ? "Close" : "Menu"}'));
  assert.match(source, /event.key === "Escape"/);
  assert.match(source, /getElementById\("menu-toggle"\)\?\.focus\(\)/);
  assert.match(source, /pointerdown", outside/);
  assert.match(source, /onClick=\{\(\) => setOpen\(false\)\}/);
});

test("Products, Catalogs and Contact are the first mobile navigation choices", () => {
  const html = renderHeader();
  const nav = html.match(/<nav id="main-navigation"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav);
  const shortcuts = nav.match(/<div class="mb-2 grid grid-cols-3[^>]*>([\s\S]*?)<\/div>/)?.[1];
  assert.ok(shortcuts);
  assert.deepEqual(Array.from(shortcuts.matchAll(/<span>([^<]+)<\/span>/g), match => match[1]), ["Products", "Catalogs", "Contact"]);
  assert.deepEqual(Array.from(shortcuts.matchAll(/href="([^"]+)"/g), match => match[1].replace(/\/$/, "")), ["/products", "/catalogue", "/contact"]);
  assert.ok(nav.indexOf("<span>Products</span>") < nav.indexOf(">Home</a>"));
  assert.match(nav, /lg:flex-row/);
  assert.match(nav, /mailto:/);
  assert.match(nav, /https:\/\/wa\.me\//);
});

test("desktop keeps every catalogue category, custom tooling and the active page", () => {
  assert.deepEqual(mainLinks.map(link => link.href), ["/", ...catalogueRanges.map(range => rangePath(range.id)), "/custom/", "/contact/"]);
  for (const range of catalogueRanges) {
    const html = renderHeader(rangePath(range.id));
    const activeLinks = Array.from(html.matchAll(/<a\b[^>]*>/g), match => match[0]).filter(link => link.includes('aria-current="page"'));
    assert.ok(activeLinks.some(link => link.match(/href="([^"]+)"/)?.[1].replace(/\/$/, "") === rangePath(range.id).replace(/\/$/, "")));
    assert.ok(html.includes(`>${range.title}</a>`));
  }
  const html = renderHeader();
  assert.match(html, /href="\/catalogue\/?"[^>]*>[\s\S]*?Catalogues \/ PDF<\/a>/);
  assert.match(html, /hidden items-center gap-7 lg:flex/);
});

test("mobile brand focuses on the full MAIVIDA wordmark while desktop retains its subtitle", () => {
  const compact = renderToStaticMarkup(createElement(MaividaLogo, { compact: true }));
  const full = renderToStaticMarkup(createElement(MaividaLogo));
  assert.match(compact, /viewBox="0 0 190 56"/);
  assert.match(full, /viewBox="0 0 400 56"/);
  for (const html of [compact, full]) {
    assert.match(html, /aria-label="MAIVIDA Carbide Cutting Tools"/);
    assert.match(html, />MAIVIDA<\/text>/);
    assert.match(html, /preserveAspectRatio="xMinYMid meet"/);
    assert.doesNotMatch(html, /MAIWEIDA/);
  }
  assert.doesNotMatch(compact, /<line|>CARBIDE CUTTING TOOLS<\/text>/);
  assert.match(full, />CARBIDE CUTTING TOOLS<\/text>/);
  assert.match(full, /PRECISION MACHINING \/\/ ISO/);
  const html = renderHeader();
  assert.match(html, /<span class="min-w-0 sm:hidden"><svg/);
  assert.match(html, /<span class="hidden min-w-0 sm:block"><svg/);
  const css = readFileSync("app/globals.css", "utf8");
  assert.match(css, /\.site-header \.brand-logo \{ width: auto; max-width: 100%; height: 48px; \}/);
});

test("homepage heading and spacing are compact on mobile without changing copy or video", () => {
  const html = renderToStaticMarkup(createElement(HomeHero));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.match(html, /<h1 id="home-heading"[^>]*text-balance text-3xl/);
  assert.match(html, /sm:text-4xl md:mt-5 md:text-5xl xl:text-6xl/);
  assert.match(html, /gap-7 py-8 sm:gap-9 md:py-16/);
  assert.match(html, /leading-7 text-muted md:mt-6 md:leading-8/);
  assert.match(html, /Cutting tools, matched to your application\./);
  assert.match(html, /with our partner workshops\./);
  assert.match(html, /<video/);
  assert.match(html, /Send Enquiry/);
});

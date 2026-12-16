import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import source from "../data/catalogue-series.json";
import approvals from "../data/catalogue-image-approvals.json";
import type { CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries } from "../lib/catalogue-image-policy";
import { seriesPath } from "../lib/catalogue-products";
import { CatalogueSeriesIndex } from "../components/catalogue-series-index";
import { SolidCarbideGuide } from "../components/solid-carbide-guide";
import { internalLinkPaths, reachablePagePaths } from "../lib/crawl-links";
import { organizationSchema } from "../lib/organization";
import { site } from "../lib/site";
import { captureEnquirySource, identifyEnquirySource, savedEnquirySource } from "../lib/enquiry-source";

const reviewed = selectApprovedCatalogueSeries(source as CatalogueSeries[], approvals);
const origin = "https://maivida.com";

test("all large category indexes expose every reviewed series as an ordinary HTML link", () => {
  for (const category of ["inserts", "turning", "milling"]) {
    const series = reviewed.filter(item => item.category === category);
    const html = renderToStaticMarkup(createElement(CatalogueSeriesIndex, { series }));
    const links = internalLinkPaths(html, origin, `/products/${category}/`);
    assert.deepEqual(new Set(links), new Set(series.map(seriesPath)), category);
    assert.ok(html.includes("<details"));
    for (const group of new Set(series.map(item => item.subcategory))) assert.ok(html.includes(group!.replace(/&/g, "&amp;")));
    assert.doesNotMatch(html, /0 model options/);
  }
});

test("end mill overview uses actual catalogue counts and exposes buyer answers and provenance", () => {
  const series = reviewed.filter(item => item.category === "solid-carbide");
  const mills = series.filter(item => item.subcategory !== "Solid carbide drills");
  const html = renderToStaticMarkup(createElement(SolidCarbideGuide, { series }));
  assert.ok(html.includes(`Compare ${mills.length} end mill series with ${mills.reduce((n, item) => n + item.models.length, 0)} model options`));
  assert.ok(html.includes("Which listed end mills are for aluminum?"));
  assert.ok(html.includes("How should I compare SD and SG end mills?"));
  assert.ok(html.includes("Source reference:"));
  assert.ok(internalLinkPaths(html, origin, "/products/solid-carbide/").includes("/contact/"));
  assert.doesNotMatch(html, /HRC\s*\d|TiAlN|in stock|guaranteed|"FAQPage"/);
});

test("organization identifies the visible supplier without invented credentials", () => {
  const schema = organizationSchema();
  assert.equal(schema.legalName, site.company);
  assert.equal(schema.email, site.email);
  assert.equal(schema.address, site.address);
  assert.equal(schema.url, origin + "/");
  assert.deepEqual(schema.sameAs, ["https://www.facebook.com/Maiweida/", "https://www.linkedin.com/company/maivida-cutting-tools-co-ltd/", "https://vk.ru/maivida", "https://t.me/Maivida_Tools"]);
  assert.doesNotMatch(JSON.stringify(schema), /manufacturer|certified|rating|foundingDate|employee/i);
});

test("reachability ignores scripts, comments, fake href attributes and external URLs", () => {
  const pages = new Map([
    ["/", `<a href="/products/?category=inserts#results">Products</a><a href="https://other.example/orphan/">Other</a><a data-href="/orphan/">No link</a><script>const a='<a href="/orphan/">';</script><!-- <a href="/orphan/"> -->`],
    ["/products/", `<details><summary>Series</summary><a href='inserts/'>Inserts</a></details>`],
    ["/products/inserts/", `<a href="/products/inserts/model/">Model</a>`],
    ["/products/inserts/model/", `<a href="mailto:sales@maivida.com">Email</a>`],
    ["/orphan/", ""],
  ]);
  assert.deepEqual([...reachablePagePaths(pages, origin)], ["/", "/products/", "/products/inserts/", "/products/inserts/model/"]);
});

function memoryStorage() {
  const entries = new Map<string, string>();
  return { entries, getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); }, removeItem: (key: string) => { entries.delete(key); } };
}

test("AI attribution accepts only known sources, not arbitrary referrers or query data", () => {
  assert.equal(identifyEnquirySource(origin + "/?utm_source=chatgpt.com&email=private", ""), "ChatGPT");
  assert.equal(identifyEnquirySource(origin, "https://www.perplexity.ai/search/private-prompt"), "Perplexity");
  assert.equal(identifyEnquirySource(origin + "/?utm_source=unknown", "https://claude.ai/chat/private"), "Claude");
  for (const ref of ["", "https://google.com/search?q=private", "https://chatgpt.com.evil.example/", "https://chatgpt/", "javascript:alert(1)", "not a url"]) assert.equal(identifyEnquirySource(origin, ref), undefined, ref);
  assert.equal(identifyEnquirySource(origin + "/?utm_source=constructor", ""), undefined);
});

test("attribution survives internal navigation for 30 minutes and never stores URLs or personal details", () => {
  const storage = memoryStorage();
  assert.equal(captureEnquirySource(origin + "/?utm_source=chatgpt.com&email=private@example.com", "", storage, 1000), "ChatGPT");
  assert.equal(captureEnquirySource(origin + "/contact/?model=SD-4E27", origin, storage, 2000), "ChatGPT");
  assert.equal([...storage.entries.values()].join(""), '{"source":"ChatGPT","at":1000}');
  assert.equal(savedEnquirySource(storage, 1000 + 30 * 60 * 1000), undefined);
  assert.equal(storage.entries.size, 0);
});

test("corrupt or blocked attribution storage cannot prevent an enquiry", () => {
  const storage = memoryStorage();
  for (const raw of ["broken", '{"source":"unknown","at":1000}', '{"source":"ChatGPT","at":5000}', "x".repeat(300)]) {
    storage.setItem("maivida-enquiry-source", raw);
    assert.equal(savedEnquirySource(storage, 2000), undefined);
  }
  const blocked = { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); }, removeItem() { throw Error("blocked"); } };
  assert.equal(captureEnquirySource(origin + "/?utm_source=perplexity", "", blocked), "Perplexity");
  assert.equal(savedEnquirySource(blocked), undefined);
});

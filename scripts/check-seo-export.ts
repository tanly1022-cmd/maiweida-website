import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { catalogueRanges, rangePath } from "../lib/catalogue";
import { canonicalUrl, configuredGoogleVerification, productPath, STATIC_PAGE_PATHS } from "../lib/seo";
import { absoluteUrl, site, siteOrigin } from "../lib/site";
import { whatsappContact } from "../lib/whatsapp";
import source from "../data/catalogue-series.json";
import approvals from "../data/catalogue-image-approvals.json";
import type { CatalogueSeries } from "../lib/catalogue";
import { selectApprovedCatalogueSeries } from "../lib/catalogue-image-policy";
import { seriesPath } from "../lib/catalogue-products";
import { reachablePagePaths } from "../lib/crawl-links";

const root="out";
assert.ok(existsSync(root),"Run npm run build first.");
const read=(path:string)=>readFileSync(path,"utf8");
const approvedSeries = selectApprovedCatalogueSeries(source as CatalogueSeries[], approvals);
const detailPaths = approvedSeries.map(seriesPath);
const expected=new Map<string,string>([...STATIC_PAGE_PATHS, ...detailPaths].map(path=>[canonicalUrl(path),path]));
const xml=read(join(root,"sitemap.xml"));
assert.match(xml,/<urlset[^>]+xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/);
assert.ok(Buffer.byteLength(xml,"utf8")<50*1024*1024,"Sitemap is too large.");
assert.ok(expected.size<50000,"Split sitemap before exceeding the URL count limit.");
assert.doesNotMatch(xml,/<lastmod>|<priority>|<changefreq>|localhost|netlify\.app|vercel\.app/);
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
assert.equal(urls.length,expected.size,"Sitemap URL count differs from public page inventory.");
assert.equal(new Set(urls).size,urls.length,"Sitemap contains duplicate URLs.");
assert.deepEqual(new Set(urls),new Set(expected.keys()),"Sitemap contains missing or unexpected URLs.");
for (const item of approvedSeries) {
  const entry = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].find(match => match[1].includes(`<loc>${canonicalUrl(seriesPath(item))}</loc>`));
  assert.ok(entry?.[1].includes(`<image:loc>${absoluteUrl(item.image)}</image:loc>`), "Sitemap image missing: " + item.code);
}
const robots=read(join(root,"robots.txt"));
assert.match(robots,/User-Agent: \*/i); assert.match(robots,/Allow: \//);
assert.doesNotMatch(robots,/Disallow:\s*\//i);
assert.ok(robots.includes("Sitemap: "+absoluteUrl("/sitemap.xml")));
const verification=configuredGoogleVerification(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
function attr(tag:string,name:string):string|undefined {return tag.match(new RegExp('(?:^|\\s)'+name+'="([^"]*)"','i'))?.[1];}
const descriptions=new Set<string>();
const snippetPages=new Map<string,string[]>();
const staticDescriptions=new Set<string>();
const pageHtml = new Map<string, string>();
for(const [url,path] of expected){
  const file=join(root,decodeURIComponent(path),"index.html");
  assert.ok(existsSync(file),"Sitemap points at a missing HTML file: "+url);
  const html=read(file), head=html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
  pageHtml.set(path, html);
  assert.ok(head,"Missing HTML head: "+url);
  const canonical=(head.match(/<link\b[^>]*>/g)??[]).filter(tag=>attr(tag,"rel")==="canonical");
  assert.equal(canonical.length,1,"Expected exactly one canonical: "+url);
  assert.equal(attr(canonical[0],"href"),url,"Non-self-referencing canonical: "+url);
  const meta=head.match(/<meta\b[^>]*>/g)??[];
  const og=meta.find(tag=>attr(tag,"property")==="og:url");
  assert.equal(og && attr(og,"content"),url,"Open Graph URL differs from canonical: "+url);
  const desc=meta.find(tag=>attr(tag,"name")==="description");
  const content=desc && attr(desc,"content"); assert.ok(content,"Missing description: "+url); descriptions.add(content);
  const sameSnippet=snippetPages.get(content)||[]; sameSnippet.push(url); snippetPages.set(content,sameSnippet);
  if((STATIC_PAGE_PATHS as readonly string[]).includes(path)) staticDescriptions.add(content);
  const title=head.match(/<title>([^<]+)<\/title>/)?.[1]; assert.ok(title,"Missing title: "+url);
  const robot=meta.find(tag=>attr(tag,"name")==="robots");
  assert.ok(robot && /index/.test(attr(robot,"content")||""),"Missing robots index: "+url);
  assert.ok(!/noindex|nofollow/i.test(attr(robot!,"content")||""),"Unexpected indexing restriction: "+url);
  const google=meta.filter(tag=>attr(tag,"name")==="google-site-verification");
  assert.equal(google.length,verification?1:0,"Wrong Google verification-tag count: "+url);
  if(verification) assert.equal(attr(google[0],"content"),verification);
  if(path.startsWith("/products/")&&path!=="/products/"){
    const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match=>JSON.parse(match[1]));
    const detail = detailPaths.includes(path);
    const product=schemas.find(item=>item["@type"]===(detail ? "ProductGroup" : "CollectionPage"));
    assert.ok(product,"Product or range structured data missing: "+url);
    assert.equal(product.url,url,"Structured-data URL differs from canonical: "+url);
    assert.ok(!product.offers && !product.aggregateRating && !product.review,"Do not invent prices or reviews: "+url);
    // Table-only families intentionally publish the original technical sheet
    // without inventing structured variants from uncertain raster-table OCR.
    if (detail && (approvedSeries.find(item => seriesPath(item) === path)?.models.length ?? 0) > 0)
      assert.ok(product.hasVariant?.length > 0, "Product variants missing: " + url);
    const breadcrumb = schemas.find(item => item["@type"] === "BreadcrumbList");
    assert.ok(breadcrumb?.itemListElement?.length >= 3, "Breadcrumb structured data missing: " + url);
    if (detail && path.startsWith("/products/solid-carbide/")) {
      const item = approvedSeries.find(item => seriesPath(item) === path)!;
      assert.deepEqual(product.variesBy, ["https://schema.org/size"]);
      assert.deepEqual(product.hasVariant.map((variant: { sku: string; size: string }) => [variant.sku, variant.size]), item.models.map(model => [model.model, model.dimensions]));
    }
  }
}
assert.equal(staticDescriptions.size,STATIC_PAGE_PATHS.length,"Static page descriptions must be distinct.");
const reachable = reachablePagePaths(pageHtml, siteOrigin);
const unlinked = [...expected.values()].filter(path => !reachable.has(path));
assert.deepEqual(unlinked, [], "Every public page must be reachable from Home through ordinary HTML links.");
const whatsapp=whatsappContact(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
for(const path of ["/", "/products/", "/contact/"]){
  const html=read(join(root,path,"index.html"));
  assert.ok(html.includes(`href="mailto:${site.email}"`),"Business email missing: "+path);
  assert.ok(html.includes(`href="${whatsapp.href}"`),"Business messaging link missing: "+path);
}

const home=read(join(root,"index.html"));
const header=home.match(/<nav[^>]*aria-label="Main navigation"[\s\S]*?<\/nav>/)?.[0] ?? "";
let previous=-1;
for(const range of catalogueRanges){
  const position=header.indexOf(`href="${rangePath(range.id)}"`);
  assert.ok(position>previous, `Navigation order mismatch: ${range.title}`); previous=position;
}
assert.ok(home.includes('href="/catalogue/"'), "Catalogue utility link missing");
for(const file of ["404.html","404/index.html"]){
  if(!existsSync(join(root,file))) continue;
  assert.match(read(join(root,file)),/<meta name="robots" content="noindex"\s*\/?>/);
}
console.log(JSON.stringify({result:"passed",origin:siteOrigin,rangePages:catalogueRanges.length,sitemapUrls:urls.length,uniqueDescriptions:descriptions.size,sitemapBytes:statSync(join(root,"sitemap.xml")).size,googleVerificationConfigured:Boolean(verification)},null,2));

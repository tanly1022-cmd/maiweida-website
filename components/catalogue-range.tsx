import Link from "next/link";
import { catalogueRows, catalogueUrl, rangePath, type CatalogueRange } from "@/lib/catalogue";
import { getCatalogueSeries } from "@/lib/catalogue-data";
import { absoluteUrl } from "@/lib/site";
import { jsonLdString } from "@/lib/catalog-core";
import { CatalogueProductCard } from "./catalogue-product-card";
import { CatalogueInsertBrowser } from "./catalogue-insert-browser";
import { modelEnquiryPath, seriesPath } from "@/lib/catalogue-products";
import { CatalogueSpecifications } from "./catalogue-specifications";
import { SolidCarbideGuide } from "./solid-carbide-guide";
import { CatalogueSeriesIndex } from "./catalogue-series-index";
import { Arrow, Breadcrumbs, Container, Eyebrow } from "./ui";

export function CatalogueRangePage({ range }: { range: CatalogueRange }) {
  const series = getCatalogueSeries(range.id);
  const hasSeries = series.length > 0;
  const seriesColumns = series.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", name: range.heading, description: range.description, url: absoluteUrl(rangePath(range.id)), mainEntity: { "@type": "ItemList", itemListElement: series.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.code + " - " + item.name, url: absoluteUrl(seriesPath(item)) })) } };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(schema) }} />
    <Container><Breadcrumbs items={[{ label: "Products", href: "/products/" }, { label: range.title }]} /></Container>
    <section className="border-b border-line bg-paper"><Container className="py-12 md:py-16"><Eyebrow>Products / {range.title}</Eyebrow><h1 className="mt-5 max-w-4xl text-4xl md:text-5xl">{range.heading}</h1><p lang="zh-CN" className="mt-3 text-lg text-muted">{range.chinese}</p><p className="mt-6 max-w-3xl text-base leading-8 text-muted">{range.description}</p><p className="mt-4 max-w-3xl text-sm leading-7 text-muted">{hasSeries ? range.positioning : "Browse the catalogue range or contact us with your model code and application. No individual models are currently listed on this page."}</p></Container></section>
    {hasSeries ? <>
    {series.length > 12 && <Container className="pt-6"><a href={range.id === "solid-carbide" ? "#series-index-heading" : "#series-index"} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Browse the complete series index ({series.length} series)</a></Container>}
    <section aria-labelledby="featured-series" className="section-space"><Container><Eyebrow>Choose your product</Eyebrow><h2 id="featured-series" className="mt-4 text-3xl">Products &amp; model options</h2>{series.length > 12 ? <CatalogueInsertBrowser items={series.map(({ category, code, name, description, image, subcategory, models }) => ({ category, code, name, description, image, subcategory, models: models.map((model, index) => ({ model: model.model, dimensions: index === 0 ? model.dimensions : "" })) }))} {...(range.id === "inserts" ? {} : { productType: range.title, searchLabel: "Find a series or model", placeholder: range.id === "solid-carbide" ? "e.g. SD-4E, AL-3E, TD03, ball-nose" : range.id === "milling" ? "e.g. AF01, PE14, shoulder" : "e.g. MCLNR, threading, boring" })} /> : <div className={`mt-8 grid gap-5 sm:grid-cols-2 ${seriesColumns}`}>{series.map(item => <CatalogueProductCard key={item.code} item={item} />)}</div>}<p className="mt-4 text-xs leading-6 text-muted">Each product opens a dedicated page with a larger series reference image, model tables and readable specifications. Images identify the series, not every model, size or grade. The photographed model may differ in size; use the selected parameters and source drawing for exact dimensions.</p></Container></section>
    {range.id !== "inserts" && range.id !== "solid-carbide" && catalogueRows(series).length > 0 && <section id="specifications" aria-labelledby="specifications-heading" className="scroll-mt-6 border-y border-line py-12 md:py-16"><Container><Eyebrow>Compare models</Eyebrow><h2 id="specifications-heading" className="mt-4 text-3xl">Selected model specifications</h2><CatalogueSpecifications rows={catalogueRows(series)} category={range.title} /></Container></section>}
    </> : <section aria-labelledby="range-availability" className="section-space"><Container><Eyebrow>Catalogue reference</Eyebrow><h2 id="range-availability" className="mt-4 text-3xl">No models currently listed</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">For an enquiry, send the catalogue model code or your drawing, workpiece material and required quantity.</p></Container></section>}
    {range.id === "solid-carbide" && <SolidCarbideGuide series={series} />}
    {range.id !== "solid-carbide" && series.length > 12 && <CatalogueSeriesIndex series={series} />}
    <section id="range-download" className="border-b border-line bg-paper"><Container className="flex flex-col justify-between gap-6 py-10 md:flex-row md:items-center"><div><Eyebrow>Book {range.number}</Eyebrow><h2 className="mt-4 text-2xl">Optional catalogue reference</h2><p className="mt-3 text-sm leading-6 text-muted">{range.pages} PDF pages{range.contentPages !== range.pages ? ` / ${range.contentPages} content pages plus cover and contact page` : ""}. Additional model tables and reference drawings. {hasSeries ? "Product specifications above can be viewed without downloading." : "Use the catalogue model code or send your drawing for a specification review."}</p></div><a href={catalogueUrl(range)} download className="button button-outline shrink-0">Download Catalogue (PDF · {range.pages} pages)<Arrow diagonal /></a></Container></section>
    <section id="range-enquiry" className="section-space"><Container className="flex flex-col justify-between gap-7 md:flex-row md:items-center"><div><Eyebrow>{range.title} enquiry</Eyebrow><h2 className="mt-4 text-3xl">{hasSeries ? "Found a series that fits?" : "Ask about this range"}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Send the model, workpiece material, quantity and machine details. For a different size or geometry, attach your drawing.</p></div><a href={modelEnquiryPath(range.title)} className="button button-dark shrink-0">Send enquiry <Arrow /></a></Container><Container className="mt-8"><Link href="/products/" className="inline-flex min-h-11 items-center text-xs underline underline-offset-4">Back to all six ranges</Link></Container></section>
  </>;
}

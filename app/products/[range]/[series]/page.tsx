import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SolidCarbideModelTable } from "@/components/solid-carbide-model-table";
import { CatalogueModelSelector } from "@/components/catalogue-model-selector";
import { CatalogueProductCard } from "@/components/catalogue-product-card";
import { CatalogueTechnicalSheets } from "@/components/catalogue-technical-sheets";
import { CatalogueTableEnquiry } from "@/components/catalogue-table-enquiry";
import { Arrow, Breadcrumbs, Container, Eyebrow } from "@/components/ui";
import { catalogueUrl, getCatalogueRange, rangePath } from "@/lib/catalogue";
import { getAllCatalogueSeries, getCatalogueSeries } from "@/lib/catalogue-data";
import { modelEnquiryPath, seriesPath, seriesSchema, seriesSlug } from "@/lib/catalogue-products";
import { jsonLdString } from "@/lib/catalog-core";
import { seriesMetadata } from "@/lib/seo";
import { solidCarbideSummary } from "@/lib/solid-carbide-content";
import { siteOrigin } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllCatalogueSeries().map(item => ({ range: item.category, series: seriesSlug(item.code) }));
}
type Props = { params: Promise<{ range: string; series: string }> };
async function lookup(params: Props["params"]) {
  const values = await params;
  const range = getCatalogueRange(values.range);
  if (!range) notFound();
  const item = getCatalogueSeries(range.id).find(item => seriesSlug(item.code) === values.series);
  if (!item) notFound();
  return { range, item };
}
export async function generateMetadata({ params }: Props) {
  const { item } = await lookup(params);
  return seriesMetadata(item);
}
export default async function ProductDetail({ params }: Props) {
  const { range, item } = await lookup(params);
  const solidCarbide = range.id === "solid-carbide";
  const summary = solidCarbideSummary(item);
  const related = getCatalogueSeries(range.id).filter(other => other.code !== item.code).sort((a, b) => Number(b.subcategory === item.subcategory) - Number(a.subcategory === item.subcategory)).slice(0, 3);
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(seriesSchema(item, siteOrigin)) }} />
    <Container><Breadcrumbs items={[{ label: "Products", href: "/products/" }, { label: range.title, href: rangePath(range.id) }, { label: item.code }]} /></Container>
    <section className="border-b border-line"><Container className="py-8 md:py-12">
      <Eyebrow>{range.title} / {item.code}</Eyebrow><h1 className="mt-4 max-w-4xl text-3xl md:text-4xl">{item.name}</h1><p className="mt-5 max-w-3xl text-base leading-8 text-muted">{item.description}</p>
      {summary && <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">{summary.facts.join(" / ")}. Check the selected model for its exact dimensions.</p>}
      <div className="mt-8 grid min-w-0 items-start gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div className="min-w-0"><a href={item.image} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${item.code} image`} className="flex aspect-[4/3] items-center justify-center border border-line bg-white p-5 md:p-8"><Image src={item.image} alt={`${item.code} ${item.name} - series reference image`} width={800} height={600} unoptimized loading="lazy" className="h-full w-full object-contain" /></a><p className="mt-4 text-sm leading-6 text-muted">Click the image to enlarge. Same-appearance sizes share one series photograph. Use the model table and technical drawing for exact dimensions.</p></div>
        {item.models.length ? <CatalogueModelSelector series={item} /> : <CatalogueTableEnquiry code={item.code} />}
      </div>
    </Container></section>
    {item.technicalSheets?.length ? <section id="technical-specifications" className="section-space scroll-mt-6 border-b border-line"><Container><Eyebrow>Model tables / technical drawings</Eyebrow><h2 className="mt-4 text-3xl">{solidCarbide ? "Dimension drawing" : "Dimensions & insert references"}</h2><p className="mt-4 text-sm leading-7 text-muted">{solidCarbide ? "Use the symbols in this drawing with the selected model dimensions. Different shank sizes may use different drawing references." : "Read the model and its dimensions in the same row. Enlarge a table for a closer view; original-size mode supports scrolling on mobile."}</p><CatalogueTechnicalSheets sheets={item.technicalSheets} /></Container></section> : null}
    <section id="model-specifications" className="section-space"><Container>
      {item.models.length > 0 && <>
      <Eyebrow>Specifications / on this page</Eyebrow><h2 className="mt-4 text-3xl">Compare all model options</h2><p className="mt-4 text-sm leading-7 text-muted">No PDF download needed. Select a model above for its individual parameters. Scroll the table sideways on smaller screens.</p>
      {solidCarbide ? <SolidCarbideModelTable code={item.code} models={item.models} /> : <div role="region" aria-label={`${item.code} model comparison, horizontally scrollable`} tabIndex={0} className="mt-7 overflow-x-auto border border-line"><table className="spec-table min-w-[800px]"><caption className="sr-only">{item.code} models and verified specifications</caption><thead><tr><th scope="col" className="!w-auto min-w-52">Model</th><th scope="col">Dimensions / specification</th><th scope="col">Application / grade</th><th scope="col">Enquiry</th></tr></thead><tbody>{item.models.map(model => <tr key={model.model}><th scope="row" className="!w-auto min-w-52 whitespace-nowrap font-mono">{model.model}</th><td className="min-w-60 leading-7">{model.dimensions}</td><td className="min-w-48 leading-7">{model.material}{model.grades?.length ? <span className="mt-2 block font-semibold">{model.grades.join(" / ")}</span> : null}</td><td><Link href={modelEnquiryPath(model.model, model.grades?.[0])} className="inline-flex min-h-11 items-center underline underline-offset-4">Enquire</Link></td></tr>)}</tbody></table></div>}
      </>}
      <p className="mt-4 text-sm leading-7 text-muted">{solidCarbide ? "Confirm grade, coating, tolerances and cutting conditions before ordering. Listed options are catalogue references, not live stock or performance guarantees." : "Confirm grade, insert compatibility, tolerances and cutting conditions before ordering. Listed options are references, not live stock or performance guarantees."}</p>
      <div className="mt-8 flex flex-col justify-between gap-4 border-y border-line py-6 sm:flex-row sm:items-center"><p className="text-sm leading-7 text-muted">Optional reference: {range.title} catalogue{item.pdfPage ? `, PDF page ${item.pdfPage}` : ""}.</p><a href={`${catalogueUrl(range)}${item.pdfPage ? `#page=${item.pdfPage}` : ""}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">Open catalogue (PDF) <Arrow diagonal /></a></div>
    </Container></section>
    {related.length > 0 && <section className="border-t border-line py-12"><Container><h2 className="text-2xl">More {range.title.toLowerCase()} products</h2><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map(other => <CatalogueProductCard key={other.code} item={other} />)}</div></Container></section>}
  </>;
}

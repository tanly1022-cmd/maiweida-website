import Image from "next/image";
import Link from "next/link";
import { CatalogueProductCard } from "@/components/catalogue-product-card";
import { Arrow, Breadcrumbs, Container, Eyebrow, PageIntro } from "@/components/ui";
import { catalogueRanges, rangePath } from "@/lib/catalogue";
import { getCatalogueSeries } from "@/lib/catalogue-data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("CNC Cutting Tools, Carbide Inserts & Toolholders", "Browse carbide inserts, turning tools, milling cutters, U drills and toolholders. Compare model images and dimensions, or explore the solid carbide catalogue.", "/products/");
export default function Products() {
  const ranges = catalogueRanges.map(range => ({ ...range, series: getCatalogueSeries(range.id) }));
  const populated = ranges.filter(range => range.series.length > 0);
  return <>
    <Container><Breadcrumbs items={[{ label: "Products" }]} /></Container>
    <PageIntro label="Products / Find your tool" title="CNC cutting tools, with model details.">Browse carbide inserts, turning tools, indexable milling cutters, U drills and toolholders. Open a listed product for clear images and dimensions, then select the model you need. The solid carbide range offers catalogue references and selection guidance.</PageIntro>
    <section className="border-b border-line py-8"><Container><nav aria-label="Product categories" className="flex flex-wrap gap-3">{ranges.map(range => <Link key={range.id} href={range.series.length ? `#${range.id}` : rangePath(range.id)} className="inline-flex min-h-12 items-center gap-3 border border-line px-4 py-3 text-sm font-semibold">{range.title}<span className="font-mono text-xs text-muted">{range.series.length || "Reference"}</span></Link>)}</nav></Container></section>
    {populated.map(range => <section key={range.id} id={range.id} className="scroll-mt-6 border-b border-line py-12 md:py-16"><Container>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><Eyebrow>{range.series.length} product series / {range.series.some(item => !item.models.length) ? "model tables online" : `${range.series.reduce((sum, item) => sum + item.models.length, 0)} model options`}</Eyebrow><h2 className="mt-4 text-3xl">{range.heading}</h2></div><Link href={rangePath(range.id)} className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">View all {range.title.toLowerCase()} <Arrow /></Link></div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{range.series.slice(0, 3).map(item => <CatalogueProductCard key={item.code} item={item} />)}</div>
    </Container></section>)}
    {ranges.some(range => !range.series.length) && <section className="section-space"><Container><Eyebrow>Additional ranges</Eyebrow><h2 className="mt-4 text-2xl">Catalogue references</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">No individual models currently listed for these ranges. Send your model code or drawing; we will confirm the details rather than substitute a different product image.</p><div className="mt-7 grid gap-5 sm:grid-cols-2">{ranges.filter(range => !range.series.length).map(range => <Link href={rangePath(range.id)} key={range.id} className="flex min-w-0 items-center gap-5 border border-line p-5"><Image src={range.image} alt={range.heading} width={160} height={120} unoptimized loading="lazy" className="h-24 w-28 shrink-0 object-contain" /><div><h3 className="text-xl">{range.title}</h3><p className="mt-2 text-sm text-muted">Catalogue reference &amp; enquiry</p></div><Arrow /></Link>)}</div></Container></section>}
    <section className="border-t border-line bg-paper py-8"><Container className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><p className="text-sm leading-7 text-muted">Prefer the full catalogue? All six ranges remain available in the download centre.</p><Link href="/catalogue/" className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">Catalogue centre <Arrow /></Link></Container></section>
  </>;
}

import Image from "next/image";
import Link from "next/link";
import { CatalogDownloads } from "@/components/catalog-downloads";
import { Arrow, Breadcrumbs, Container, PageIntro } from "@/components/ui";
import { catalogueRanges, rangePath } from "@/lib/catalogue";
import { getCatalogueSeries } from "@/lib/catalogue-data";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata("Products / Six Catalogue Ranges", "Browse six MAIVIDA catalogue ranges: solid carbide, holemaking, milling, turning, inserts and tool systems. Compare selected models or download the complete book.", "/products/");
export default function Products() {
  const ranges = catalogueRanges.map(range => ({ ...range, hasModels: getCatalogueSeries(range.id).length > 0 }));
  return <><Container><Breadcrumbs items={[{ label: "Products" }]} /></Container><PageIntro label="Products / 01—06" title="Six ranges. The same order as your catalogues.">Choose the book you are using. Reviewed product series and searchable model tables are shown where suitable photographs are available; the other ranges remain as catalogue references.</PageIntro><section className="section-space"><Container><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ranges.map(range => <article key={range.id} className="flex min-w-0 flex-col border border-line"><Link href={rangePath(range.id)} aria-label={range.title} className="block border-b border-line"><Image src={range.image} alt={range.heading} width={600} height={450} loading="lazy" unoptimized className="aspect-[4/3] w-full object-contain p-6" /></Link><div className="flex flex-1 flex-col p-6"><p className="font-mono text-xs text-muted">Catalogue {range.number}{!range.hasModels && " / Catalogue reference"}</p><h2 className="mt-3 text-2xl">{range.title}</h2><p lang="zh-CN" className="mt-2 text-sm text-muted">{range.chinese}</p><p className="mt-4 flex-1 text-sm leading-7 text-muted">{range.description}</p>{!range.hasModels && <p className="mt-3 text-xs leading-6 text-muted">No individual models currently listed.</p>}<Link href={rangePath(range.id)} className="mt-6 flex min-h-11 items-center justify-between gap-3 border-t border-line pt-3 text-xs font-semibold">View range <Arrow /></Link></div></article>)}</div></Container></section><CatalogDownloads /></>;
}

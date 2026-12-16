import Link from "next/link";
import type { CatalogueSeries } from "@/lib/catalogue";
import { seriesPath } from "@/lib/catalogue-products";
import { Container, Eyebrow } from "./ui";

/** Keep every reviewed detail page reachable without operating client pagination. */
export function CatalogueSeriesIndex({ series }: { series: CatalogueSeries[] }) {
  const groups = new Map<string, CatalogueSeries[]>();
  for (const item of series) {
    const label = item.subcategory || "Other series";
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  return <section id="series-index" aria-labelledby="series-index-heading" className="section-space scroll-mt-8 border-t border-line">
    <Container>
      <Eyebrow>All series</Eyebrow>
      <h2 id="series-index-heading" className="mt-4 text-3xl">Find a series by code or operation</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">Browse all {series.length} listed series below. Each link opens its own product image and specification table. Model counts describe catalogue options; availability is confirmed with your enquiry.</p>
      <div className="mt-8 divide-y divide-line border-y border-line">{[...groups].map(([label, items]) => <details key={label} className="group py-2">
        <summary className="min-h-11 cursor-pointer py-3 text-base font-semibold">{label} <span className="font-normal text-muted">({items.length} series)</span></summary>
        <ul className="grid gap-x-8 pb-5 md:grid-cols-2">{items.map(item => <li key={item.code} className="min-w-0 border-t border-line py-3">
          <Link href={seriesPath(item)} className="inline-flex min-h-11 items-center break-words text-sm font-semibold underline underline-offset-4">{item.code} — {item.name}</Link>
          <p className="text-xs leading-6 text-muted">{item.models.length > 0 ? `${item.models.length} model options · Compare dimensions and references` : "View the source specification sheet"}</p>
        </li>)}</ul>
      </details>)}</div>
    </Container>
  </section>;
}

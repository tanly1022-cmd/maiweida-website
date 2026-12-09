import Link from "next/link";
import { CATALOGS_PATH, catalogDownloadUrl, productCatalogs } from "@/lib/catalog-downloads";
import { Arrow, Container, Eyebrow } from "./ui";

export function CatalogDownloads({ heading = true }: { heading?: boolean }) {
  return <section id="product-catalogs" aria-label="Product catalogs" className="border-y border-line bg-paper">
    <Container className="py-12 md:py-16">
      {heading && <div className="flex flex-wrap items-end justify-between gap-6">
        <div><Eyebrow>MAIVIDA resources</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Product catalogs</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted">Explore the range, then open a product series to compare exact models and dimensions.</p></div>
        <Link href={CATALOGS_PATH} className="inline-flex min-h-11 items-center gap-4 text-sm font-semibold">Catalog center <Arrow /></Link>
      </div>}
      <ul className={`${heading ? "mt-8 " : ""}grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
        {productCatalogs.map((catalog, index) => <li key={catalog.id} id={`catalog-${catalog.id}`} className="flex min-w-0 flex-col border border-line bg-white p-6">
          <div aria-hidden="true" className="mb-6 flex h-32 items-end justify-between border-b border-line bg-paper p-4">
            <div className="border-l-2 border-orange pl-3"><span className="block text-xs font-bold tracking-widest">MAIVIDA</span><span className="mt-2 block text-[10px] text-muted">{catalog.label}</span></div>
            <span className="font-mono text-xs text-muted">0{index + 1} / PDF</span>
          </div>
          <h3 className="text-xl">{catalog.title}</h3>
          <p className="mt-3 flex-1 text-sm leading-6 text-muted">{catalog.description}</p>
          <p className="mt-5 text-xs text-muted">PDF / {catalog.size}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 border-t border-line pt-3 text-xs font-semibold">
            <a href={catalog.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-orange" aria-label={`Read ${catalog.title} PDF (opens in a new tab)`}>Read online <Arrow diagonal /></a>
            {catalogDownloadUrl(catalog.url) && <a href={catalogDownloadUrl(catalog.url)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-orange" aria-label={`Download ${catalog.title} PDF (opens in a new tab)`}>Download <span aria-hidden="true">↓</span></a>}
          </div>
        </li>)}
      </ul>
      <p className="mt-6 max-w-3xl text-xs leading-6 text-muted">PDFs open in Google Drive. Large files may take longer to load; Google Drive may ask you to confirm a download. Share the catalog model and page number with your enquiry.</p>
    </Container>
  </section>;
}

import Link from "next/link";
import { productCatalogs } from "@/lib/catalog-downloads";
import { catalogueIndex, rangePath } from "@/lib/catalogue";
import { Arrow, Container, Eyebrow } from "./ui";

export function CatalogDownloads({ heading = true }: { heading?: boolean }) {
  return <section id="product-catalogs" aria-label="Product catalogues" className="border-y border-line bg-paper"><Container className="py-12 md:py-16">
    {heading && <div className="flex flex-wrap items-end justify-between gap-6"><div><Eyebrow>Six ranges / Six books</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Find your catalogue.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">The book numbers match our product navigation. Keep the model and page number with your enquiry.</p></div><Link href="/catalogue/" className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">Catalogue centre <Arrow /></Link></div>}
    <ol className={`${heading ? "mt-8 " : ""}grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6`}>
      {productCatalogs.map(book => <li key={book.id} id={`catalog-${book.id}`} className="flex min-w-0 flex-col border border-line bg-white p-5"><span className="font-mono text-3xl text-silver">{book.number}</span><h3 className="mt-5 text-lg">{book.title}</h3><p className="mt-3 flex-1 text-xs leading-6 text-muted">{book.pages} PDF pages</p><a href={book.url} download className="mt-5 flex min-h-11 items-center justify-between gap-2 border-t border-line text-xs font-semibold" aria-label={`Download ${book.title} catalogue, ${book.pages} pages`}>Download <span aria-hidden="true">↓</span></a><Link href={rangePath(book.id)} className="inline-flex min-h-11 items-center text-xs text-muted underline underline-offset-4">View range</Link></li>)}
    </ol>
    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5"><p className="text-xs leading-6 text-muted">Not sure where to start? Book 00 maps the complete set.</p><a href={catalogueIndex.url} download className="inline-flex min-h-11 items-center gap-3 text-xs font-semibold">Download 00 / Catalogue Index (PDF · 3 pages) <span aria-hidden="true">↓</span></a></div>
  </Container></section>;
}

import Link from "next/link";
import type { Product } from "@/lib/catalog-core";
import { CATALOGS_PATH } from "@/lib/catalog-downloads";
import { END_MILLS_PATH, endMillSummary } from "@/lib/end-mill-catalog";
import { Arrow, Eyebrow } from "./ui";

export function EndMillRelated({ product, products }: { product: Product; products: Product[] }) {
  if (!product.endMill) return null;
  const related = products.filter(item => item.id !== product.id && item.endMill && item.categoryId === product.categoryId);
  return <section aria-labelledby="end-mill-next" className="mb-16 border-t border-line pt-9">
    <div className="flex flex-wrap items-end justify-between gap-6"><div><Eyebrow>Continue your selection</Eyebrow><h2 id="end-mill-next" className="mt-4 text-2xl md:text-3xl">{related.length ? "Compare related series." : "Complete your tooling brief."}</h2></div><Link href={END_MILLS_PATH} className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">All end mill geometries <Arrow /></Link></div>
    {!!related.length && <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map(item => <li key={item.id}><Link href={`/products/${item.id}/`} className="block h-full border border-line p-5 hover:bg-paper"><span className="flex items-center justify-between gap-3 font-semibold">{item.model}<Arrow diagonal /></span><span className="mt-3 block text-sm text-muted">{item.endMill!.length} / {item.endMill!.geometry}</span><span className="mt-2 block text-xs leading-6 text-muted">D {endMillSummary(item)!.diameter} mm · {item.endMill!.variants.length} catalog combinations</span></Link></li>)}</ul>}
    <div className="mt-7 flex flex-wrap items-center justify-between gap-5 border border-line bg-paper p-6"><p className="max-w-xl text-sm leading-7 text-muted">Working from a PDF? Include its model and page number, plus your workpiece material, dimensions and quantity.</p><Link href={CATALOGS_PATH} className="button button-outline">Read / download catalogs <Arrow diagonal /></Link></div>
  </section>;
}

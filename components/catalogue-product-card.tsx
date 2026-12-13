import Image from "next/image";
import Link from "next/link";
import type { CatalogueSeries } from "@/lib/catalogue";
import { seriesPath } from "@/lib/catalogue-products";
import { Arrow } from "./ui";

export type CatalogueCardData = Pick<CatalogueSeries, "category" | "code" | "name" | "description" | "image" | "subcategory"> & {
  models: { model: string; dimensions: string }[];
};

export function CatalogueProductCard({ item }: { item: CatalogueCardData }) {
  return <article className="flex min-w-0 flex-col border border-line bg-white">
    <Link href={seriesPath(item)} aria-label={`View ${item.name}`} className="block aspect-[4/3] border-b border-line p-5">
      <Image src={item.image} alt={`${item.code} ${item.name} - series reference image`} width={800} height={600} unoptimized loading="lazy" className="h-full w-full object-contain" />
    </Link>
    <div className="flex flex-1 flex-col p-5 md:p-6">
      <p className="font-mono text-xs text-muted">{item.code} / {item.models.length ? `${item.models.length} model ${item.models.length === 1 ? "option" : "options"}` : "Model & dimension table"}</p>
      <h3 className="mt-3 text-xl"><Link href={seriesPath(item)}>{item.name}</Link></h3>
      <p className="mt-3 flex-1 text-sm leading-7 text-muted">{item.description}</p>
      <p className="mt-4 border-t border-line pt-4 text-sm leading-6">{item.models[0]?.dimensions || "Open the product to compare model codes, dimensions and the technical drawing."}</p>
      <Link href={seriesPath(item)} className="mt-5 inline-flex min-h-11 items-center justify-between gap-3 text-sm font-semibold">View product &amp; specifications <Arrow /></Link>
    </div>
  </article>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser, CatalogView } from "@/components/catalog-browser";
import { CatalogDownloads } from "@/components/catalog-downloads";
import { navigationCategories, products } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { toPublicCard } from "@/lib/catalog-public";
import { createCatalogDelivery } from "@/lib/catalog-delivery";

export const metadata: Metadata = pageMetadata(
  "Carbide Cutting Tools & CNC Toolholding Catalog",
  "Browse MAIVIDA cutting tool and CNC toolholding models. Compare models and send your model, quantity and machining requirements for a quote.",
  "/products/",
);

export default function Products() {
  const { manifest, initialCards } = createCatalogDelivery(products.map(toPublicCard));
  // The build reads private JSON on the server. The exported browser receives
  // normalized English display data only; original bilingual rows stay private.
  return <>
    <Suspense fallback={<CatalogView products={initialCards} categories={navigationCategories} summary={manifest} paged />}>
      <CatalogBrowser initialCards={initialCards} categories={navigationCategories} manifest={manifest} />
    </Suspense>
    <CatalogDownloads />
  </>;
}

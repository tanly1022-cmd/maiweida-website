import Link from "next/link";
import type { Product } from "@/lib/catalog-core";
import { END_MILL_FAMILIES } from "@/lib/end-mill-catalog";
import { EndMillSeriesBrowser } from "./end-mill-series-browser";
import { CATALOGS_PATH } from "@/lib/catalog-downloads";
import { Arrow, Breadcrumbs, Container, Eyebrow, PageIntro } from "./ui";

export function EndMillCatalog({ products }: { products: Product[] }) {
  const endMills = products.filter(product => product.endMill && END_MILL_FAMILIES.some(family => family.id === product.categoryId));
  const options = endMills.reduce((sum, product) => sum + product.endMill!.variants.length, 0);
  return <>
    <PageIntro label="MAIVIDA / Milling tools" title="Solid Carbide End Mills">
      <p>Square, ball nose, corner radius and aluminum end mills from Zhuzhou, China. Compare catalog dimensions, select a model and share your workpiece and machine details for application-based selection support.</p>
      <p className="mt-5 text-sm">{endMills.length} series · {options} catalog model / dimension combinations</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="#end-mill-series" className="button button-dark">Compare end mill series <Arrow /></Link>
        <Link href="/contact/" className="button button-outline">Request a Quote <Arrow diagonal /></Link>
      </div>
    </PageIntro>
    <Container>
      <Breadcrumbs items={[{ label: "Products", href: "/products/" }, { label: "Solid Carbide End Mills" }]} />
      <EndMillSeriesBrowser products={endMills} />
      <section aria-labelledby="end-mill-selection" className="grid gap-9 py-12 md:py-16 lg:grid-cols-2">
        <div>
          <Eyebrow>Selection support</Eyebrow>
          <h2 id="end-mill-selection" className="mt-4 text-3xl">Choose an end mill by the job and the exact dimensions.</h2>
          <p className="mt-5 text-sm leading-7 text-muted">Start with the required geometry, then check cutting diameter D, radius R, flute length H, overall length L and shank diameter d. Each product page lists the catalog combinations; a range does not mean every intermediate size is available.</p>
          <p className="mt-4 text-sm leading-7 text-muted">Send the workpiece material and hardness, machining operation, machine interface, required dimensions and quantity. We use these details to discuss the grade, coating and cutting conditions for your application.</p>
        </div>
        <div className="border border-line bg-paper p-6 md:p-8">
          <h3 className="text-xl">From catalog reference to a focused enquiry</h3>
          <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm leading-7 text-muted">
            <li>Open a series and compare its model and dimension table.</li>
            <li>Select the exact model and shank combination for your enquiry.</li>
            <li>Review any flagged source-code discrepancies before ordering.</li>
          </ol>
          <Link href="/contact/" className="button button-dark mt-6">Discuss your application <Arrow /></Link>
          <Link href={CATALOGS_PATH} className="mt-5 block text-sm underline decoration-silver underline-offset-4">View / download product catalogs</Link>
        </div>
      </section>
      <p className="border-t border-line py-6 text-xs leading-6 text-muted">Images illustrate the tool geometry, not the exact model, length or coating. Use the selected model's dimension table. <Link href="/products/" className="underline underline-offset-4">Browse all cutting tools and toolholding</Link>.</p>
    </Container>
  </>;
}

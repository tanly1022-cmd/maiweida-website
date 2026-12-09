import type { Metadata } from "next";
import { CatalogDownloads } from "@/components/catalog-downloads";
import { Breadcrumbs, Container, PageIntro, QuoteCTA } from "@/components/ui";
import { CATALOGS_PATH } from "@/lib/catalog-downloads";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Product Catalogs & PDF Downloads", "Read and download MAIVIDA product catalogs for carbide cutting tools, mining and construction tools, carbide rods and the comprehensive range.", CATALOGS_PATH);

export default function Catalogs() {
  return <>
    <PageIntro label="MAIVIDA / Resources" title="Product catalogs">
      <p>Four catalogs. One place to explore the range. Read online or download a PDF, then send us the model, dimensions and application you need.</p>
    </PageIntro>
    <Container><Breadcrumbs items={[{ label: "Catalogs" }]} /></Container>
    <CatalogDownloads heading={false} />
    <QuoteCTA />
  </>;
}

import { CatalogDownloads } from "@/components/catalog-downloads";
import { Breadcrumbs, Container, PageIntro } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata("Catalogue Centre / PDF Downloads", "Download the MAIVIDA catalogue index and six product books. Book numbers match the website ranges; use the model and printed page with your enquiry.", "/catalogue/");
export default function Catalogue() { return <><Container><Breadcrumbs items={[{ label: "Catalogues" }]} /></Container><PageIntro label="Resources / Catalogues" title="The complete set, in six books.">Start with the three-page index or download a range below. Each file downloads directly. Page counts include the cover and contact pages where present.</PageIntro><CatalogDownloads heading={false} /></>; }

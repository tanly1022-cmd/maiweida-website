import { CatalogueRangePage } from "@/components/catalogue-range";
import { getCatalogueRange, rangePath } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";
const range = getCatalogueRange("solid-carbide")!;
export const metadata = pageMetadata(range.heading, range.description, rangePath(range.id), range.image);
export default function Range() { return <CatalogueRangePage range={range} />; }

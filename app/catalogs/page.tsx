// Compatibility page for local preview; Netlify sends a permanent redirect to /catalogue/.
export { default } from "../catalogue/page";
import { pageMetadata } from "@/lib/seo";
export const metadata = { ...pageMetadata("Catalogue Centre", "The catalogue centre has moved. Download the current MAIVIDA index and six product books.", "/catalogue/"), robots: { index: false, follow: true } };

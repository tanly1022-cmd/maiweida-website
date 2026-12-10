import { resolveSiteOrigin } from "./site-origin";

export const site = {
  name: "MAIVIDA",
  company: "Maivida Cutting Tools Co., Ltd.",
  address: "Building 6, Guanshen Intelligent Manufacturing Technology Equipment City, Zhuzhou, Hunan, China",
  description: "Solid carbide end mills and drills, indexable U drills and custom tooling from Zhuzhou, China. Compare six MAIVIDA catalogue ranges and send your specification for a quote.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "sales@maivida.com",
};
// Keep one production origin even when the environment variable was not set.
export const siteOrigin = resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
export function absoluteUrl(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) throw new Error("Expected a root-relative site path.");
  const url = new URL(path, siteOrigin);
  if (url.origin !== siteOrigin) throw new Error("Site URL must stay on the canonical origin.");
  return url.toString();
}
export function rfqHref(model?: string) { return model ? `/contact?model=${encodeURIComponent(model)}` : "/contact"; }
export const industries = [
  { id: "automotive", number: "01", title: "Automotive", focus: "Repeatable processes start with a defined requirement.", description: "For an automotive machining enquiry, identify the component, workpiece material and operation. Include the machine interface, drawing tolerances and the current tooling setup so the discussion stays specific.", checks: ["Component and operation", "Material and tolerance", "Machine and tool interface"] },
  { id: "mold", number: "02", title: "Mold & die", focus: "Make reach, access and finish part of the brief.", description: "Deep cavities and detailed features call for a clear description of access and overhang. Share the intended operation, material condition and finish requirement before discussing a tooling choice.", checks: ["Cavity access and reach", "Material condition", "Surface finish requirement"] },
  { id: "aerospace", number: "03", title: "Aerospace", focus: "Put application requirements before product selection.", description: "Send the exact workpiece grade, process constraints and documentation your project calls for. Include any approval requirements in the application brief.", checks: ["Exact workpiece grade", "Process constraints", "Required documentation"] },
  { id: "machinery", number: "04", title: "General machinery", focus: "Connect the model to the job on the machine.", description: "For mixed production or a replacement toolholding enquiry, send the existing model reference and machine connection details. Add the working envelope and operation so alternatives can be discussed against the same brief.", checks: ["Existing model reference", "Connection and envelope", "Operation and quantity"] },
  { id: "energy", number: "05", title: "Energy", focus: "Define the component, conditions and acceptance checks.", description: "Share the component drawing, workpiece material and intended machining operation. Include the inspection and documentation your project needs.", checks: ["Component and material", "Machining operation", "Acceptance requirements"] },
];
export const faqs = [
  { question: "How do I request a quotation?", answer: "Email your drawing or model to sales@maivida.com, or use the enquiry form. Include the quantity, workpiece material, machine interface and delivery destination so we can prepare a quotation and lead time." },
  { question: "Can I enquire if I do not have a model number?", answer: "Yes. Send a drawing or describe the machining operation and machine connection. We will first tell you whether the job fits our supply network." },
  { question: "Can you supply specials made to drawing?", answer: "Yes. We organise production with partner workshops in Zhuzhou. Share the drawing, critical dimensions, tolerances and quantity; we review the job before discussing price." },
  { question: "Where can I find product drawings or an English PDF?", answer: "Open the Catalogue Centre to download the index and six product books. For a model drawing or a specific English document, email us the model code and the file you need." },
  { question: "What is the minimum order?", answer: "Small trial quantities are welcome. The minimum depends on the model, grade and whether custom production is needed; confirm it with your enquiry." },
  { question: "How long does a quotation and a delivery take?", answer: "We aim to reply within 24 hours. A custom quotation may need more technical details first. Stock status, production time and the delivery basis are confirmed on the quotation." },
  { question: "How do payment and shipping work?", answer: "Shipping is quoted against your forwarder and destination - FOB, CIF or DDP, whichever suits the order. Payment terms are written on the quotation and fixed before the order. Trial orders are welcome." },
];

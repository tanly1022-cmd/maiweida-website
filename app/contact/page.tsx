import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui";
import { RfqForm } from "@/components/rfq-form";
import { site } from "@/lib/site";
import { drawingEmailHref } from "@/lib/positioning";
import { pageMetadata } from "@/lib/seo";
import { RfqQueryForm } from "@/components/rfq-query-form";
import { ContactLinks } from "@/components/contact-links";
import { Icon } from "@/components/icon";

export const metadata: Metadata = pageMetadata(
  "Contact / Request a Quote",
  "Send Maivida Tech a drawing or model, workpiece material, machine interface, quantity and delivery date. Use the enquiry form or email your drawing to Zhuzhou.",
  "/contact/",
);

export default function Contact() {
  return <Container>
    <div className="pb-8 pt-8 md:pt-12"><Eyebrow>Contact / RFQ</Eyebrow><h1 className="mt-3 text-3xl md:text-4xl">Send a drawing or model.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">We confirm the fit before quoting. Start with the job and your machine interface.</p></div>
    <div className="grid items-start gap-12 pb-20 lg:grid-cols-[1.6fr_.8fr] lg:gap-20">
      <Suspense fallback={<RfqForm />}><RfqQueryForm /></Suspense>
      <aside aria-labelledby="enquiry-guide" className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        <Eyebrow>Prefer direct contact?</Eyebrow>
        <h2 id="enquiry-guide" className="mt-5 text-2xl leading-snug">{site.company}</h2>
        <div className="mt-5 border-b border-line pb-7"><ContactLinks /><address className="mt-5 flex items-start gap-3 text-sm leading-7 not-italic text-muted"><Icon name="pin" className="mt-1 text-steel" /><span><span className="sr-only">Address: </span>{site.address}</span></address></div>
        <h3 className="mt-7 text-lg">Have a drawing to attach?</h3>
        <p className="mt-3 text-sm leading-7 text-muted">The form accepts your drawing reference and job details, not file attachments. Email the drawing and use the same model reference so we can connect both.</p>
        <a href={drawingEmailHref} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4"><Icon name="mail" />Email a drawing</a>
        <p className="mt-7 text-sm leading-7 text-muted">Include the workpiece material, machine interface, quantity, required delivery date and destination.</p>
        <Link href="/products/" className="mt-5 inline-block text-sm text-steel underline decoration-orange underline-offset-4">Return to the product catalog</Link>
      </aside>
    </div>
  </Container>;
}

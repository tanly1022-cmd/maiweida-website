import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui";
import { RfqForm } from "@/components/rfq-form";
import { faqs, site } from "@/lib/site";
import { rfqAttachmentHref } from "@/lib/rfq";
import { pageMetadata } from "@/lib/seo";
import { RfqQueryForm } from "@/components/rfq-query-form";
import { ContactLinks } from "@/components/contact-links";
import { Icon } from "@/components/icon";
import { SocialLinks } from "@/components/social-links";

export const metadata: Metadata = pageMetadata(
  "Contact / Request a Quote",
  "Contact MAIVIDA with your tooling requirements. Leave your email and a short message, or email us drawings and attachments.",
  "/contact/",
);

export default function Contact() {
  return <Container>
    <div className="pb-8 pt-8 md:pt-12"><Eyebrow>Contact / RFQ</Eyebrow><h1 className="mt-3 text-3xl md:text-4xl">Tell us what you need.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Leave your email and a short message. We can confirm the technical details in our reply.</p></div>
    <div className="grid items-start gap-12 pb-20 lg:grid-cols-[1.6fr_.8fr] lg:gap-20">
      <Suspense fallback={<RfqForm />}><RfqQueryForm /></Suspense>
      <aside aria-labelledby="enquiry-guide" className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        <Eyebrow>Prefer direct contact?</Eyebrow>
        <h2 id="enquiry-guide" className="mt-5 text-2xl leading-snug">{site.company}</h2>
        <div className="mt-5 border-b border-line pb-7"><ContactLinks /><address className="mt-5 flex items-start gap-3 text-sm leading-7 not-italic text-muted"><Icon name="pin" className="mt-1 text-steel" /><span><span className="sr-only">Address: </span>{site.address}</span></address></div>
        <SocialLinks />
        <h3 className="mt-7 text-lg">Drawings &amp; attachments</h3>
        <p className="mt-3 text-sm leading-7 text-muted">Optional: email drawings or files separately. Use the same email address as your enquiry so we can match them.</p>
        <a href={rfqAttachmentHref} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4"><Icon name="mail" />Email attachments</a>
        <Link href="/products/" className="mt-5 inline-block text-sm text-steel underline decoration-orange underline-offset-4">Return to the product catalog</Link>
      </aside>
    </div>
    <section id="faq" aria-labelledby="faq-heading" className="border-t border-line py-12"><Eyebrow>Before you enquire</Eyebrow><h2 id="faq-heading" className="mt-4 text-3xl">Frequently asked questions</h2><div className="mt-7 border-t border-line">{faqs.map(faq => <details className="faq" key={faq.question}><summary>{faq.question}</summary><p className="max-w-3xl pb-6 pr-8 text-sm leading-7 text-muted">{faq.answer}</p></details>)}</div></section>
  </Container>;
}
